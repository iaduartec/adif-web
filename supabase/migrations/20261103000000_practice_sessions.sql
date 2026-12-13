-- Migration: practice_sessions and practice_session_answers
-- Date: 2026-11-02
-- Purpose: Secure persistence of practice sessions with RLS and idempotency

-- ============================================================
-- 1. practice_sessions table
-- ============================================================
CREATE TABLE public.practice_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  domain TEXT NOT NULL,
  topic_id TEXT,
  mode TEXT NOT NULL CHECK (mode IN ('training', 'practice')),
  question_count INTEGER NOT NULL CHECK (question_count > 0),
  question_ids TEXT[] NOT NULL,
  status TEXT NOT NULL DEFAULT 'CREATED' CHECK (status IN ('CREATED', 'IN_PROGRESS', 'SUBMITTED', 'COMPLETED', 'ABANDONED')),
  version INTEGER NOT NULL DEFAULT 1,
  started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  completed_at TIMESTAMPTZ,
  total_elapsed_ms BIGINT DEFAULT 0 CHECK (total_elapsed_ms >= 0),
  submission_result JSONB,
  client_event_id UUID NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Composite unique for FK from answers
ALTER TABLE public.practice_sessions ADD CONSTRAINT uq_practice_sessions_id_user UNIQUE (id, user_id);

-- Indexes
CREATE INDEX idx_practice_sessions_user ON public.practice_sessions(user_id);
CREATE INDEX idx_practice_sessions_status ON public.practice_sessions(status);
CREATE UNIQUE INDEX idx_practice_sessions_client_event ON public.practice_sessions(user_id, client_event_id);

-- RLS
ALTER TABLE public.practice_sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "practice_sessions_select_own"
  ON public.practice_sessions FOR SELECT
  USING (auth.uid() = user_id);

-- No direct UPDATE/DELETE from client (only via RPC)
-- (No policies for UPDATE/DELETE = denied by default with RLS enabled)

-- Permissions: anon has no access, authenticated can SELECT/INSERT only
REVOKE ALL ON public.practice_sessions FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.practice_sessions TO authenticated;

-- ============================================================
-- 2. practice_session_answers table
-- ============================================================
CREATE TABLE public.practice_session_answers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID NOT NULL,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  question_id TEXT NOT NULL,
  selected_answer TEXT NOT NULL CHECK (selected_answer IN ('A', 'B', 'C', 'D')),
  elapsed_ms INTEGER CHECK (elapsed_ms >= 0),
  client_event_id UUID NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  -- Composite FK: ensures session_id and user_id belong together
  FOREIGN KEY (session_id, user_id) REFERENCES public.practice_sessions(id, user_id) ON DELETE CASCADE,
  UNIQUE(session_id, question_id)
);

-- Indexes
CREATE INDEX idx_session_answers_session ON public.practice_session_answers(session_id);
CREATE INDEX idx_session_answers_user ON public.practice_session_answers(user_id);
CREATE UNIQUE INDEX idx_session_answers_client_event ON public.practice_session_answers(user_id, client_event_id);

-- RLS
ALTER TABLE public.practice_session_answers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "practice_session_answers_select_own"
  ON public.practice_session_answers FOR SELECT
  USING (auth.uid() = user_id);

-- No direct INSERT/UPDATE/DELETE from client (only via RPC)
-- (No policies for INSERT/UPDATE/DELETE = denied by default with RLS enabled)

-- Permissions: anon has no access, authenticated can SELECT only
REVOKE ALL ON public.practice_session_answers FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.practice_session_answers TO authenticated;

-- ============================================================
-- 3. Idempotency log (persistent)
-- ============================================================
CREATE TABLE public.practice_session_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  client_event_id UUID NOT NULL,
  operation TEXT NOT NULL,
  payload_fingerprint TEXT NOT NULL,
  result JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id, client_event_id)
);

ALTER TABLE public.practice_session_events ENABLE ROW LEVEL SECURITY;

-- No client access at all (only via RPC with SECURITY DEFINER)
REVOKE ALL ON public.practice_session_events FROM PUBLIC, anon, authenticated;

