import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { OriginalPracticeSession } from "../components/practice/original-practice-session";
import { listOriginalPracticeQuestions } from "../lib/content/original-practice-repository";
import { toPublicPracticeQuestion } from "../lib/content/original-practice-public-dto";

const questions = listOriginalPracticeQuestions({ domain: "psychometric", status: "reviewed" })
  .map(toPublicPracticeQuestion).filter((question) => question !== null)
  .filter((question, index, all) => all.findIndex((candidate) => candidate.topicId === question.topicId) === index)
  .slice(0, 2);

function sessionApi(attempt: (call: number, body: string) => unknown) {
  let attempts = 0;
  let version = 1;
  const savedAnswers: Record<string, string> = {};
  let submissions = 0;
  return vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input);
    if (url.startsWith("/api/practice-sessions/active")) return { ok: true, status: 200, json: async () => ({ sessions: [] }) };
    if (url === "/api/practice-sessions" && init?.method === "POST") return { ok: true, status: 201, json: async () => ({ sessionId: "session-test", version: 1 }) };
    if (url.endsWith("/answers")) {
      const answer = JSON.parse(String(init?.body)); savedAnswers[answer.questionId] = answer.selectedAnswer;
      return { ok: true, status: 200, json: async () => ({ saved: true, version: ++version }) };
    }
    if (url.endsWith("/submit")) {
      submissions++;
      return { ok: true, status: 200, json: async () => ({ scoreCorrect: 1, scoreTotal: questions.length, results: Object.fromEntries(questions.map((question, index) => [question.id, { isCorrect: index === 0, selectedAnswer: savedAnswers[question.id], omitted: !savedAnswers[question.id] }])) }) };
    }
    if (url === "/api/attempts") return attempt(attempts++, String(init?.body)) as never;
    throw new Error(`Unexpected request ${url}`);
  });
}

