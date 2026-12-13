\set ON_ERROR_STOP on

begin;

-- Transaction-local identities. Test questions are existing reviewed originals
-- from the general-knowledge registry; the rollback leaves no user/session data.
insert into auth.users (id, email) values
  ('e1100000-0000-4e11-a000-000000000001', 'practice-session-a@example.invalid'),
  ('e1100000-0000-4e11-a000-000000000002', 'practice-session-b@example.invalid'),
  ('e1100000-0000-4e11-a000-000000000003', 'practice-session-retry@example.invalid')
on conflict (id) do nothing;

do $$
begin
  if not exists (
    select 1
    from private.learning_questions question
    join private.practice_session_questions scope using (question_id)
    where question.question_id = 'orig-gen-igualdad-001'
      and question.correct_answer = 'A'
      and question.simulation_id = 'practice:original:general-knowledge'
      and question.active
      and scope.domain = 'general-knowledge'
      and scope.topic_id = 'igualdad-ley-completa'
      and scope.active
  ) or not exists (
    select 1
    from private.learning_questions question
    join private.practice_session_questions scope using (question_id)
    where question.question_id = 'orig-gen-igualdad-002'
      and question.correct_answer = 'B'
      and question.simulation_id = 'practice:original:general-knowledge'
      and question.active
      and scope.domain = 'general-knowledge'
      and scope.topic_id = 'igualdad-ley-completa'
      and scope.active
  ) then
    raise exception 'Reviewed original-question fixtures are missing or have unexpected registry metadata.';
  end if;
end;
$$;

-- An exact create retry must survive temporary catalog deactivation. The
-- idempotency result was already committed within this transaction before
-- the metadata flip, so the retry must replay before eligibility validation.
do $$
declare
  v_user constant uuid := 'e1100000-0000-4e11-a000-000000000003';
  v_question constant text := 'orig-gen-igualdad-001';
  v_created jsonb;
  v_retry jsonb;
  v_rejected boolean := false;
begin
  perform set_config('request.jwt.claim.sub', v_user::text, true);
  v_created := public.create_practice_session(
    'general-knowledge', 'igualdad-ley-completa', 'practice', array[v_question],
    'e1100000-0000-4e11-a000-000000000041'
  );
  update private.practice_session_questions
     set active = false
   where question_id = v_question;

  v_retry := public.create_practice_session(
    'general-knowledge', 'igualdad-ley-completa', 'practice', array[v_question],
    'e1100000-0000-4e11-a000-000000000041'
  );
  if v_retry->>'sessionId' is distinct from v_created->>'sessionId'
     or v_retry->>'created' is distinct from 'false' then
    raise exception 'Create retry after catalog deactivation did not replay its original result.';
  end if;
  if v_retry ? 'correct_answer' then
    raise exception 'Create retry exposed answer-key material.';
  end if;

  begin
    perform public.create_practice_session(
      'general-knowledge', 'igualdad-ley-completa', 'practice', array[v_question],
      'e1100000-0000-4e11-a000-000000000042'
    );
  exception when check_violation then
    v_rejected := true;
  end;
  if not v_rejected then
    raise exception 'A new session accepted a question after its catalog metadata was deactivated.';
  end if;

  update private.practice_session_questions
     set active = true
   where question_id = v_question;
end;
$$;

set local role authenticated;

do $$
declare
  v_user_a constant uuid := 'e1100000-0000-4e11-a000-000000000001';
  v_user_b constant uuid := 'e1100000-0000-4e11-a000-000000000002';
  v_question_a constant text := 'orig-gen-igualdad-001';
  v_question_b constant text := 'orig-gen-igualdad-002';
  v_create jsonb;
  v_create_retry jsonb;
  v_save jsonb;
  v_save_retry jsonb;
  v_update jsonb;
  v_save_second jsonb;
  v_submit jsonb;
  v_submit_retry jsonb;
  v_submit_new_key_retry jsonb;
  v_session_a uuid;
  v_session_b uuid;
  v_rejected boolean;
