#!/usr/bin/env bash
set -Eeuo pipefail

# Concurrent retry regression for save_practice_answer. This script is
# deliberately pinned to the disposable adif-persistencia-codex container.
# It creates and removes only randomly named fixtures; it does not alter the
# database schema or read credentials from the host.

readonly DB_CONTAINER="supabase_db_adif-persistencia-codex"
readonly EXPECTED_COMPOSE_PROJECT="adif-persistencia-codex"
readonly APP_HOLDER="practice-session-concurrency-holder"
readonly APP_WRITER="practice-session-concurrency-writer"

die() {
  printf 'ERROR: %s\n' "$*" >&2
  exit 1
}

[[ "${BASH_SOURCE[0]}" == "$0" ]] || die "Run this script directly, not by sourcing it."
command -v docker >/dev/null || die "docker is required."
command -v python3 >/dev/null || die "python3 is required to generate isolated fixture IDs."

compose_project="$(docker inspect --format '{{ index .Config.Labels "com.docker.compose.project" }}' "$DB_CONTAINER" 2>/dev/null || true)"
[[ "$compose_project" == "$EXPECTED_COMPOSE_PROJECT" ]] \
  || die "Refusing to use container '$DB_CONTAINER' with project label '$compose_project'."
[[ "$(docker inspect --format '{{.State.Status}}' "$DB_CONTAINER")" == "running" ]] \
  || die "The isolated database container is not running."

psql_db() {
  docker exec -i "$DB_CONTAINER" psql -X -qAt -v ON_ERROR_STOP=1 -U postgres -d postgres "$@"
}

schema_ready="$(psql_db -c "select (to_regclass('public.practice_sessions') is not null)::int || '|' || (to_regprocedure('public.save_practice_answer(uuid,text,text,integer,uuid,integer)') is not null)::int")"
[[ "$schema_ready" == "1|1" ]] \
  || die "Practice-session migration is not present. Apply it only to the isolated test database before running this script."

new_uuid() {
  python3 -c 'import uuid; print(uuid.uuid4())'
}

readonly fixture_user="$(new_uuid)"
readonly fixture_session="$(new_uuid)"
readonly fixture_create_event="$(new_uuid)"
readonly fixture_write_event="$(new_uuid)"
readonly fixture_question="concurrency-test-$(new_uuid)"
readonly fixture_concept="concurrency-test-$(new_uuid)"
readonly fixture_email="practice-concurrency-$(new_uuid)@example.invalid"
readonly work_dir="$(mktemp -d "${TMPDIR:-/tmp}/practice-session-concurrency.XXXXXX")"

holder_pid=""
writer_pid=""

cleanup() {
  local exit_code=$?
  trap - EXIT INT TERM
  if [[ -n "$writer_pid" ]] && kill -0 "$writer_pid" 2>/dev/null; then
    kill "$writer_pid" 2>/dev/null || true
    wait "$writer_pid" 2>/dev/null || true
  fi
  if [[ -n "$holder_pid" ]] && kill -0 "$holder_pid" 2>/dev/null; then
    kill "$holder_pid" 2>/dev/null || true
    wait "$holder_pid" 2>/dev/null || true
  fi
  psql_db -c "
    delete from public.practice_session_events
    where user_id = '$fixture_user' and client_event_id in ('$fixture_create_event', '$fixture_write_event');
    delete from public.practice_sessions where id = '$fixture_session';
    delete from private.learning_questions where question_id = '$fixture_question';
    delete from private.learning_concepts where concept_id = '$fixture_concept';
    delete from auth.users where id = '$fixture_user';
  " >/dev/null 2>&1 || true
  rm -rf -- "$work_dir"
  exit "$exit_code"
}
trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM

# Create disposable data as postgres. The answer is known only to this fixture;
# both concurrent requests submit the same answer and idempotency key.
psql_db <<SQL
insert into auth.users (id, email)
values ('$fixture_user', '$fixture_email');

insert into private.learning_concepts (concept_id, active)
values ('$fixture_concept', true);

insert into private.learning_questions (question_id, correct_answer, concept_ids, simulation_id, active)
values ('$fixture_question', 'B', array['$fixture_concept'], 'practice:original:concurrency-test', true);

insert into public.practice_sessions
  (id, user_id, domain, mode, question_count, question_ids, status, version, client_event_id)
values
  ('$fixture_session', '$fixture_user', 'general-knowledge', 'practice', 1,
   array['$fixture_question'], 'CREATED', 1, '$fixture_create_event');
SQL

