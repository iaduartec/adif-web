\set ON_ERROR_STOP on

begin;

insert into auth.users (id, email) values
  ('e1100000-0000-4e11-a000-000000000003', 'practice-session-drift@example.invalid')
on conflict (id) do nothing;

do $$
declare
  v_user constant uuid := 'e1100000-0000-4e11-a000-000000000003';
  v_question constant text := 'orig-gen-igualdad-001';
  v_session uuid;
  v_legacy_session uuid;
  v_submit jsonb;
  v_abandon jsonb;
  v_error text;
  v_rejected boolean := false;
begin
  perform set_config('request.jwt.claim.sub', v_user::text, true);

  v_session := (public.create_practice_session(
    'general-knowledge', 'igualdad-ley-completa', 'practice', array[v_question],
    'e1100000-0000-4e11-a000-000000000051'
  )->>'sessionId')::uuid;
  perform public.save_practice_answer(
    v_session, v_question, 'A', 500,
    'e1100000-0000-4e11-a000-000000000052', 1
  );

  update private.learning_questions
     set correct_answer = 'B'
   where question_id = v_question;

  begin
    perform public.submit_practice_session(
      v_session, 'e1100000-0000-4e11-a000-000000000053'
    );
  exception when check_violation then
    v_rejected := true;
    get stacked diagnostics v_error = message_text;
  end;

  if not v_rejected or v_error is distinct from 'Answer key history unavailable or changed; submit blocked.' then
    raise exception 'Submit accepted an answer key changed after session creation.';
  end if;
  if (select status from public.practice_sessions where id = v_session) <> 'IN_PROGRESS'
     or exists (
       select 1 from public.practice_session_events
       where user_id = v_user and client_event_id = 'e1100000-0000-4e11-a000-000000000053'
     ) then
    raise exception 'Rejected drift submit partially changed session/event state.';
  end if;

  update private.learning_questions
     set correct_answer = 'A'
   where question_id = v_question;

  update private.learning_questions
     set active = false
   where question_id = v_question;
  v_rejected := false;
  begin
    perform public.submit_practice_session(
      v_session, 'e1100000-0000-4e11-a000-000000000054'
    );
  exception when check_violation then
    v_rejected := true;
  end;
  if not v_rejected
     or (select status from public.practice_sessions where id = v_session) <> 'IN_PROGRESS' then
    raise exception 'Submit accepted an inactive answer key or partially changed session state.';
  end if;
  update private.learning_questions
     set active = true
   where question_id = v_question;

  v_submit := public.submit_practice_session(
    v_session, 'e1100000-0000-4e11-a000-000000000053'
  );
  if v_submit->>'status' is distinct from 'COMPLETED'
     or v_submit->>'scoreCorrect' is distinct from '1'
     or v_submit->>'scoreTotal' is distinct from '1' then
    raise exception 'Restoring the original answer key did not allow correct finalization: %', v_submit;
  end if;
  if v_submit::text ~* 'fingerprint|digest|correct_answer|answer_key' then
    raise exception 'Submit result exposed private fingerprint or answer-key material.';
  end if;

  -- A pre-fingerprint/legacy session has no trustworthy historical baseline.
  -- Fail closed, leave it active, and retain the explicit abandon/restart path.
  v_legacy_session := (public.create_practice_session(
    'general-knowledge', 'igualdad-ley-completa', 'practice', array[v_question],
    'e1100000-0000-4e11-a000-000000000055'
  )->>'sessionId')::uuid;
  delete from private.practice_session_answer_key_fingerprints
   where session_id = v_legacy_session;
  v_rejected := false;
  v_error := null;
  begin
    perform public.submit_practice_session(
      v_legacy_session, 'e1100000-0000-4e11-a000-000000000056'
    );
  exception when check_violation then
    v_rejected := true;
    get stacked diagnostics v_error = message_text;
  end;
  if not v_rejected
     or v_error is distinct from 'Answer key history unavailable or changed; submit blocked.'
     or (select status from public.practice_sessions where id = v_legacy_session) <> 'CREATED'
     or exists (
       select 1 from public.practice_session_events
       where user_id = v_user and client_event_id = 'e1100000-0000-4e11-a000-000000000056'
     ) then
    raise exception 'Legacy session did not fail closed atomically with an actionable error.';
  end if;

  v_abandon := public.abandon_practice_session(
    v_legacy_session, 'e1100000-0000-4e11-a000-000000000057'
  );
  if v_abandon->>'status' is distinct from 'ABANDONED' then
    raise exception 'Legacy session cannot be abandoned for restart after fail-closed submission.';
  end if;
end;
$$;

set local role authenticated;
do $$
declare
  v_rejected boolean := false;
begin
  begin
    perform count(*) from private.practice_session_answer_key_fingerprints;
  exception when insufficient_privilege then
    v_rejected := true;
  end;
  if not v_rejected then
    raise exception 'Authenticated role can read private answer-key fingerprints.';
  end if;
end;
$$;
reset role;

rollback;