-- Only reviewed original questions may be placed in a persisted practice
-- session. This private snapshot pins their domain and topic as well as their
-- server-side answer registry entry; the API's content check is not trusted.
CREATE TABLE private.practice_session_questions (
  question_id TEXT PRIMARY KEY REFERENCES private.learning_questions(question_id) ON DELETE CASCADE,
  domain TEXT NOT NULL CHECK (domain IN ('general-knowledge', 'english-a2', 'psychometric', 'telecom')),
  topic_id TEXT NOT NULL CHECK (btrim(topic_id) <> ''),
  active BOOLEAN NOT NULL DEFAULT TRUE
);
REVOKE ALL ON private.practice_session_questions FROM PUBLIC, anon, authenticated;

-- BEGIN GENERATED PRACTICE SESSION QUESTION CATALOG
-- Regenerate with: pnpm exec tsx scripts/export-practice-session-catalog.ts
INSERT INTO private.practice_session_questions (question_id, domain, topic_id)
SELECT seed.question_id, seed.domain, seed.topic_id
FROM jsonb_to_recordset('[{"question_id":"orig-a2-there-is-are-001","domain":"english-a2","topic_id":"there-is-are"},{"question_id":"orig-a2-present-simple-001","domain":"english-a2","topic_id":"present-simple"},{"question_id":"orig-a2-present-continuous-001","domain":"english-a2","topic_id":"present-continuous"},{"question_id":"orig-a2-past-simple-001","domain":"english-a2","topic_id":"past-simple"},{"question_id":"orig-a2-future-001","domain":"english-a2","topic_id":"future"},{"question_id":"orig-a2-modal-verbs-001","domain":"english-a2","topic_id":"modal-verbs"},{"question_id":"orig-a2-comparatives-001","domain":"english-a2","topic_id":"comparatives"},{"question_id":"orig-a2-prepositions-001","domain":"english-a2","topic_id":"prepositions"},{"question_id":"orig-a2-quantifiers-001","domain":"english-a2","topic_id":"quantifiers"},{"question_id":"orig-a2-countable-uncountable-001","domain":"english-a2","topic_id":"countable-uncountable"},{"question_id":"orig-a2-simple-conditionals-001","domain":"english-a2","topic_id":"simple-conditionals"},{"question_id":"orig-a2-vocabulary-001","domain":"english-a2","topic_id":"vocabulary"},{"question_id":"orig-a2-signs-notices-001","domain":"english-a2","topic_id":"signs-notices"},{"question_id":"orig-a2-short-messages-001","domain":"english-a2","topic_id":"short-messages"},{"question_id":"orig-a2-emails-001","domain":"english-a2","topic_id":"emails"},{"question_id":"orig-a2-everyday-situations-001","domain":"english-a2","topic_id":"everyday-situations"},{"question_id":"orig-a2-shops-001","domain":"english-a2","topic_id":"shops"},{"question_id":"orig-a2-hotels-001","domain":"english-a2","topic_id":"hotels"},{"question_id":"orig-a2-airports-001","domain":"english-a2","topic_id":"airports"},{"question_id":"orig-a2-health-001","domain":"english-a2","topic_id":"health"},{"question_id":"orig-a2-reading-comprehension-001","domain":"english-a2","topic_id":"reading-comprehension"},{"question_id":"orig-a2-railway-vocabulary-001","domain":"english-a2","topic_id":"railway-vocabulary"},{"question_id":"orig-gen-igualdad-001","domain":"general-knowledge","topic_id":"igualdad-ley-completa"},{"question_id":"orig-gen-igualdad-002","domain":"general-knowledge","topic_id":"igualdad-ley-completa"},{"question_id":"orig-gen-igualdad-003","domain":"general-knowledge","topic_id":"igualdad-ley-completa"},{"question_id":"orig-gen-igualdad-004","domain":"general-knowledge","topic_id":"igualdad-ley-completa"},{"question_id":"orig-gen-prl-001","domain":"general-knowledge","topic_id":"prl-capitulo-iii"},{"question_id":"orig-gen-prl-002","domain":"general-knowledge","topic_id":"prl-capitulo-iii"},{"question_id":"orig-gen-prl-003","domain":"general-knowledge","topic_id":"prl-capitulo-iii"},{"question_id":"orig-gen-prl-004","domain":"general-knowledge","topic_id":"prl-capitulo-iii"},{"question_id":"orig-gen-prl-005","domain":"general-knowledge","topic_id":"prl-capitulo-v"},{"question_id":"orig-gen-estatuto-001","domain":"general-knowledge","topic_id":"estatuto-capitulo-i"},{"question_id":"orig-gen-estatuto-002","domain":"general-knowledge","topic_id":"estatuto-capitulo-ii"},{"question_id":"orig-gen-estatuto-003","domain":"general-knowledge","topic_id":"estatuto-capitulo-iii"},{"question_id":"orig-gen-estatuto-004","domain":"general-knowledge","topic_id":"estatuto-capitulo-iii"},{"question_id":"orig-gen-estatuto-005","domain":"general-knowledge","topic_id":"estatuto-capitulo-iv"},{"question_id":"orig-gen-estatuto-006","domain":"general-knowledge","topic_id":"estatuto-capitulo-vi"},{"question_id":"orig-gen-conducta-001","domain":"general-knowledge","topic_id":"ebep-capitulo-vi-titulo-iii"},{"question_id":"orig-gen-conducta-002","domain":"general-knowledge","topic_id":"ebep-capitulo-vi-titulo-iii"},{"question_id":"orig-gen-conducta-003","domain":"general-knowledge","topic_id":"ebep-capitulo-vi-titulo-iii"},{"question_id":"orig-gen-incompat-001","domain":"general-knowledge","topic_id":"incompatibilidades-ley-completa"},{"question_id":"orig-gen-incompat-002","domain":"general-knowledge","topic_id":"incompatibilidades-ley-completa"},{"question_id":"orig-gen-incompat-003","domain":"general-knowledge","topic_id":"incompatibilidades-ley-completa"},{"question_id":"orig-gen-incompat-004","domain":"general-knowledge","topic_id":"incompatibilidades-ley-completa"},{"question_id":"orig-gen-igualdad-005","domain":"general-knowledge","topic_id":"igualdad-ley-completa"},{"question_id":"orig-gen-igualdad-006","domain":"general-knowledge","topic_id":"igualdad-ley-completa"},{"question_id":"orig-gen-igualdad-007","domain":"general-knowledge","topic_id":"igualdad-ley-completa"},{"question_id":"orig-gen-igualdad-008","domain":"general-knowledge","topic_id":"igualdad-ley-completa"},{"question_id":"orig-gen-igualdad-009","domain":"general-knowledge","topic_id":"igualdad-ley-completa"},{"question_id":"orig-gen-igualdad-010","domain":"general-knowledge","topic_id":"igualdad-ley-completa"},{"question_id":"orig-gen-igualdad-011","domain":"general-knowledge","topic_id":"igualdad-ley-completa"},{"question_id":"orig-gen-igualdad-012","domain":"general-knowledge","topic_id":"igualdad-ley-completa"},{"question_id":"orig-gen-igualdad-013","domain":"general-knowledge","topic_id":"igualdad-ley-completa"},{"question_id":"orig-gen-igualdad-014","domain":"general-knowledge","topic_id":"igualdad-ley-completa"},{"question_id":"orig-gen-prl-006","domain":"general-knowledge","topic_id":"prl-capitulo-iii"},{"question_id":"orig-gen-prl-007","domain":"general-knowledge","topic_id":"prl-capitulo-iii"},{"question_id":"orig-gen-prl-008","domain":"general-knowledge","topic_id":"prl-capitulo-iii"},{"question_id":"orig-gen-prl-009","domain":"general-knowledge","topic_id":"prl-capitulo-iii"},{"question_id":"orig-gen-prl-010","domain":"general-knowledge","topic_id":"prl-capitulo-iii"},{"question_id":"orig-gen-prl-011","domain":"general-knowledge","topic_id":"prl-capitulo-iii"},{"question_id":"orig-gen-prl-012","domain":"general-knowledge","topic_id":"prl-capitulo-iii"},{"question_id":"orig-gen-prl-013","domain":"general-knowledge","topic_id":"prl-capitulo-iii"},{"question_id":"orig-gen-prl-014","domain":"general-knowledge","topic_id":"prl-capitulo-v"},{"question_id":"orig-gen-estatuto-007","domain":"general-knowledge","topic_id":"estatuto-capitulo-i"},{"question_id":"orig-gen-estatuto-008","domain":"general-knowledge","topic_id":"estatuto-capitulo-ii"},{"question_id":"orig-gen-estatuto-009","domain":"general-knowledge","topic_id":"estatuto-capitulo-ii"},{"question_id":"orig-gen-estatuto-010","domain":"general-knowledge","topic_id":"estatuto-capitulo-iii"},{"question_id":"orig-gen-estatuto-011","domain":"general-knowledge","topic_id":"estatuto-capitulo-iii"},{"question_id":"orig-gen-estatuto-012","domain":"general-knowledge","topic_id":"estatuto-capitulo-iii"},{"question_id":"orig-gen-estatuto-013","domain":"general-knowledge","topic_id":"estatuto-capitulo-iii"},{"question_id":"orig-gen-estatuto-014","domain":"general-knowledge","topic_id":"estatuto-capitulo-iv"},{"question_id":"orig-gen-estatuto-015","domain":"general-knowledge","topic_id":"estatuto-capitulo-v"},{"question_id":"orig-gen-estatuto-016","domain":"general-knowledge","topic_id":"estatuto-capitulo-v"},{"question_id":"orig-gen-estatuto-017","domain":"general-knowledge","topic_id":"estatuto-capitulo-v"},{"question_id":"orig-gen-estatuto-018","domain":"general-knowledge","topic_id":"estatuto-capitulo-vi"},{"question_id":"orig-gen-conducta-004","domain":"general-knowledge","topic_id":"ebep-capitulo-vi-titulo-iii"},{"question_id":"orig-gen-conducta-005","domain":"general-knowledge","topic_id":"ebep-capitulo-vi-titulo-iii"},{"question_id":"orig-gen-incompat-005","domain":"general-knowledge","topic_id":"incompatibilidades-ley-completa"},{"question_id":"orig-gen-incompat-006","domain":"general-knowledge","topic_id":"incompatibilidades-ley-completa"},{"question_id":"orig-gen-incompat-007","domain":"general-knowledge","topic_id":"incompatibilidades-ley-completa"},{"question_id":"orig-psico-verbal-001","domain":"psychometric","topic_id":"verbal"},{"question_id":"orig-psico-verbal-002","domain":"psychometric","topic_id":"verbal"},{"question_id":"orig-psico-synonym-antonym-001","domain":"psychometric","topic_id":"synonym-antonym"},{"question_id":"orig-psico-synonym-antonym-002","domain":"psychometric","topic_id":"synonym-antonym"},{"question_id":"orig-psico-numerical-001","domain":"psychometric","topic_id":"numerical"},{"question_id":"orig-psico-numerical-002","domain":"psychometric","topic_id":"numerical"},{"question_id":"orig-psico-calculation-001","domain":"psychometric","topic_id":"calculation"},{"question_id":"orig-psico-calculation-002","domain":"psychometric","topic_id":"calculation"},{"question_id":"orig-psico-series-001","domain":"psychometric","topic_id":"series"},{"question_id":"orig-psico-series-002","domain":"psychometric","topic_id":"series"},{"question_id":"orig-psico-logic-001","domain":"psychometric","topic_id":"logic"},{"question_id":"orig-psico-logic-002","domain":"psychometric","topic_id":"logic"},{"question_id":"orig-psico-matrices-001","domain":"psychometric","topic_id":"matrices"},{"question_id":"orig-psico-matrices-002","domain":"psychometric","topic_id":"matrices"},{"question_id":"orig-psico-abstract-patterns-001","domain":"psychometric","topic_id":"abstract-patterns"},{"question_id":"orig-psico-abstract-patterns-002","domain":"psychometric","topic_id":"abstract-patterns"},{"question_id":"orig-psico-attention-001","domain":"psychometric","topic_id":"attention"},{"question_id":"orig-psico-attention-002","domain":"psychometric","topic_id":"attention"},{"question_id":"orig-psico-difference-detection-001","domain":"psychometric","topic_id":"difference-detection"},{"question_id":"orig-psico-difference-detection-002","domain":"psychometric","topic_id":"difference-detection"},{"question_id":"orig-psico-memory-001","domain":"psychometric","topic_id":"memory"},{"question_id":"orig-psico-memory-002","domain":"psychometric","topic_id":"memory"},{"question_id":"orig-psico-sequences-001","domain":"psychometric","topic_id":"sequences"},{"question_id":"orig-psico-sequences-002","domain":"psychometric","topic_id":"sequences"},{"question_id":"orig-psico-perceptual-speed-001","domain":"psychometric","topic_id":"perceptual-speed"},{"question_id":"orig-psico-perceptual-speed-002","domain":"psychometric","topic_id":"perceptual-speed"},{"question_id":"orig-tel-ict-001","domain":"telecom","topic_id":"ict-capitulo-i"},{"question_id":"orig-tel-ict-002","domain":"telecom","topic_id":"ict-capitulo-i"},{"question_id":"orig-tel-ict-003","domain":"telecom","topic_id":"ict-capitulo-ii"},{"question_id":"orig-tel-ict-004","domain":"telecom","topic_id":"ict-anexo-iii"},{"question_id":"orig-tel-ict-005","domain":"telecom","topic_id":"ict-anexo-iii"},{"question_id":"orig-tel-ict-006-v2","domain":"telecom","topic_id":"ict-anexo-iii"},{"question_id":"orig-tel-ict-007","domain":"telecom","topic_id":"ict-anexo-ii"},{"question_id":"orig-tel-ict-008","domain":"telecom","topic_id":"ict-anexo-ii"},{"question_id":"orig-tel-ict-009","domain":"telecom","topic_id":"ict-anexo-ii"},{"question_id":"orig-tel-ict-010","domain":"telecom","topic_id":"ict-anexo-i"},{"question_id":"orig-tel-ict-011","domain":"telecom","topic_id":"ict-anexo-i"},{"question_id":"orig-tel-ict-012","domain":"telecom","topic_id":"ict-anexo-v"},{"question_id":"orig-tel-rcf-001","domain":"telecom","topic_id":"rcf-capitulo-1"},{"question_id":"orig-tel-rcf-002","domain":"telecom","topic_id":"rcf-capitulo-1"},{"question_id":"orig-tel-rcf-003","domain":"telecom","topic_id":"rcf-capitulo-1"},{"question_id":"orig-tel-rcf-004","domain":"telecom","topic_id":"rcf-capitulo-1"},{"question_id":"orig-tel-rcf-005","domain":"telecom","topic_id":"rcf-capitulo-1"},{"question_id":"orig-tel-rcf-006","domain":"telecom","topic_id":"rcf-capitulo-1"},{"question_id":"orig-tel-rcf-007","domain":"telecom","topic_id":"rcf-capitulo-1"},{"question_id":"orig-tel-rcf-008","domain":"telecom","topic_id":"rcf-capitulo-1"},{"question_id":"orig-tel-rcf-009","domain":"telecom","topic_id":"rcf-capitulo-1"},{"question_id":"orig-tel-rcf-010","domain":"telecom","topic_id":"rcf-capitulo-1"},{"question_id":"orig-tel-rcf-011","domain":"telecom","topic_id":"rcf-capitulo-1"},{"question_id":"orig-tel-rcf-012","domain":"telecom","topic_id":"rcf-capitulo-1"},{"question_id":"orig-tel-ict-013","domain":"telecom","topic_id":"ict-anexo-ii"},{"question_id":"orig-tel-ict-014","domain":"telecom","topic_id":"ict-anexo-ii"},{"question_id":"orig-tel-ict-015","domain":"telecom","topic_id":"ict-anexo-ii"},{"question_id":"orig-tel-ict-016","domain":"telecom","topic_id":"ict-anexo-ii"},{"question_id":"orig-tel-ict-017-v2","domain":"telecom","topic_id":"ict-anexo-iii"},{"question_id":"orig-tel-ict-018","domain":"telecom","topic_id":"ict-anexo-ii"},{"question_id":"orig-tel-ict-019","domain":"telecom","topic_id":"ict-anexo-ii"},{"question_id":"orig-tel-ict-020","domain":"telecom","topic_id":"ict-anexo-ii"},{"question_id":"orig-tel-ict-021","domain":"telecom","topic_id":"ict-anexo-ii"},{"question_id":"orig-tel-ict-022","domain":"telecom","topic_id":"ict-anexo-ii"},{"question_id":"orig-tel-ict-023","domain":"telecom","topic_id":"ict-anexo-v"},{"question_id":"orig-tel-ict-024","domain":"telecom","topic_id":"ict-anexo-ii"},{"question_id":"orig-tel-ict-025","domain":"telecom","topic_id":"ict-anexo-ii"},{"question_id":"orig-tel-ict-026","domain":"telecom","topic_id":"ict-anexo-ii"},{"question_id":"orig-tel-ict-027","domain":"telecom","topic_id":"ict-anexo-ii"},{"question_id":"orig-tel-ict-028","domain":"telecom","topic_id":"ict-anexo-ii"},{"question_id":"orig-tel-ict-029","domain":"telecom","topic_id":"ict-anexo-i"},{"question_id":"orig-tel-ict-030","domain":"telecom","topic_id":"ict-anexo-i"},{"question_id":"orig-tel-ict-031","domain":"telecom","topic_id":"ict-anexo-ii"},{"question_id":"orig-tel-ict-032","domain":"telecom","topic_id":"ict-anexo-i"},{"question_id":"orig-tel-ict-033","domain":"telecom","topic_id":"ict-anexo-i"},{"question_id":"orig-tel-ict-034","domain":"telecom","topic_id":"ict-anexo-ii"},{"question_id":"orig-tel-rcf-013","domain":"telecom","topic_id":"rcf-capitulo-1"},{"question_id":"orig-tel-rcf-014","domain":"telecom","topic_id":"rcf-capitulo-2"},{"question_id":"orig-tel-rcf-015","domain":"telecom","topic_id":"rcf-capitulo-4"},{"question_id":"orig-tel-rcf-016","domain":"telecom","topic_id":"rcf-capitulo-5"},{"question_id":"orig-tel-rcf-017","domain":"telecom","topic_id":"rcf-capitulo-1"},{"question_id":"orig-tel-rcf-018","domain":"telecom","topic_id":"rcf-capitulo-5"}]'::jsonb)
  AS seed(question_id TEXT, domain TEXT, topic_id TEXT);