# Connection A enters the save RPC first, then keeps the transaction open after
# the RPC returns. Connection B enters the same RPC while A's event reservation
# and session update are still uncommitted. This follows production lock order:
# the harness never locks the session row before calling the RPC.
docker exec -i -e PGAPPNAME="$APP_HOLDER" "$DB_CONTAINER" \
  psql -X -qAt -v ON_ERROR_STOP=1 -v VERBOSITY=verbose -U postgres -d postgres \
  >"$work_dir/holder.out" 2>"$work_dir/holder.err" <<SQL &
begin;
select set_config('request.jwt.claim.sub', '$fixture_user', true);
set local role authenticated;
select public.save_practice_answer(
  '$fixture_session', '$fixture_question', 'B', 1000, '$fixture_write_event', 1
);
select pg_sleep(8);
commit;
SQL
holder_pid=$!

holder_ready=0
for _ in $(seq 1 100); do
  holder_state="$(psql_db -c "select count(*) from pg_stat_activity where application_name = '$APP_HOLDER' and state = 'active' and wait_event = 'PgSleep'")"
  holder_result="$(grep -Ec '"idempotent"[[:space:]]*:[[:space:]]*false' "$work_dir/holder.out" || true)"
  if [[ "$holder_state" == "1" && "$holder_result" == "1" ]]; then
    holder_ready=1
    break
  fi
  if ! kill -0 "$holder_pid" 2>/dev/null; then
    cat "$work_dir/holder.err" >&2
    die "Connection A exited before its RPC completed and transaction entered the hold window."
  fi
  sleep 0.05
done
[[ "$holder_ready" == "1" ]] \
  || die "Could not confirm that connection A completed the RPC and is holding its transaction open."

# Connection B reaches save_practice_answer while A's transaction is still
# open. Depending on the implementation it may wait on event-key reservation
# or on the session row, but both requests use the same event and version.
docker exec -i -e PGAPPNAME="$APP_WRITER" "$DB_CONTAINER" \
  psql -X -qAt -v ON_ERROR_STOP=1 -v VERBOSITY=verbose -U postgres -d postgres \
  >"$work_dir/writer.out" 2>"$work_dir/writer.err" <<SQL &
begin;
select set_config('request.jwt.claim.sub', '$fixture_user', true);
set local role authenticated;
select public.save_practice_answer(
  '$fixture_session', '$fixture_question', 'B', 1000, '$fixture_write_event', 1
);
commit;
SQL
writer_pid=$!

writer_blocked=0
for _ in $(seq 1 60); do
  writer_state="$(psql_db -c "select count(*) from pg_stat_activity where application_name = '$APP_WRITER' and state = 'active' and wait_event_type = 'Lock'")"
  if [[ "$writer_state" == "1" ]]; then
    writer_blocked=1
    break
  fi
  if ! kill -0 "$writer_pid" 2>/dev/null; then
    break
  fi
  sleep 0.05
done
[[ "$writer_blocked" == "1" ]] \
  || die "Connection B did not wait on A's in-flight write; concurrency was not established."

set +e
wait "$holder_pid"
holder_status=$?
holder_pid=""
wait "$writer_pid"
writer_status=$?
writer_pid=""
set -e

printf 'Connection A exit=%s result=' "$holder_status"
tail -n 1 "$work_dir/holder.out" || true
printf 'Connection B exit=%s result=' "$writer_status"
tail -n 1 "$work_dir/writer.out" || true
if [[ "$holder_status" -ne 0 ]]; then cat "$work_dir/holder.err" >&2; fi
if [[ "$writer_status" -ne 0 ]]; then cat "$work_dir/writer.err" >&2; fi

state="$(psql_db -c "
  select s.status || '|' || s.version::text || '|' ||
         (select count(*)::text from public.practice_session_answers a where a.session_id = s.id) || '|' ||
         (select count(*)::text from public.practice_session_events e where e.user_id = s.user_id and e.client_event_id = '$fixture_write_event')
  from public.practice_sessions s where s.id = '$fixture_session'
")"
printf 'Final state (status|version|answers|write-events): %s\n' "$state"

[[ "$holder_status" -eq 0 && "$writer_status" -eq 0 ]] \
  || die "Both identical concurrent writes must succeed; one returned an error."
grep -Eq '"idempotent"[[:space:]]*:[[:space:]]*false' "$work_dir/holder.out" \
  || die "Connection A should perform the single write."
grep -Eq '"idempotent"[[:space:]]*:[[:space:]]*true' "$work_dir/writer.out" \
  || die "Connection B should recognize the same-event retry as idempotent."
[[ "$state" == "IN_PROGRESS|2|1|1" ]] \
  || die "Concurrent retry must leave exactly one version increment, answer, and event."

printf 'PASS: concurrent same-version, same-event save is idempotent.\n'
