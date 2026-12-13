-- Generated with Supabase CLI 2.121.0; timestamp ordered after the existing
-- recovery migrations (20261103000000 and 20261103000001).
-- Store private, session-bound answer-key fingerprints and fail closed on drift.
-- Fingerprints are never returned and the answer key itself is not duplicated.

create table private.practice_session_answer_key_fingerprints (
  session_id uuid not null references public.practice_sessions(id) on delete cascade,
  question_id text not null,
  key_fingerprint bytea not null check (octet_length(key_fingerprint) = 32),
  primary key (session_id, question_id)
);
revoke all on table private.practice_session_answer_key_fingerprints from public, anon, authenticated;

CREATE OR REPLACE FUNCTION public.create_practice_session(
  p_domain TEXT,
  p_topic_id TEXT,
  p_mode TEXT,
  p_question_ids TEXT[],
  p_client_event_id UUID
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
declare
  v_user_id uuid := auth.uid();
  v_session public.practice_sessions%rowtype;
  v_fingerprint text;
  v_event public.practice_session_events%rowtype;
  v_result jsonb;
  v_fingerprint_count integer;
begin
  if v_user_id is null then
    raise exception 'Authentication is required.' using errcode = '28000';
  end if;
  if p_client_event_id is null then
    raise exception 'Idempotency key is required.' using errcode = '23514';
  end if;
  if p_domain is null or p_domain not in ('general-knowledge', 'english-a2', 'psychometric', 'telecom') then
    raise exception 'Invalid practice domain.' using errcode = '23514';
  end if;
  if p_topic_id is not null and btrim(p_topic_id) = '' then
    raise exception 'Topic ID must not be empty.' using errcode = '23514';
  end if;
  if p_mode is null or p_mode not in ('training', 'practice') then
    raise exception 'Invalid mode.' using errcode = '23514';
  end if;
  if p_question_ids is null or array_ndims(p_question_ids) <> 1
     or cardinality(p_question_ids) < 1 or cardinality(p_question_ids) > 100
     or array_position(p_question_ids, null::text) is not null
     or exists (select 1 from unnest(p_question_ids) as item(question_id)
       where btrim(item.question_id) = '' or char_length(item.question_id) > 200)
     or (select count(*) from unnest(p_question_ids)) <> (select count(distinct question_id) from unnest(p_question_ids) as item(question_id)) then
    raise exception 'Question IDs must contain 1 to 100 distinct, non-empty values.' using errcode = '23514';
  end if;
  v_fingerprint := jsonb_build_array('create_session', p_domain, p_topic_id, p_mode, p_question_ids)::text;

  -- Claim the idempotency key atomically before creating state.
  insert into public.practice_session_events (user_id, client_event_id, operation, payload_fingerprint)
  values (v_user_id, p_client_event_id, 'create_session', v_fingerprint)
  on conflict (user_id, client_event_id) do nothing
  returning * into v_event;

  if not found then
    select * into strict v_event
    from public.practice_session_events
    where user_id = v_user_id and client_event_id = p_client_event_id
    for update;
    if v_event.operation <> 'create_session' or v_event.payload_fingerprint is distinct from v_fingerprint then
      raise exception 'Idempotency key was already used with a different payload.' using errcode = '23514';
    end if;
    if v_event.result is null then
      raise exception 'Create retry has no stored result.' using errcode = '23514';
    end if;
    select * into strict v_session
    from public.practice_sessions
    where user_id = v_user_id and client_event_id = p_client_event_id;
    return jsonb_set(
      jsonb_set(v_event.result, '{status}', to_jsonb(v_session.status)),
      '{created}', 'false'::jsonb
    );
  end if;

  -- Serialize catalog key changes against the snapshot written below.
  perform 1
  from unnest(p_question_ids) as requested(question_id)
  join private.practice_session_questions metadata
    on metadata.question_id = requested.question_id
   and metadata.domain = p_domain
   and (p_topic_id is null or metadata.topic_id = p_topic_id)
  join private.learning_questions question
    on question.question_id = requested.question_id
   and question.simulation_id = 'practice:original:' || p_domain
  join lateral unnest(question.concept_ids) as mapped(concept_id) on true
  join private.learning_concepts concept on concept.concept_id = mapped.concept_id
  for share of metadata, question, concept;

  -- Eligibility applies only to a new key. A matching existing event above
  -- must replay even if reviewed catalog metadata changed after creation.
  if exists (
    select 1
    from unnest(p_question_ids) as requested(question_id)
    left join private.practice_session_questions metadata
      on metadata.question_id = requested.question_id
     and metadata.domain = p_domain
     and (p_topic_id is null or metadata.topic_id = p_topic_id)
     and metadata.active
    left join private.active_learning_questions question
      on question.question_id = requested.question_id
     and question.simulation_id = 'practice:original:' || p_domain
    where metadata.question_id is null or question.question_id is null
  ) then
    raise exception 'Question IDs are not eligible for this original-practice domain and topic.' using errcode = '23514';
  end if;

  -- Create session
  insert into public.practice_sessions (user_id, domain, topic_id, mode, question_count, question_ids, client_event_id)
  values (v_user_id, p_domain, p_topic_id, p_mode, array_length(p_question_ids, 1), p_question_ids, p_client_event_id)
  returning * into v_session;

  -- Store only a private digest bound to this session and question ID. No answer
  -- key is copied, and the digest is never returned by any public RPC.
  insert into private.practice_session_answer_key_fingerprints (
    session_id, question_id, key_fingerprint
  )
  select v_session.id, question.question_id,
         extensions.digest(
           pg_catalog.convert_to(
             pg_catalog.jsonb_build_array(v_session.id, question.question_id, question.correct_answer)::text,
             'UTF8'
           ),
           'sha256'
         )
  from unnest(v_session.question_ids) as requested(question_id)
  join private.learning_questions question
    on question.question_id = requested.question_id
   and question.simulation_id = 'practice:original:' || p_domain
  join private.active_learning_questions active_question
    on active_question.question_id = question.question_id;
  get diagnostics v_fingerprint_count = row_count;
  if v_fingerprint_count <> v_session.question_count then
    raise exception 'Question key snapshot could not be recorded.' using errcode = '23514';
  end if;

  v_result := jsonb_build_object('sessionId', v_session.id, 'status', v_session.status, 'created', true);
  update public.practice_session_events set result = v_result
  where user_id = v_user_id and client_event_id = p_client_event_id;

  return v_result;
end;
$function$;

CREATE OR REPLACE FUNCTION public.submit_practice_session(
  p_session_id UUID,
  p_client_event_id UUID
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
declare
  v_user_id uuid := auth.uid();
  v_session public.practice_sessions%rowtype;
  v_question record;
  v_is_correct boolean;
  v_score_correct integer := 0;
  v_score_total integer := 0;
  v_results jsonb := '{}'::jsonb;
  v_fingerprint text;
  v_event public.practice_session_events%rowtype;
  v_elapsed_sum bigint := 0;
  v_result jsonb;
  v_fingerprint_count integer;
  v_key_match_count integer;
begin
  if v_user_id is null then
    raise exception 'Authentication is required.' using errcode = '28000';
  end if;
  if p_client_event_id is null then
    raise exception 'Idempotency key is required.' using errcode = '23514';
  end if;

  if p_session_id is null then
    raise exception 'Session ID is required.' using errcode = '23514';
  end if;

  v_fingerprint := jsonb_build_array('submit_session', p_session_id)::text;
  insert into public.practice_session_events (user_id, client_event_id, operation, payload_fingerprint)
  values (v_user_id, p_client_event_id, 'submit_session', v_fingerprint)
  on conflict (user_id, client_event_id) do nothing
  returning * into v_event;

  if not found then
    select * into strict v_event
    from public.practice_session_events
    where user_id = v_user_id and client_event_id = p_client_event_id
    for update;
    if v_event.operation <> 'submit_session' or v_event.payload_fingerprint is distinct from v_fingerprint then
      raise exception 'Idempotency key was already used with a different payload.' using errcode = '23514';
    end if;
    if v_event.result is null then
      raise exception 'Submission retry has no stored result.' using errcode = '23514';
    end if;
    return jsonb_set(v_event.result, '{idempotent}', 'true'::jsonb);
  end if;

  -- Mutations consistently lock the event key before the owner-scoped session.
  select * into v_session
  from public.practice_sessions
  where id = p_session_id and user_id = v_user_id
  for update;

  if not found then
    raise exception 'Session not found.' using errcode = 'P0002';
  end if;

  -- A completion made by an earlier request remains recoverable under a new
  -- event ID; always return the same key-free result.
  if v_session.status = 'COMPLETED' then
    if v_session.submission_result is null then
      raise exception 'Completed session has no stored result.' using errcode = '23514';
    end if;
    v_result := jsonb_set(v_session.submission_result, '{idempotent}', 'true'::jsonb);
    update public.practice_session_events set result = v_result
    where user_id = v_user_id and client_event_id = p_client_event_id;
    return v_result;
  end if;

  if v_session.status not in ('CREATED', 'IN_PROGRESS') then
    raise exception 'Session cannot be submitted in current state.' using errcode = '23514';
  end if;

  -- Hold base key and metadata rows until commit so the answer cannot drift
  -- between the revision check and the scoring loop.
  perform 1
  from unnest(v_session.question_ids) as requested(question_id)
  join private.practice_session_questions metadata
    on metadata.question_id = requested.question_id
   and metadata.domain = v_session.domain
   and (v_session.topic_id is null or metadata.topic_id = v_session.topic_id)
  join private.learning_questions question
    on question.question_id = requested.question_id
   and question.simulation_id = 'practice:original:' || v_session.domain
  join lateral unnest(question.concept_ids) as mapped(concept_id) on true
  join private.learning_concepts concept on concept.concept_id = mapped.concept_id
  for share of metadata, question, concept;

  -- Do not score a subset if the private answer registry has drifted or a
  -- question has been retired since session creation.
  select count(*) into v_score_total
  from unnest(v_session.question_ids) as requested(question_id)
  join private.practice_session_questions metadata
    on metadata.question_id = requested.question_id
   and metadata.domain = v_session.domain
   and (v_session.topic_id is null or metadata.topic_id = v_session.topic_id)
   and metadata.active
  join private.active_learning_questions question
    on question.question_id = requested.question_id
   and question.simulation_id = 'practice:original:' || v_session.domain;

  if v_score_total <> v_session.question_count or v_score_total <> cardinality(v_session.question_ids) then
    raise exception 'One or more session questions are no longer eligible for scoring.' using errcode = '23514';
  end if;

  select count(*) into v_fingerprint_count
  from private.practice_session_answer_key_fingerprints
  where session_id = v_session.id;

  select count(*) into v_key_match_count
  from unnest(v_session.question_ids) as requested(question_id)
  join private.learning_questions question
    on question.question_id = requested.question_id
   and question.simulation_id = 'practice:original:' || v_session.domain
  join private.practice_session_answer_key_fingerprints snapshot
    on snapshot.session_id = v_session.id
   and snapshot.question_id = question.question_id
   and snapshot.key_fingerprint = extensions.digest(
     pg_catalog.convert_to(
       pg_catalog.jsonb_build_array(v_session.id, question.question_id, question.correct_answer)::text,
       'UTF8'
     ),
     'sha256'
   );

  if v_fingerprint_count <> v_session.question_count
     or v_key_match_count <> v_session.question_count then
    raise exception 'Answer key history unavailable or changed; submit blocked.' using errcode = '23514';
  end if;

  -- The denominator includes every question in the paper. Missing answers are
  -- explicit omissions; answer keys are never included in the result payload.
  v_score_total := v_session.question_count;
  for v_question in
    select requested.question_id, question.correct_answer,
           answer.selected_answer, answer.elapsed_ms
    from unnest(v_session.question_ids) with ordinality as requested(question_id, ordinal)
    join private.practice_session_questions metadata
      on metadata.question_id = requested.question_id
     and metadata.domain = v_session.domain
     and (v_session.topic_id is null or metadata.topic_id = v_session.topic_id)
     and metadata.active
    join private.active_learning_questions question
      on question.question_id = requested.question_id
     and question.simulation_id = 'practice:original:' || v_session.domain
    left join public.practice_session_answers answer
      on answer.session_id = p_session_id
     and answer.user_id = v_user_id
     and answer.question_id = requested.question_id
    order by requested.ordinal
  loop
    v_is_correct := v_question.selected_answer is not null
      and v_question.selected_answer = v_question.correct_answer;
    if v_is_correct then v_score_correct := v_score_correct + 1; end if;
    v_elapsed_sum := v_elapsed_sum + coalesce(v_question.elapsed_ms, 0);

    v_results := v_results || jsonb_build_object(
      v_question.question_id,
      jsonb_build_object(
        'isCorrect', v_is_correct,
        'selectedAnswer', v_question.selected_answer,
        'omitted', v_question.selected_answer is null
      )
    );
  end loop;

  v_result := jsonb_build_object(
    'status', 'COMPLETED',
    'scoreCorrect', v_score_correct,
    'scoreTotal', v_score_total,
    'results', v_results,
    'idempotent', false
  );

  -- Persist the key-free result atomically with completion for reliable replay.
  update public.practice_sessions
  set status = 'COMPLETED',
      completed_at = now(),
      total_elapsed_ms = v_elapsed_sum,
      submission_result = v_result,
      version = version + 1,
      updated_at = now()
  where id = v_session.id;

  update public.practice_session_events set result = v_result
  where user_id = v_user_id and client_event_id = p_client_event_id;
  return v_result;
end;
$function$;
