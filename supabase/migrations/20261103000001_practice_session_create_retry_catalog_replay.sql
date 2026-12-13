-- Generated with Supabase CLI 2.121.0; timestamp ordered after the already-applied
-- 20261103000000 migration because its version is future-dated relative to creation.
-- Correct create-session retries to replay before current catalog eligibility checks.
-- A new key remains fail-closed; only an exact, stored fingerprint replays.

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

  v_result := jsonb_build_object('sessionId', v_session.id, 'status', v_session.status, 'created', true);
  update public.practice_session_events set result = v_result
  where user_id = v_user_id and client_event_id = p_client_event_id;

  return v_result;
end;
$function$;