afterEach(() => {
  cleanup();
  localStorage.clear();
  sessionStorage.clear();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("OriginalPracticeSession", () => {
  it("creates a server session and saves each selection with the current version", async () => {
    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      if (url.startsWith("/api/practice-sessions/active")) {
        return { ok: true, status: 200, json: async () => ({ sessions: [] }) };
      }
      if (url === "/api/practice-sessions" && init?.method === "POST") {
        return { ok: true, status: 201, json: async () => ({ sessionId: "session-new", status: "CREATED", version: 1, created: true }) };
      }
      if (url === "/api/practice-sessions/session-new/answers" && init?.method === "PATCH") {
        return { ok: true, status: 200, json: async () => ({ saved: true, idempotent: false, version: 2 }) };
      }
      throw new Error(`Unexpected request ${init?.method ?? "GET"} ${url}`);
    });
    vi.stubGlobal("fetch", fetchMock);

    render(<OriginalPracticeSession questions={questions} />);
    fireEvent.click(screen.getByRole("radio", { name: /Práctica/ }));
    await screen.findByRole("button", { name: "Comenzar bloque" });
    fireEvent.click(screen.getByRole("button", { name: "Comenzar bloque" }));
    expect(await screen.findByText(questions[0]!.prompt)).toBeVisible();

    fireEvent.click(screen.getByRole("radio", { name: /^A\./i }));

    await waitFor(() => expect(fetchMock).toHaveBeenCalledWith(
      "/api/practice-sessions/session-new/answers",
      expect.objectContaining({ method: "PATCH" }),
    ));
    const createRequest = fetchMock.mock.calls.find(([url, init]) => String(url) === "/api/practice-sessions" && init?.method === "POST");
    expect(createRequest).toBeDefined();
    expect(JSON.parse(createRequest![1]?.body as string)).toMatchObject({
      domain: "psychometric",
      mode: "practice",
      questionIds: questions.map((item) => item.id),
      clientEventId: expect.stringMatching(/^[0-9a-f-]{36}$/i),
    });
    const answerRequest = fetchMock.mock.calls.find(([url, init]) => String(url) === "/api/practice-sessions/session-new/answers");
    expect(JSON.parse(answerRequest![1]?.body as string)).toMatchObject({
      questionId: questions[0]!.id,
      selectedAnswer: "A",
      expectedVersion: 1,
      clientEventId: expect.stringMatching(/^[0-9a-f-]{36}$/i),
    });
  });

  it("offers an owned active session and restores its saved answers after reload", async () => {
    const activeSession = {
      id: "session-resume",
      domain: "psychometric",
      topic_id: null,
      mode: "practice",
      question_count: 2,
      question_ids: questions.map((item) => item.id),
      status: "IN_PROGRESS",
      version: 2,
    };
    const details = {
      id: "session-resume",
      domain: "psychometric",
      topicId: null,
      mode: "practice",
      questionCount: 2,
      questionIds: questions.map((item) => item.id),
      status: "IN_PROGRESS",
      version: 2,
      answers: { [questions[0]!.id]: "B" },
    };
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes("status=IN_PROGRESS")) {
        return { ok: true, status: 200, json: async () => ({ sessions: [activeSession] }) };
      }
      if (url.includes("status=CREATED")) {
        return { ok: true, status: 200, json: async () => ({ sessions: [] }) };
      }
      if (url === "/api/practice-sessions/session-resume") {
        return { ok: true, status: 200, json: async () => details };
      }
      throw new Error(`Unexpected request ${url}`);
    });
    vi.stubGlobal("fetch", fetchMock);

    render(<OriginalPracticeSession questions={questions} />);

    fireEvent.click(await screen.findByRole("button", { name: "Reanudar bloque" }));

    expect(await screen.findByText(questions[0]!.prompt)).toBeVisible();
    expect(screen.getByRole("radio", { name: /^B\./i })).toBeChecked();
    expect(fetchMock).toHaveBeenCalledWith("/api/practice-sessions/session-resume");
  });

  it("retries a failed selection save with the same event envelope", async () => {
    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      if (url.startsWith("/api/practice-sessions/active")) return { ok: true, status: 200, json: async () => ({ sessions: [] }) };
      if (url === "/api/practice-sessions" && init?.method === "POST") return { ok: true, status: 201, json: async () => ({ sessionId: "session-retry", version: 1 }) };
      if (url.endsWith("/answers")) {
        if (fetchMock.mock.calls.filter(([target]) => String(target).endsWith("/answers")).length === 1) throw new Error("Sin conexión");
        return { ok: true, status: 200, json: async () => ({ saved: true, version: 2 }) };
      }
      throw new Error(`Unexpected request ${url}`);
    });
    vi.stubGlobal("fetch", fetchMock);

    render(<OriginalPracticeSession questions={questions} />);
    fireEvent.click(screen.getByRole("radio", { name: /Práctica/ }));
    const start = await screen.findByRole("button", { name: "Comenzar bloque" });
    await waitFor(() => expect(start).toBeEnabled());
    fireEvent.click(start);
    fireEvent.click(await screen.findByRole("radio", { name: /^A\./i }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Sin conexión");
    fireEvent.click(screen.getByRole("button", { name: "Reintentar guardado" }));
    await waitFor(() => expect(fetchMock.mock.calls.filter(([target]) => String(target).endsWith("/answers"))).toHaveLength(2));
    const saves = fetchMock.mock.calls.filter(([target]) => String(target).endsWith("/answers"));
    expect(saves[1]?.[1]?.body).toBe(saves[0]?.[1]?.body);
  });

  it("retries session submission with the same event ID and accepts only the server score", async () => {
    let submitCalls = 0;
    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      if (url.startsWith("/api/practice-sessions/active")) return { ok: true, status: 200, json: async () => ({ sessions: [] }) };
      if (url === "/api/practice-sessions" && init?.method === "POST") return { ok: true, status: 201, json: async () => ({ sessionId: "session-submit", version: 1 }) };
      if (url.endsWith("/answers")) return { ok: true, status: 200, json: async () => ({ saved: true, version: 2 }) };
      if (url.endsWith("/submit")) {
        if (submitCalls++ === 0) throw new Error("Sin conexión");
        return { ok: true, status: 200, json: async () => ({ scoreCorrect: 1, scoreTotal: 1, results: { [questions[0]!.id]: { isCorrect: true, selectedAnswer: "A", omitted: false } } }) };
      }
      throw new Error(`Unexpected request ${url}`);
    });
    vi.stubGlobal("fetch", fetchMock);

    render(<OriginalPracticeSession questions={questions} />);
    fireEvent.click(screen.getByRole("radio", { name: /Práctica/ }));
    fireEvent.change(screen.getByRole("spinbutton", { name: "Cantidad de preguntas" }), { target: { value: "1" } });
    fireEvent.click(await screen.findByRole("button", { name: "Comenzar bloque" }));
    fireEvent.click(await screen.findByRole("radio", { name: /^A\./i }));
    await waitFor(() => expect(fetchMock.mock.calls.filter(([url]) => String(url).endsWith("/answers"))).toHaveLength(1));
    fireEvent.click(screen.getByRole("button", { name: "Entregar práctica y corregir" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Sin conexión");
    fireEvent.click(screen.getByRole("button", { name: "Entregar práctica y corregir" }));
    expect(await screen.findByText("Resultado: 1 de 1 respuestas correctas.")).toBeVisible();
    const submits = fetchMock.mock.calls.filter(([url]) => String(url).endsWith("/submit"));
    expect(submits).toHaveLength(2);
    expect(submits[1]?.[1]?.body).toBe(submits[0]?.[1]?.body);
    expect(fetchMock.mock.calls.filter(([url]) => String(url) === "/api/attempts")).toHaveLength(0);
  });

  it("uses the server session score for practice and never submits duplicate attempts", async () => {
    const fetchMock = sessionApi(() => { throw new Error("/api/attempts must not be used for a session"); });
    vi.stubGlobal("fetch", fetchMock);

    render(<OriginalPracticeSession questions={questions} />);
    fireEvent.click(screen.getByRole("radio", { name: /Práctica/ }));
    fireEvent.click(await screen.findByRole("button", { name: "Comenzar bloque" }));
    await screen.findByText(questions[0]!.prompt);
    fireEvent.click(screen.getByRole("radio", { name: /^A\./i }));
    await waitFor(() => expect(fetchMock.mock.calls.filter(([url]) => String(url).endsWith("/answers"))).toHaveLength(1));
    fireEvent.click(screen.getByRole("button", { name: "Siguiente pregunta" }));
    fireEvent.click(screen.getByRole("radio", { name: /^B\./i }));
    await waitFor(() => expect(fetchMock.mock.calls.filter(([url]) => String(url).endsWith("/answers"))).toHaveLength(2));

    expect(fetchMock.mock.calls.filter(([url]) => String(url) === "/api/attempts")).toHaveLength(0);
    expect(screen.queryByText(/respuesta correcta/i)).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Anterior" }));
    fireEvent.click(screen.getByRole("radio", { name: /^C\./i }));
    await waitFor(() => expect(fetchMock.mock.calls.filter(([url]) => String(url).endsWith("/answers"))).toHaveLength(3));
    fireEvent.click(screen.getByRole("button", { name: "Siguiente pregunta" }));
    fireEvent.click(screen.getByRole("button", { name: "Anterior" }));
    fireEvent.click(screen.getByRole("radio", { name: /^C\./i }));
    await waitFor(() => expect(fetchMock.mock.calls.filter(([url]) => String(url).endsWith("/answers"))).toHaveLength(3));
    fireEvent.click(screen.getByRole("button", { name: "Siguiente pregunta" }));
    fireEvent.click(screen.getByRole("button", { name: "Entregar práctica y corregir" }));
    expect(await screen.findByText("Resultado: 1 de 2 respuestas correctas.")).toBeVisible();
    expect(screen.getByText(/Tu respuesta C: correcta/)).toBeVisible();
    expect(screen.getByText(/Tu respuesta B: incorrecta/)).toBeVisible();
    expect(fetchMock.mock.calls.filter(([url]) => String(url) === "/api/attempts")).toHaveLength(0);
    expect(fetchMock.mock.calls.filter(([url]) => String(url).endsWith("/submit"))).toHaveLength(1);
  });

  it("preserves immediate training correction and retries the same attempt without creating a session", async () => {
    let attempts = 0;
    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      if (url.startsWith("/api/practice-sessions/active")) return { ok: true, status: 200, json: async () => ({ sessions: [] }) };
      if (url === "/api/attempts") {
        if (attempts++ === 0) throw new Error("Sin conexión");
        return { ok: true, status: 201, json: async () => ({ isCorrect: true, correctAnswer: "A", explanation: "Explicación inmediata." }) };
      }
      throw new Error(`Training must not use practice session API: ${url}`);
    });
    vi.stubGlobal("fetch", fetchMock);

    render(<OriginalPracticeSession questions={questions} />);
    fireEvent.click(await screen.findByRole("button", { name: "Comenzar bloque" }));
    await screen.findByText(questions[0]!.prompt);
    fireEvent.click(screen.getByRole("radio", { name: /^A\./i }));
    fireEvent.click(screen.getByRole("button", { name: "Comprobar respuesta" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Sin conexión");
    fireEvent.click(screen.getByRole("button", { name: "Reintentar respuesta" }));
    expect(await screen.findByText("Respuesta correcta.")).toBeVisible();
    expect(screen.getByText("Explicación inmediata.")).toBeVisible();
    expect(fetchMock.mock.calls.filter(([url]) => String(url) === "/api/attempts")).toHaveLength(2);
    expect(fetchMock.mock.calls.some(([url]) => String(url) === "/api/practice-sessions")).toBe(false);
  });

  it("lets the learner choose a topic and a bounded question count before starting", async () => {
    vi.stubGlobal("fetch", sessionApi(() => ({ ok: true, status: 201, json: async () => ({ isCorrect: true, correctAnswer: "A" }) })));
    render(<OriginalPracticeSession questions={questions} />);
    fireEvent.change(screen.getByRole("combobox", { name: "Tema" }), { target: { value: questions[1]!.topicId } });
    fireEvent.change(screen.getByRole("spinbutton", { name: "Cantidad de preguntas" }), { target: { value: "1" } });
    fireEvent.click(screen.getByRole("radio", { name: /Práctica/ }));
    fireEvent.click(await screen.findByRole("button", { name: "Comenzar bloque" }));

    expect(await screen.findByText(`Pregunta 1 de 1 · ${questions[1]!.topic}`)).toBeVisible();
    expect(screen.getByText(questions[1]!.prompt)).toBeVisible();
  });
});