begin
  -- Create is idempotent for the same owner's key and payload.
  perform set_config('request.jwt.claim.sub', v_user_a::text, true);
  v_create := public.create_practice_session(
    'general-knowledge', 'igualdad-ley-completa', 'practice', array[v_question_a, v_question_b],
    'e1100000-0000-4e11-a000-000000000011'
  );
  v_session_a := (v_create->>'sessionId')::uuid;
  if v_create->>'created' is distinct from 'true' then
    raise exception 'First session create was not marked created.';
  end if;

  v_create_retry := public.create_practice_session(
    'general-knowledge', 'igualdad-ley-completa', 'practice', array[v_question_a, v_question_b],
    'e1100000-0000-4e11-a000-000000000011'
  );
  if v_create_retry->>'sessionId' is distinct from v_session_a::text
     or v_create_retry->>'created' is distinct from 'false' then
    raise exception 'Same-payload create retry did not return the original session.';
  end if;

  v_rejected := false;
  begin
    perform public.create_practice_session(
      'general-knowledge', 'igualdad-ley-completa', 'practice', array[v_question_a],
      'e1100000-0000-4e11-a000-000000000011'
    );
  exception when check_violation then
    v_rejected := true;
  end;
  if not v_rejected then
    raise exception 'Create accepted a changed payload under an existing idempotency key.';
  end if;

  -- Only active original questions assigned to this exact domain/topic are
  -- eligible. Official, unknown/foreign, and duplicate IDs must be rejected.
  v_rejected := false;
  begin
    perform public.create_practice_session(
      'general-knowledge', 'igualdad-ley-completa', 'practice', array['ADIF-2025-1131-Q01'],
      'e1100000-0000-4e11-a000-000000000031'
    );
  exception when check_violation then
    v_rejected := true;
  end;
  if not v_rejected then
    raise exception 'Create accepted an official-bank question ID.';
  end if;

  v_rejected := false;
  begin
    perform public.create_practice_session(
      'general-knowledge', 'igualdad-ley-completa', 'practice', array['foreign-question-id'],
      'e1100000-0000-4e11-a000-000000000032'
    );
  exception when check_violation then
    v_rejected := true;
  end;
  if not v_rejected then
    raise exception 'Create accepted a question ID absent from the active original registry.';
  end if;

  v_rejected := false;
  begin
    perform public.create_practice_session(
      'general-knowledge', 'igualdad-ley-completa', 'practice', array[v_question_a, v_question_a],
      'e1100000-0000-4e11-a000-000000000033'
    );
  exception when check_violation then
    v_rejected := true;
  end;
  if not v_rejected then
    raise exception 'Create accepted duplicate question IDs.';
  end if;

  -- The authenticated role must use the RPCs; it cannot write session rows.
  v_rejected := false;
  begin
    insert into public.practice_sessions (
      user_id, domain, topic_id, mode, question_count, question_ids, client_event_id
    ) values (
      v_user_a, 'general-knowledge', 'igualdad-ley-completa', 'practice', 1, array[v_question_a],
      'e1100000-0000-4e11-a000-000000000034'
    );
  exception when insufficient_privilege then
    v_rejected := true;
  end;
  if not v_rejected then
    raise exception 'Authenticated user inserted a session row directly.';
  end if;

  v_rejected := false;
  begin
    insert into public.practice_session_events (
      user_id, client_event_id, operation, payload_fingerprint
    ) values (
      v_user_a, 'e1100000-0000-4e11-a000-000000000039', 'save_answer', 'direct-write'
    );
  exception when insufficient_privilege then
    v_rejected := true;
  end;
  if not v_rejected then
    raise exception 'Authenticated user inserted an idempotency event directly.';
  end if;

  -- A's answer write advances the version once. Replaying the exact request
  -- with its original expected version must not create a conflict or a second
  -- answer/event.
  v_save := public.save_practice_answer(
    v_session_a, v_question_a, 'A', 1000,
    'e1100000-0000-4e11-a000-000000000012', 1
  );
  if (v_save->>'version')::integer <> 2 or v_save->>'idempotent' is distinct from 'false' then
    raise exception 'First answer save did not advance version 1 to 2.';
  end if;

  v_rejected := false;
  begin
    insert into public.practice_session_answers (
      session_id, user_id, question_id, selected_answer, client_event_id
    ) values (
      v_session_a, v_user_a, v_question_b, 'B',
      'e1100000-0000-4e11-a000-000000000035'
    );
  exception when insufficient_privilege then
    v_rejected := true;
  end;
  if not v_rejected then
    raise exception 'Authenticated user inserted an answer row directly.';
  end if;

  v_save_retry := public.save_practice_answer(
    v_session_a, v_question_a, 'A', 1000,
    'e1100000-0000-4e11-a000-000000000012', 1
  );
  if v_save_retry->>'idempotent' is distinct from 'true' then
    raise exception 'Same-payload answer retry was not marked idempotent.';
  end if;

  -- A new key may revise the answer, while a stale version with a different
  -- key must be rejected without changing the stored answer.
  v_update := public.save_practice_answer(
    v_session_a, v_question_a, 'B', 800,
    'e1100000-0000-4e11-a000-000000000013', 2
  );
  if (v_update->>'version')::integer <> 3 then
    raise exception 'Answer revision did not advance version 2 to 3.';
  end if;

  v_rejected := false;
  begin
    perform public.save_practice_answer(
      v_session_a, v_question_b, 'B', 700,
      'e1100000-0000-4e11-a000-000000000014', 2
    );
  exception when serialization_failure then
    v_rejected := true;
  end;
  if not v_rejected then
    raise exception 'Stale expected_version was accepted.';
  end if;

  v_save_second := public.save_practice_answer(
    v_session_a, v_question_b, 'B', 700,
    'e1100000-0000-4e11-a000-000000000015', 3
  );
  if (v_save_second->>'version')::integer <> 4 then
    raise exception 'Second answer save did not advance version 3 to 4.';
  end if;

  -- User B cannot list, load, or write A's session, but can create and see
  -- their own session with the same original question.
  perform set_config('request.jwt.claim.sub', v_user_b::text, true);
  if (select count(*) from public.practice_sessions where id = v_session_a) <> 0
     or (select count(*) from public.practice_session_answers where session_id = v_session_a) <> 0 then
    raise exception 'User B can read User A session data through RLS.';
  end if;

  v_rejected := false;
  begin
    perform public.get_practice_session(v_session_a);
  exception when no_data_found then
    v_rejected := true;
  end;
  if not v_rejected then
    raise exception 'User B loaded User A session through the RPC.';
  end if;

  v_rejected := false;
  begin
    perform public.save_practice_answer(
      v_session_a, v_question_a, 'C', 50,
      'e1100000-0000-4e11-a000-000000000021', 4
    );
  exception when no_data_found then
    v_rejected := true;
  end;
  if not v_rejected then
    raise exception 'User B wrote an answer to User A session.';
  end if;

  v_create := public.create_practice_session(
    'general-knowledge', 'igualdad-ley-completa', 'practice', array[v_question_a, v_question_b],
    'e1100000-0000-4e11-a000-000000000022'
  );
  v_session_b := (v_create->>'sessionId')::uuid;
  if (select count(*) from public.practice_sessions where id = v_session_b) <> 1 then
    raise exception 'User B cannot read their own session.';
  end if;

  -- Switch back to A and finalize. Q01 is revised from correct A to wrong B;
  -- Q02 remains correct B, so server-side scoring must be 1/2.
  perform set_config('request.jwt.claim.sub', v_user_a::text, true);
  if (select count(*) from public.practice_sessions where id = v_session_b) <> 0 then
    raise exception 'User A can read User B session through RLS.';
  end if;

  v_submit := public.submit_practice_session(
    v_session_a, 'e1100000-0000-4e11-a000-000000000016'
  );
  if v_submit->>'status' is distinct from 'COMPLETED'
     or v_submit->>'scoreCorrect' is distinct from '1'
     or v_submit->>'scoreTotal' is distinct from '2'
     or v_submit#>>array['results', v_question_a, 'isCorrect'] is distinct from 'false'
     or v_submit#>>array['results', v_question_a, 'selectedAnswer'] is distinct from 'B'
     or v_submit#>>array['results', v_question_b, 'isCorrect'] is distinct from 'true'
     or v_submit#>>array['results', v_question_b, 'selectedAnswer'] is distinct from 'B'
     or v_submit->>'idempotent' is distinct from 'false' then
    raise exception 'Original-question scoring or finalization result is incorrect: %', v_submit;
  end if;

  v_submit_retry := public.submit_practice_session(
    v_session_a, 'e1100000-0000-4e11-a000-000000000016'
  );
  if v_submit_retry->>'status' is distinct from 'COMPLETED'
     or v_submit_retry->>'idempotent' is distinct from 'true'
     or v_submit_retry - 'idempotent' is distinct from v_submit - 'idempotent' then
    raise exception 'Same-key submit retry did not return the stable full result.';
  end if;
  if v_submit::text ~* '"(correct_answer|correctAnswer|answer_key|answerKey|solution)"[[:space:]]*:' then
    raise exception 'Submit response exposed a private answer key.';
  end if;

  -- A retry after completion with a fresh key also returns the stored result,
  -- rather than recomputing or changing the score.
  v_submit_new_key_retry := public.submit_practice_session(
    v_session_a, 'e1100000-0000-4e11-a000-000000000036'
  );
  if v_submit_new_key_retry->>'status' is distinct from 'COMPLETED'
     or v_submit_new_key_retry->>'idempotent' is distinct from 'true'
     or v_submit_new_key_retry - 'idempotent' is distinct from v_submit - 'idempotent' then
    raise exception 'New-key submit retry did not return the stored stable result.';
  end if;

  -- User B answers one of two questions. The unanswered question still counts
  -- in the denominator and is returned as an explicit omission, never with its
  -- correct answer.
  perform set_config('request.jwt.claim.sub', v_user_b::text, true);
  v_save := public.save_practice_answer(
    v_session_b, v_question_a, 'A', 400,
    'e1100000-0000-4e11-a000-000000000037', 1
  );
  if (v_save->>'version')::integer <> 2 then
    raise exception 'User B answer save did not advance version 1 to 2.';
  end if;
  v_submit := public.submit_practice_session(
    v_session_b, 'e1100000-0000-4e11-a000-000000000038'
  );
  if v_submit->>'status' is distinct from 'COMPLETED'
     or v_submit->>'scoreCorrect' is distinct from '1'
     or v_submit->>'scoreTotal' is distinct from '2'
     or v_submit#>array['results', v_question_b] is distinct from
       jsonb_build_object('isCorrect', false, 'selectedAnswer', null, 'omitted', true) then
    raise exception 'Unanswered original question was excluded from scoring denominator: %', v_submit;
  end if;
  if v_submit::text ~* '"(correct_answer|correctAnswer|answer_key|answerKey|solution)"[[:space:]]*:' then
    raise exception 'Partial-submit response exposed a private answer key.';
  end if;
