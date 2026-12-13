import { beforeEach, describe, expect, it, vi } from "vitest";

const { createServerClient, rpc } = vi.hoisted(() => ({
  createServerClient: vi.fn(),
  rpc: vi.fn(),
}));

vi.mock("../lib/supabase/server", () => ({ createServerClient }));

import { POST } from "../app/api/practice-sessions/route";
import { listOriginalPracticeQuestions } from "../lib/content/original-practice-repository";

const eventId = "018f4c5e-7c2a-7d61-a85e-969efdde4dd5";

function request(input: unknown) {
  return new Request("http://localhost/api/practice-sessions", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
}

describe("POST /api/practice-sessions", () => {
  beforeEach(() => {
    rpc.mockReset().mockResolvedValue({
      data: { sessionId: "session-1", status: "CREATED", created: true },
      error: null,
    });
    createServerClient.mockResolvedValue({
      auth: { getUser: vi.fn().mockResolvedValue({ data: { user: { id: "server-user" } } }) },
      rpc,
    });
  });

  it("creates a session only from reviewed questions in the requested domain and topic", async () => {
    const question = listOriginalPracticeQuestions({ domain: "psychometric", status: "reviewed" })[0]!;
    const response = await POST(request({
      domain: question.domain,
      topicId: question.topicId,
      mode: "practice",
      questionIds: [question.id],
      clientEventId: eventId,
    }));

    expect(response.status).toBe(201);
    expect(rpc).toHaveBeenCalledWith("create_practice_session", {
      p_domain: question.domain,
      p_topic_id: question.topicId,
      p_mode: "practice",
      p_question_ids: [question.id],
      p_client_event_id: eventId,
    });
  });

  it.each([
    { domain: "psychometric", ids: ["orig-does-not-exist"], topicId: null },
    {
      domain: "psychometric",
      ids: [listOriginalPracticeQuestions({ domain: "telecom", status: "reviewed" })[0]!.id],
      topicId: null,
    },
    {
      domain: "psychometric",
      ids: [listOriginalPracticeQuestions({ domain: "general-knowledge", status: "draft" })[0]!.id],
      topicId: null,
    },
    {
      domain: "psychometric",
      ids: [listOriginalPracticeQuestions({ domain: "psychometric", status: "reviewed" })[0]!.id],
      topicId: "different-topic",
    },
  ])("lets the database reject an ineligible new question set (%s)", async ({ domain, ids, topicId }) => {
    rpc.mockResolvedValueOnce({
      data: null,
      error: {
        code: "23514",
        message: "Question IDs are not eligible for this original-practice domain and topic.",
      },
    });
    const response = await POST(request({
      domain,
      topicId,
      mode: "practice",
      questionIds: ids,
      clientEventId: eventId,
    }));

    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({
      error: "El bloque contiene preguntas no disponibles para el dominio o tema.",
      retryable: false,
    });
    expect(rpc).toHaveBeenCalledWith("create_practice_session", expect.objectContaining({
      p_domain: domain,
      p_question_ids: ids,
    }));
  });

  it("reserves the 409 idempotency response for an actual payload conflict", async () => {
    rpc.mockResolvedValueOnce({
      data: null,
      error: {
        code: "23514",
        message: "Idempotency key was already used with a different payload.",
      },
    });
    const question = listOriginalPracticeQuestions({ domain: "psychometric", status: "reviewed" })[0]!;
    const response = await POST(request({
      domain: question.domain,
      topicId: null,
      mode: "practice",
      questionIds: [question.id],
      clientEventId: eventId,
    }));

    expect(response.status).toBe(409);
    expect(await response.json()).toEqual({
      error: "La clave de idempotencia ya se usó con otra solicitud.",
      retryable: false,
    });
  });

  it("treats an unrecognized 23514 as a validation rejection, not an idempotency conflict", async () => {
    rpc.mockResolvedValueOnce({ data: null, error: { code: "23514", message: "Constraint failed." } });
    const question = listOriginalPracticeQuestions({ domain: "psychometric", status: "reviewed" })[0]!;
    const response = await POST(request({
      domain: question.domain,
      topicId: null,
      mode: "practice",
      questionIds: [question.id],
      clientEventId: eventId,
    }));

    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({
      error: "La solicitud no ha superado la validación.",
      retryable: false,
    });
  });

  it("replays a create retry even when the question is no longer in the local reviewed catalog", async () => {
    const retryResult = { sessionId: "session-original", status: "ACTIVE", created: false };
    rpc.mockResolvedValueOnce({ data: retryResult, error: null });

    const response = await POST(request({
      domain: "psychometric",
      topicId: null,
      mode: "practice",
      questionIds: ["orig-question-retired-after-create"],
      clientEventId: eventId,
    }));

    expect(response.status).toBe(201);
    expect(await response.json()).toEqual(retryResult);
    expect(rpc).toHaveBeenCalledWith("create_practice_session", {
      p_domain: "psychometric",
      p_topic_id: null,
      p_mode: "practice",
      p_question_ids: ["orig-question-retired-after-create"],
      p_client_event_id: eventId,
    });
  });

  it("rejects duplicate IDs and oversized question sets before persistence", async () => {
    const question = listOriginalPracticeQuestions({ domain: "psychometric", status: "reviewed" })[0]!;
    const base = { domain: question.domain, topicId: null, mode: "practice", clientEventId: eventId };

    const duplicate = await POST(request({ ...base, questionIds: [question.id, question.id] }));
    const oversized = await POST(request({ ...base, questionIds: Array(101).fill(question.id) }));

    expect(duplicate.status).toBe(400);
    expect(oversized.status).toBe(400);
    expect(rpc).not.toHaveBeenCalled();
  });

  it("does not create a session for an unauthenticated user", async () => {
    createServerClient.mockResolvedValueOnce({
      auth: { getUser: vi.fn().mockResolvedValue({ data: { user: null } }) },
      rpc,
    });
    const question = listOriginalPracticeQuestions({ domain: "psychometric", status: "reviewed" })[0]!;

    const response = await POST(request({
      domain: question.domain,
      topicId: null,
      mode: "practice",
      questionIds: [question.id],
      clientEventId: eventId,
    }));

    expect(response.status).toBe(401);
    expect(rpc).not.toHaveBeenCalled();
  });
});