-- END GENERATED PRACTICE SESSION QUESTION CATALOG

-- ============================================================
-- 4. RPC: create_practice_session
-- ============================================================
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

-- ============================================================
-- 5. RPC: get_practice_session
-- ============================================================
CREATE OR REPLACE FUNCTION public.get_practice_session(p_session_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
declare
  v_user_id uuid := auth.uid();
  v_session public.practice_sessions%rowtype;
  v_answers jsonb;
begin
  if v_user_id is null then
    raise exception 'Authentication is required.' using errcode = '28000';
  end if;

  select * into v_session
  from public.practice_sessions
  where id = p_session_id and user_id = v_user_id;

  if not found then
    raise exception 'Session not found.' using errcode = 'P0002';
  end if;

  select coalesce(jsonb_object_agg(question_id, selected_answer), '{}'::jsonb) into v_answers
  from public.practice_session_answers
  where session_id = p_session_id and user_id = v_user_id;

  return jsonb_build_object(
    'id', v_session.id,
    'domain', v_session.domain,
    'topicId', v_session.topic_id,
    'mode', v_session.mode,
    'questionCount', v_session.question_count,
    'questionIds', v_session.question_ids,
    'status', v_session.status,
    'version', v_session.version,
    'startedAt', v_session.started_at,
    'completedAt', v_session.completed_at,
    'totalElapsedMs', v_session.total_elapsed_ms,
    'answers', v_answers,
    'result', case when v_session.status = 'COMPLETED' then v_session.submission_result else null end
  );
end;
$function$;

-- ============================================================
-- 6. RPC: save_practice_answer
-- ============================================================
CREATE OR REPLACE FUNCTION public.save_practice_answer(
  p_session_id UUID,
  p_question_id TEXT,
  p_selected_answer TEXT,
  p_elapsed_ms INTEGER,
  p_client_event_id UUID,
  p_expected_version INTEGER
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
  v_answer public.practice_session_answers%rowtype;
  v_result jsonb;
begin
  if v_user_id is null then
    raise exception 'Authentication is required.' using errcode = '28000';
  end if;
  if p_client_event_id is null then
    raise exception 'Idempotency key is required.' using errcode = '23514';
  end if;
  if p_session_id is null or p_question_id is null or btrim(p_question_id) = ''
     or p_selected_answer is null or p_selected_answer not in ('A', 'B', 'C', 'D') then
    raise exception 'Invalid answer.' using errcode = '23514';
  end if;
  if p_elapsed_ms is null or p_elapsed_ms < 0 or p_elapsed_ms > 86400000 then
    raise exception 'Elapsed time outside range.' using errcode = '23514';
  end if;
  if p_expected_version is null or p_expected_version < 1 then
    raise exception 'Expected version is required.' using errcode = '23514';
  end if;

  v_fingerprint := jsonb_build_array('save_answer', p_session_id, p_question_id, p_selected_answer, p_elapsed_ms)::text;
  insert into public.practice_session_events (user_id, client_event_id, operation, payload_fingerprint)
  values (v_user_id, p_client_event_id, 'save_answer', v_fingerprint)
  on conflict (user_id, client_event_id) do nothing
  returning * into v_event;

  if not found then
    select * into strict v_event
    from public.practice_session_events
    where user_id = v_user_id and client_event_id = p_client_event_id
    for update;
    if v_event.operation <> 'save_answer' or v_event.payload_fingerprint is distinct from v_fingerprint then
      raise exception 'Idempotency key was already used with a different payload.' using errcode = '23514';
    end if;
    if v_event.result is null then
      raise exception 'Answer retry has no stored result.' using errcode = '23514';
    end if;
    return jsonb_set(v_event.result, '{idempotent}', 'true'::jsonb);
  end if;

  -- All mutating RPCs lock the event key before the session row.
  select * into v_session
  from public.practice_sessions
  where id = p_session_id and user_id = v_user_id
  for update;
  if not found then
    raise exception 'Session not found.' using errcode = 'P0002';
  end if;
  if v_session.status in ('COMPLETED', 'ABANDONED', 'SUBMITTED') then
    raise exception 'Session is finalized.' using errcode = '23514';
  end if;
  if v_session.version is distinct from p_expected_version then
    raise exception 'Version conflict.' using errcode = '40001';
  end if;
  if not (p_question_id = ANY(v_session.question_ids)) then
    raise exception 'Question not in session.' using errcode = '23514';
  end if;

  -- Upsert answer
  insert into public.practice_session_answers (session_id, user_id, question_id, selected_answer, elapsed_ms, client_event_id)
  values (v_session.id, v_user_id, p_question_id, p_selected_answer, p_elapsed_ms, p_client_event_id)
  on conflict (session_id, question_id) do update
  set selected_answer = excluded.selected_answer,
      elapsed_ms = excluded.elapsed_ms,
      updated_at = now()
  returning * into v_answer;

  -- Update session status and version
  update public.practice_sessions
  set status = 'IN_PROGRESS',
      version = version + 1,
      updated_at = now()
  where id = v_session.id;

  v_result := jsonb_build_object('saved', true, 'idempotent', false, 'version', v_session.version + 1);
  update public.practice_session_events set result = v_result
  where user_id = v_user_id and client_event_id = p_client_event_id;
  return v_result;
end;
$function$;

-- ============================================================
-- 7. RPC: submit_practice_session (atomic finalization)
-- ============================================================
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

-- ============================================================
-- 8. RPC: abandon_practice_session
-- ============================================================
CREATE OR REPLACE FUNCTION public.abandon_practice_session(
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
  v_event public.practice_session_events%rowtype;
  v_fingerprint text;
  v_result jsonb;
begin
  if v_user_id is null then
    raise exception 'Authentication is required.' using errcode = '28000';
  end if;

  if p_session_id is null then
    raise exception 'Session ID is required.' using errcode = '23514';
  end if;
  if p_client_event_id is null then
    raise exception 'Idempotency key is required.' using errcode = '23514';
  end if;
  v_fingerprint := jsonb_build_array('abandon_session', p_session_id)::text;

  insert into public.practice_session_events (user_id, client_event_id, operation, payload_fingerprint)
  values (v_user_id, p_client_event_id, 'abandon_session', v_fingerprint)
  on conflict (user_id, client_event_id) do nothing
  returning * into v_event;

  if not found then
    select * into strict v_event
    from public.practice_session_events
    where user_id = v_user_id and client_event_id = p_client_event_id
    for update;
    if v_event.operation <> 'abandon_session' or v_event.payload_fingerprint is distinct from v_fingerprint then
      raise exception 'Idempotency key was already used with a different payload.' using errcode = '23514';
    end if;
    if v_event.result is null then
      raise exception 'Abandon retry has no stored result.' using errcode = '23514';
    end if;
    return jsonb_set(v_event.result, '{idempotent}', 'true'::jsonb);
  end if;

  -- Keep the event-key-before-session lock order consistent with save/submit.
  select * into v_session
  from public.practice_sessions
  where id = p_session_id and user_id = v_user_id
  for update;
  if not found then
    raise exception 'Session not found.' using errcode = 'P0002';
  end if;

  if v_session.status in ('COMPLETED', 'ABANDONED') then
    v_result := jsonb_build_object('status', v_session.status, 'idempotent', true);
    update public.practice_session_events set result = v_result
    where user_id = v_user_id and client_event_id = p_client_event_id;
    return v_result;
  end if;
  if v_session.status not in ('CREATED', 'IN_PROGRESS') then
    raise exception 'Session cannot be abandoned in current state.' using errcode = '23514';
  end if;

  update public.practice_sessions
  set status = 'ABANDONED',
      version = version + 1,
      updated_at = now()
  where id = v_session.id;

  v_result := jsonb_build_object('status', 'ABANDONED', 'idempotent', false);
  update public.practice_session_events set result = v_result
  where user_id = v_user_id and client_event_id = p_client_event_id;
  return v_result;
end;
$function$;

-- ============================================================
-- 9. Least-privilege grants for RPC functions. SECURITY DEFINER functions
-- receive EXECUTE from PUBLIC by default, so revoke both PUBLIC and anon first.
-- ============================================================
REVOKE ALL ON FUNCTION public.create_practice_session(TEXT, TEXT, TEXT, TEXT[], UUID) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.get_practice_session(UUID) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.save_practice_answer(UUID, TEXT, TEXT, INTEGER, UUID, INTEGER) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.submit_practice_session(UUID, UUID) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.abandon_practice_session(UUID, UUID) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.create_practice_session(TEXT, TEXT, TEXT, TEXT[], UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_practice_session(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.save_practice_answer(UUID, TEXT, TEXT, INTEGER, UUID, INTEGER) TO authenticated;
GRANT EXECUTE ON FUNCTION public.submit_practice_session(UUID, UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.abandon_practice_session(UUID, UUID) TO authenticated;

-- A dedicated trigger function avoids replacing the shared public helper used
-- by unrelated tables and remains unavailable through the Data API.
CREATE FUNCTION private.set_practice_session_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = pg_catalog.now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = '';
REVOKE ALL ON FUNCTION private.set_practice_session_updated_at() FROM PUBLIC, anon, authenticated;

CREATE TRIGGER trg_practice_sessions_updated_at
  BEFORE UPDATE ON public.practice_sessions
  FOR EACH ROW EXECUTE FUNCTION private.set_practice_session_updated_at();

CREATE TRIGGER trg_practice_session_answers_updated_at
  BEFORE UPDATE ON public.practice_session_answers
  FOR EACH ROW EXECUTE FUNCTION private.set_practice_session_updated_at();