end;
$$;

reset role;

-- Assert persisted invariants from the privileged test connection, then roll
-- back all fixtures so this script can be rerun against the isolated database.
do $$
declare
  v_session_id uuid;
begin
  select id into strict v_session_id
  from public.practice_sessions
  where user_id = 'e1100000-0000-4e11-a000-000000000001';

  if (select count(*) from public.practice_sessions
      where user_id = 'e1100000-0000-4e11-a000-000000000001') <> 1 then
    raise exception 'Expected exactly one finalized session for User A.';
  end if;
  if (select count(*) from public.practice_session_answers where session_id = v_session_id) <> 2 then
    raise exception 'Expected one upserted row per original question.';
  end if;
  if (select count(*) from public.practice_session_answers
      where session_id = v_session_id and question_id = 'orig-gen-igualdad-001'
        and selected_answer = 'B' and elapsed_ms = 800) <> 1 then
    raise exception 'Answer revision did not persist as a single row.';
  end if;
  if (select status from public.practice_sessions where id = v_session_id) is distinct from 'COMPLETED'
     or (select version from public.practice_sessions where id = v_session_id) is distinct from 5
     or (select total_elapsed_ms from public.practice_sessions where id = v_session_id) is distinct from 1500 then
    raise exception 'Final status, version, or elapsed-time aggregate is incorrect.';
  end if;
  if (select count(*) from public.practice_session_events
      where user_id = 'e1100000-0000-4e11-a000-000000000001') <> 6 then
    raise exception 'Create, three answer writes, initial submit, and new-key retry should yield six A events.';
  end if;
  if (select count(*) from public.practice_session_answers answer
      join public.practice_sessions session on session.id = answer.session_id
      where session.user_id = 'e1100000-0000-4e11-a000-000000000002') <> 1
     or (select version from public.practice_sessions
         where user_id = 'e1100000-0000-4e11-a000-000000000002') is distinct from 3
     or (select total_elapsed_ms from public.practice_sessions
         where user_id = 'e1100000-0000-4e11-a000-000000000002') is distinct from 400 then
    raise exception 'Partial session answer, version, or elapsed time was not persisted.';
  end if;
  if (select count(*) from public.practice_sessions
      where user_id = 'e1100000-0000-4e11-a000-000000000002') <> 1 then
    raise exception 'Expected exactly one isolated session for User B.';
  end if;
end;
$$;

rollback;
