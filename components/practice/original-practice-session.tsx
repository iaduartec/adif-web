"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import type { OriginalPracticeQuestionDto } from "../../lib/content/original-practice-public-dto";
import { Button } from "../ui/button";

type AnswerKey = "A" | "B" | "C" | "D";
type Mode = "training" | "practice";
type Envelope = { body: string };
type Result = { isCorrect: boolean; correctAnswer?: AnswerKey; selectedAnswer?: AnswerKey | null; omitted?: boolean; explanation?: string };
type ActiveSession = { id: string; domain: string; topic_id: string | null; mode: Mode; question_count: number; question_ids: string[]; status: string; version: number };

function retryable(status: number) {
  return status === 408 || status === 425 || status === 429 || status >= 500;
}

function nowMs() {
  return Date.now();
}

/**
 * Original questions are scored by the server session RPC; answer keys stay private.
 */
export function OriginalPracticeSession({
  questions,
  title = "Práctica original",
}: {
  questions: readonly OriginalPracticeQuestionDto[];
  title?: string;
}) {
  const [mode, setMode] = useState<Mode>("training");
  const [topicId, setTopicId] = useState("all");
  const [questionCount, setQuestionCount] = useState(Math.min(10, questions.length));
  const [started, setStarted] = useState(false);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Partial<Record<string, AnswerKey>>>({});
  const [results, setResults] = useState<Record<string, Result>>({});
  const [practiceComplete, setPracticeComplete] = useState(false);
  const [envelopes, setEnvelopes] = useState<Record<string, Envelope>>({});
  const [message, setMessage] = useState("");
  const [messageIsError, setMessageIsError] = useState(false);
  const [activeSession, setActiveSession] = useState<ActiveSession | null>(null);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [sessionVersion, setSessionVersion] = useState(1);
  const [discovering, setDiscovering] = useState(true);
  const [savingAnswer, setSavingAnswer] = useState(false);
  const [pendingAnswer, setPendingAnswer] = useState<{ body: string; questionId: string } | null>(null);
  const [restoredQuestionIds, setRestoredQuestionIds] = useState<string[] | null>(null);
  const [sessionScore, setSessionScore] = useState<{ correct: number; total: number } | null>(null);
  const [isPending, startTransition] = useTransition();
  const questionStartedAt = useRef<Record<string, number>>({});
  const questionElapsedMs = useRef<Record<string, number>>({});
  const createEnvelope = useRef<{ fingerprint: string; body: string } | null>(null);
  const submitEventId = useRef<string | null>(null);
  const createOwnerId = useRef<string | null>(null);
  const topics = [...new Map(questions.map((item) => [item.topicId, item.topic])).entries()]
    .sort((left, right) => left[1].localeCompare(right[1]));
  const availableQuestions = topicId === "all" ? questions : questions.filter((item) => item.topicId === topicId);
  const effectiveQuestionCount = Math.min(Math.max(1, questionCount), availableQuestions.length);
  const activeQuestions = restoredQuestionIds
    ? restoredQuestionIds.map((id) => questions.find((item) => item.id === id)).filter((item): item is OriginalPracticeQuestionDto => Boolean(item))
    : availableQuestions.slice(0, effectiveQuestionCount);
  const question = activeQuestions[index];
  const questionId = question?.id;
  const complete = mode === "training" ? Object.keys(results).length === activeQuestions.length : practiceComplete;
  const hasUnfinishedWork = started && !complete && Object.keys(answers).length > 0;
  const domain = questions[0]?.domain;
  useEffect(() => {
    if (!domain) { setDiscovering(false); return; }
    let cancelled = false;
    async function discover() {
      try {
        const responses = await Promise.all(["IN_PROGRESS", "CREATED"].map((status) =>
          fetch(`/api/practice-sessions/active?domain=${encodeURIComponent(domain)}&status=${status}`),
        ));
        const payloads = await Promise.all(responses.map((response) => response.ok ? response.json() : Promise.resolve({ sessions: [] })));
        const candidates = payloads.flatMap((payload) => Array.isArray(payload.sessions) ? payload.sessions as ActiveSession[] : []);
        const usable = candidates.find((item) => item.mode === "practice" && item.domain === domain && item.question_ids?.length && item.question_ids.every((id) => questions.some((question) => question.id === id)));
        if (!cancelled) setActiveSession(usable ?? null);
      } catch {
        if (!cancelled) setMessage("No se han podido buscar sesiones guardadas. Puedes reintentar recargando la página.");
      } finally {
        if (!cancelled) setDiscovering(false);
      }
    }
    void discover();
    return () => { cancelled = true; };
  }, [domain, questions]);
  useEffect(() => {
    if (questionId) questionStartedAt.current[questionId] = nowMs();
  }, [questionId]);
  useEffect(() => {
    if (!hasUnfinishedWork) return;
    const warnOnExit = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = ""; };
    window.addEventListener("beforeunload", warnOnExit);
    return () => window.removeEventListener("beforeunload", warnOnExit);
  }, [hasUnfinishedWork]);

  if (!questions.length) return <p role="status">No hay preguntas originales disponibles para esta práctica.</p>;

  const allAnswered = activeQuestions.every((item) => answers[item.id] !== undefined);

  function focusQuestion(target: number) {
    const currentQuestion = activeQuestions[index];
    if (currentQuestion && questionStartedAt.current[currentQuestion.id]) {
      questionElapsedMs.current[currentQuestion.id] = (questionElapsedMs.current[currentQuestion.id] ?? 0)
        + Math.max(0, nowMs() - questionStartedAt.current[currentQuestion.id]!);
    }
    const nextQuestion = activeQuestions[target];
    if (nextQuestion) questionStartedAt.current[nextQuestion.id] = nowMs();
    setIndex(target);
  }

  function elapsedFor(itemId: string, now: number) {
    const accumulated = questionElapsedMs.current[itemId] ?? 0;
    const activeSince = questionStartedAt.current[itemId];
    return Math.max(0, accumulated + (itemId === question?.id && activeSince ? now - activeSince : 0));
  }

  async function startSession() {
    if (new Set(activeQuestions.map((item) => item.id)).size !== activeQuestions.length) {
      setMessage("El bloque contiene preguntas duplicadas y no se puede iniciar."); setMessageIsError(true); return;
    }
    if (mode === "training") {
      setIndex(0); setAnswers({}); setResults({}); setEnvelopes({}); setPracticeComplete(false); setSessionId(null); setSessionScore(null);
      setMessage(""); setMessageIsError(false); setStarted(true); return;
    }
    const storageKey = `adif-practice-session:${domain}`;
    createOwnerId.current ??= sessionStorage.getItem(storageKey) ?? crypto.randomUUID();
    sessionStorage.setItem(storageKey, createOwnerId.current);
    const existingClaim = localStorage.getItem(storageKey);
    if (existingClaim && !existingClaim.includes(createOwnerId.current)) {
      setMessageIsError(true); setMessage("Ya hay una sesión abierta o en creación en otra pestaña. Recarga en esa pestaña para continuar."); return;
    }
    if (activeSession && activeSession.mode === mode
      && activeSession.topic_id === (topicId === "all" ? null : topicId)
      && JSON.stringify(activeSession.question_ids) === JSON.stringify(activeQuestions.map((item) => item.id))) {
      await resumeSession();
      return;
    }
    if (activeSession) {
      setMessageIsError(true); setMessage("Termina o reanuda el bloque guardado antes de crear otro."); return;
    }
    setMessage(""); setMessageIsError(false);
    const fingerprint = JSON.stringify({ domain, topicId: topicId === "all" ? null : topicId, mode, questionIds: activeQuestions.map((item) => item.id) });
    if (!createEnvelope.current || createEnvelope.current.fingerprint !== fingerprint) {
      createEnvelope.current = { fingerprint, body: JSON.stringify({ ...JSON.parse(fingerprint), clientEventId: crypto.randomUUID() }) };
    }
    const body = createEnvelope.current.body;
    localStorage.setItem(storageKey, JSON.stringify({ owner: createOwnerId.current, createdAt: Date.now() }));
    setSavingAnswer(true);
    try {
      const response = await fetch("/api/practice-sessions", { method: "POST", headers: { "Content-Type": "application/json" }, body });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok || typeof payload.sessionId !== "string") throw new Error(payload.error ?? "No se ha podido crear la sesión. Reintenta.");
      setSessionId(payload.sessionId); setSessionVersion(Number(payload.version) || 1);
      localStorage.setItem(storageKey, JSON.stringify({ sessionId: payload.sessionId, createdAt: Date.now() }));
      createEnvelope.current = null;
      setActiveSession(null);
    } catch (error) {
      setMessageIsError(true); setMessage(error instanceof Error ? error.message : "Error de red al crear la sesión.");
      setSavingAnswer(false); return;
    }
    setIndex(0);
    setAnswers({});
    setResults({});
    setEnvelopes({});
    setPracticeComplete(false);
    setRestoredQuestionIds(null);
    setMessage("");
    setStarted(true);
    setSavingAnswer(false);
  }

  async function resumeSession() {
    if (!activeSession) return;
    const storageKey = `adif-practice-session:${domain}`;
    createOwnerId.current ??= sessionStorage.getItem(storageKey) ?? crypto.randomUUID();
    const existingClaim = localStorage.getItem(storageKey);
    if (existingClaim && !existingClaim.includes(createOwnerId.current)) {
      setMessageIsError(true); setMessage("Esta sesión está abierta en otra pestaña. Continúa allí para evitar conflictos de guardado."); return;
    }
    sessionStorage.setItem(storageKey, createOwnerId.current);
    setSavingAnswer(true); setMessage("");
    try {
      const response = await fetch(`/api/practice-sessions/${activeSession.id}`);
      const detail = await response.json();
      if (!response.ok || !Array.isArray(detail.questionIds) || !detail.questionIds.every((id: string) => questions.some((item) => item.id === id))) throw new Error("No se ha podido recuperar la sesión guardada.");
      const ordered = detail.questionIds.map((id: string) => questions.find((item) => item.id === id)!);
      setTopicId(detail.topicId ?? "all"); setMode(detail.mode); setQuestionCount(ordered.length);
      setRestoredQuestionIds(detail.questionIds);
      setAnswers(detail.answers ?? {}); setSessionId(detail.id); setSessionVersion(Number(detail.version) || 1);
      localStorage.setItem(`adif-practice-session:${detail.domain}`, JSON.stringify({ sessionId: detail.id, createdAt: Date.now() }));
      setResults({}); setPracticeComplete(false); setIndex(0); setStarted(true); setActiveSession(null);
    } catch (error) { setMessageIsError(true); setMessage(error instanceof Error ? error.message : "Error de red al recuperar la sesión."); }
    finally { setSavingAnswer(false); }
  }

  function choose(key: AnswerKey) {
    if (mode === "training") {
      setAnswers((current) => ({ ...current, [question.id]: key }));
      setMessage(""); setMessageIsError(false); return;
    }
    const selected = { body: JSON.stringify({ questionId: question.id, selectedAnswer: key, elapsedMs: elapsedFor(question.id, nowMs()), clientEventId: crypto.randomUUID(), expectedVersion: sessionVersion }), questionId: question.id };
    setAnswers((current) => ({ ...current, [question.id]: key }));
    setPendingAnswer(selected); setMessage(""); setMessageIsError(false);
    void saveSelection(selected);
  }

  async function saveSelection(envelope = pendingAnswer) {
    if (!sessionId || !envelope) return;
    setSavingAnswer(true);
    try {
      const response = await fetch(`/api/practice-sessions/${sessionId}/answers`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: envelope.body });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.error ?? "No se ha podido guardar la respuesta. Reintenta.");
      setSessionVersion(Number(payload.version) || sessionVersion + 1); setPendingAnswer(null);
    } catch (error) { setMessageIsError(true); setMessage(error instanceof Error ? error.message : "Error de red al guardar la respuesta."); }
    finally { setSavingAnswer(false); }
  }

  function finish() {
    if (!allAnswered) {
      setMessage("Responde todas las preguntas antes de finalizar.");
      setMessageIsError(false);
      return;
    }

    finishSession();
  }

  function finishSession() {
    if (!sessionId) { setMessageIsError(true); setMessage("No hay una sesión guardada para finalizar. Recarga y reanuda el bloque."); return; }
    submitEventId.current ??= crypto.randomUUID();
    setMessage("");
    setMessageIsError(false);

    startTransition(async () => {
      try {
        const response = await fetch(`/api/practice-sessions/${sessionId}/submit`, {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ clientEventId: submitEventId.current }),
        });
        const payload = await response.json().catch(() => ({})) as { error?: string; scoreCorrect?: number; scoreTotal?: number; results?: Record<string, Result> };
        if (!response.ok || !payload.results || typeof payload.scoreCorrect !== "number" || typeof payload.scoreTotal !== "number") {
          setMessageIsError(true); setMessage(payload.error ?? "No se ha podido confirmar la puntuación. Reintenta la entrega."); return;
        }
        setResults(payload.results);
        setSessionScore({ correct: payload.scoreCorrect, total: payload.scoreTotal });
        setPracticeComplete(true);
        localStorage.removeItem(`adif-practice-session:${domain}`);
      } catch (error) {
        setMessageIsError(true);
        setMessage(error instanceof Error ? error.message : "No se ha podido finalizar la sesión. Reintenta la entrega.");
      }
    });
  }

  function submitTrainingAnswer() {
    if (!answers[question.id]) {
      setMessage("Selecciona una respuesta antes de comprobar.");
      setMessageIsError(false);
      return;
    }
    const envelope = envelopes[question.id] ?? { body: JSON.stringify({
      questionId: question.id,
      selectedAnswer: answers[question.id],
      mode: "practice",
      elapsedMs: elapsedFor(question.id, nowMs()),
      clientEventId: crypto.randomUUID(),
    }) };
    setEnvelopes((current) => ({ ...current, [question.id]: envelope }));
    setMessage(""); setMessageIsError(false);
    startTransition(async () => {
      try {
        const response = await fetch("/api/attempts", { method: "POST", headers: { "Content-Type": "application/json" }, body: envelope.body });
        const payload = await response.json().catch(() => ({})) as Result & { error?: string; retryable?: boolean };
        if (!response.ok) {
          if (payload.retryable === false || (payload.retryable === undefined && !retryable(response.status))) {
            setEnvelopes((current) => { const next = { ...current }; delete next[question.id]; return next; });
          }
          setMessageIsError(true); setMessage(payload.error ?? "No se ha podido guardar la respuesta."); return;
        }
        if (typeof payload.isCorrect !== "boolean" || !["A", "B", "C", "D"].includes(payload.correctAnswer ?? "")) {
          setMessageIsError(true); setMessage("El servidor no ha confirmado la respuesta guardada."); return;
        }
        setEnvelopes((current) => { const next = { ...current }; delete next[question.id]; return next; });
        setResults((current) => ({ ...current, [question.id]: payload }));
      } catch (error) { setMessageIsError(true); setMessage(error instanceof Error ? error.message : "No se ha podido guardar la respuesta."); }
    });
  }

  function next() {
    if (!answers[question.id]) {
      setMessage("Selecciona una respuesta antes de continuar.");
      setMessageIsError(false);
      return;
    }
    if (index + 1 < activeQuestions.length) {
      focusQuestion(index + 1);
      setMessage("");
      setMessageIsError(false);
    }
  }

  return (
    <section aria-labelledby="original-practice-title" className="space-y-5">
      <header>
        <p className="course-eyebrow">Banco de elaboración propia</p>
        <h2 id="original-practice-title">{title}</h2>
        <p className="text-sm text-gray-600">Preguntas originales; no constituyen una simulación oficial de ADIF.</p>
      </header>

      {!started && (
        <div className="p-5 border border-rail bg-white space-y-4">
          {activeSession && <div role="status" className="border border-rail p-3"><p>Hay un bloque guardado con {activeSession.question_count} preguntas.</p><Button disabled={savingAnswer} onClick={resumeSession} type="button">Reanudar bloque</Button></div>}
          {discovering && <p role="status">Buscando sesiones guardadas…</p>}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block font-bold text-ink" htmlFor="original-practice-topic">Tema</label>
              <select
                className="mt-1 w-full border border-rail bg-white p-2"
                id="original-practice-topic"
                value={topicId}
                onChange={(event) => {
                  const nextTopicId = event.target.value;
                  const nextCount = nextTopicId === "all"
                    ? questions.length
                    : questions.filter((item) => item.topicId === nextTopicId).length;
                  setTopicId(nextTopicId);
                  setQuestionCount((current) => Math.min(current, nextCount));
                }}
              >
                <option value="all">Todos los temas ({questions.length})</option>
                {topics.map(([id, label]) => (
                  <option key={id} value={id}>{label} ({questions.filter((item) => item.topicId === id).length})</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-bold text-ink" htmlFor="original-practice-count">Cantidad de preguntas</label>
              <input
                className="mt-1 w-full border border-rail bg-white p-2"
                id="original-practice-count"
                max={availableQuestions.length}
                min={1}
                onChange={(event) => setQuestionCount(Math.min(availableQuestions.length, Math.max(1, Number(event.target.value) || 1)))}
                type="number"
                value={effectiveQuestionCount}
              />
              <p className="text-xs text-gray-600 mt-1">Entre 1 y {availableQuestions.length} disponibles.</p>
            </div>
          </div>
          <fieldset>
            <legend className="font-bold text-ink">Modo</legend>
            <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:gap-5">
              <label className="flex gap-2 items-start">
                <input checked={mode === "training"} name="original-practice-mode" onChange={() => setMode("training")} type="radio" value="training" />
                <span><strong>Entrenamiento</strong><span className="block text-sm text-gray-600">Guarda cada respuesta y consulta el resultado al finalizar.</span></span>
              </label>
              <label className="flex gap-2 items-start">
                <input checked={mode === "practice"} name="original-practice-mode" onChange={() => setMode("practice")} type="radio" value="practice" />
                <span><strong>Práctica</strong><span className="block text-sm text-gray-600">Responde el bloque, vuelve a cambiar elecciones y entrega al final.</span></span>
              </label>
            </div>
          <p className="text-sm text-gray-600 mt-3">En práctica, no se muestra ninguna solución antes de entregar el bloque y las respuestas se recuperan al volver. El entrenamiento conserva su corrección inmediata, pero no se reanuda al recargar.</p>
          </fieldset>
          <Button disabled={!activeQuestions.length || savingAnswer} onClick={startSession} type="button">Comenzar bloque</Button>
        </div>
      )}

      {started && question && <div className="p-5 border border-rail bg-white space-y-4">
        {!complete && <p role="note">Las respuestas guardadas se recuperan al volver a cargar esta página.</p>}
        <p className="course-eyebrow">Pregunta {index + 1} de {activeQuestions.length} · {question.topic}</p>
        <h3 className="font-bold text-ink">{question.prompt}</h3>
        {question.answerGrounding && (
          <p className="text-sm text-gray-600">
            Referencia para estudiar: {" "}
            <a className="text-accent underline" href={question.answerGrounding.url} rel="noopener noreferrer" target="_blank">
              {question.answerGrounding.sourceId} · {question.answerGrounding.locator}
            </a>
          </p>
        )}
        <fieldset disabled={isPending || savingAnswer || Boolean(pendingAnswer) || (mode === "training" && (Boolean(results[question.id]) || Boolean(envelopes[question.id]))) || (mode === "practice" && practiceComplete)}>
          <legend className="sr-only">Elige una respuesta</legend>
          <div className="space-y-2">
            {question.options.map((option) => (
              <label className="practice-option" key={option.key}>
                <input checked={answers[question.id] === option.key} name={`original-${question.id}`} onChange={() => choose(option.key)} type="radio" value={option.key} />
                <span><strong>{option.key}.</strong> {option.text}</span>
              </label>
            ))}
          </div>
        </fieldset>
        {!complete && !isPending && (
          <div className="flex flex-wrap gap-3">
            {mode === "training" ? (
              results[question.id] ? (
                index + 1 < activeQuestions.length ? <Button onClick={() => focusQuestion(index + 1)} type="button">Siguiente pregunta</Button> : null
              ) : <Button disabled={!answers[question.id] || isPending} onClick={submitTrainingAnswer} type="button">
                {envelopes[question.id] ? "Reintentar respuesta" : "Comprobar respuesta"}
              </Button>
            ) : (
              <>
                {index > 0 && <Button disabled={savingAnswer || Boolean(pendingAnswer)} onClick={() => { focusQuestion(index - 1); setMessage(""); }} type="button">Anterior</Button>}
                {index + 1 < activeQuestions.length && <Button disabled={savingAnswer || Boolean(pendingAnswer)} onClick={next} type="button">Siguiente pregunta</Button>}
                <Button disabled={!allAnswered || savingAnswer || Boolean(pendingAnswer)} onClick={finish} type="button">
                  Entregar práctica y corregir
                </Button>
              </>
            )}
          </div>
        )}
        {(isPending || savingAnswer) && <p role="status">Guardando el bloque…</p>}
        {mode === "training" && results[question.id] && (
          <div aria-live="polite" className="border-t border-rail pt-3">
            <p>{results[question.id]!.isCorrect ? "Respuesta correcta." : `Respuesta incorrecta. Respuesta correcta: ${results[question.id]!.correctAnswer}. ${question.options.find((option) => option.key === results[question.id]!.correctAnswer)?.text ?? ""}`}</p>
            {results[question.id]!.explanation && <p className="text-sm text-gray-600 mt-1">{results[question.id]!.explanation}</p>}
            {index + 1 < activeQuestions.length && <Button onClick={() => focusQuestion(index + 1)} type="button">Siguiente pregunta</Button>}
          </div>
        )}
        {pendingAnswer && !savingAnswer && <Button onClick={() => void saveSelection()} type="button">Reintentar guardado</Button>}
        {practiceComplete && (
          <section aria-label="Corrección del bloque" className="space-y-3" aria-live="polite">
            <h3 className="font-bold text-ink">Corrección del bloque</h3>
            {sessionScore && <p role="status">Resultado: {sessionScore.correct} de {sessionScore.total} respuestas correctas.</p>}
            {activeQuestions.map((item, itemIndex) => {
              const result = results[item.id]!;
              return (
                <div className="border-t border-rail pt-3" key={item.id}>
                  <p>{itemIndex + 1}. {result.omitted ? "Sin respuesta." : `Tu respuesta ${result.selectedAnswer ?? answers[item.id]}: ${result.isCorrect ? "correcta." : "incorrecta."}`}</p>
                  {item.answerGrounding && <p className="text-sm text-gray-600 mt-1">Referencia para revisar: <a className="text-accent underline" href={item.answerGrounding.url} rel="noopener noreferrer" target="_blank">{item.answerGrounding.sourceId} · {item.answerGrounding.locator}</a></p>}
                </div>
              );
            })}
            <p role="status">Has terminado esta práctica original.</p>
          </section>
        )}
        {mode === "training" && complete && <p role="status">Has terminado este entrenamiento.</p>}
        {message && <p aria-live={messageIsError ? "assertive" : "polite"} className={messageIsError ? "course-status course-status--error" : "course-status"} role={messageIsError ? "alert" : "status"}>{message}</p>}
      </div>}
    </section>
  );
}
