import { beforeEach, describe, expect, it, vi } from "vitest";

const { createServerClient, rpc } = vi.hoisted(() => ({
  createServerClient: vi.fn(),
  rpc: vi.fn(),
}));

vi.mock("../lib/supabase/server", () => ({ createServerClient }));

import { PATCH } from "../app/api/practice-sessions/[id]/answers/route";
import { POST as abandon } from "../app/api/practice-sessions/[id]/abandon/route";
import { POST as submit } from "../app/api/practice-sessions/[id]/submit/route";

const validId = "e1100000-0000-4e11-a000-000000000001";
const eventId = "e1100000-0000-4e11-a000-000000000011";

function request(method: string, body?: unknown) {
  return new Request("http://localhost/api/practice-sessions/not-a-uuid", {
    method,
    headers: { "Content-Type": "application/json" },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
}

const route = { params: Promise.resolve({ id: "not-a-uuid" }) };

describe("practice-session mutation route IDs", () => {
  beforeEach(() => {
    rpc.mockReset().mockResolvedValue({ data: { status: "OK" }, error: null });
    createServerClient.mockReset().mockResolvedValue({
      auth: { getUser: vi.fn().mockResolvedValue({ data: { user: { id: "user-1" } } }) },
      rpc,
    });
  });

  it.each([
    ["save answer", () => PATCH(request("PATCH", {
      questionId: "orig-test-question",
      selectedAnswer: "A",
      elapsedMs: 100,
      clientEventId: eventId,
      expectedVersion: 1,
    }), route)],
    ["submit", () => submit(request("POST", { clientEventId: eventId }), route)],
    ["abandon", () => abandon(request("POST", { clientEventId: eventId }), route)],
  ])("rejects malformed session IDs before auth or RPC (%s)", async (_name, call) => {
    const response = await call();

    expect(response.status).toBe(400);
    expect(createServerClient).not.toHaveBeenCalled();
    expect(rpc).not.toHaveBeenCalled();
  });

  it("forwards an answer save with a valid session ID to the owner-scoped RPC", async () => {
    const validRoute = { params: Promise.resolve({ id: validId }) };
    const response = await PATCH(request("PATCH", {
      questionId: "orig-test-question",
      selectedAnswer: "C",
      elapsedMs: 100,
      clientEventId: eventId,
      expectedVersion: 1,
    }), validRoute);

    expect(response.status).toBe(200);
    expect(rpc).toHaveBeenCalledWith("save_practice_answer", {
      p_session_id: validId,
      p_question_id: "orig-test-question",
      p_selected_answer: "C",
      p_elapsed_ms: 100,
      p_client_event_id: eventId,
      p_expected_version: 1,
    });
  });

  it("maps a missing owner-scoped session on submission to 404", async () => {
    rpc.mockResolvedValueOnce({ data: null, error: { code: "P0002" } });
    const response = await submit(request("POST", { clientEventId: eventId }), {
      params: Promise.resolve({ id: validId }),
    });

    expect(response.status).toBe(404);
  });

  it("explains fail-closed answer-key drift and tells the user to abandon and restart", async () => {
    rpc.mockResolvedValueOnce({
      data: null,
      error: {
        code: "23514",
        message: "Answer key history unavailable or changed; submit blocked.",
      },
    });
    const response = await submit(request("POST", { clientEventId: eventId }), {
      params: Promise.resolve({ id: validId }),
    });

    expect(response.status).toBe(409);
    expect(await response.json()).toEqual({
      error: "La clave de respuestas cambió o ya no puede verificarse. La sesión no se ha puntuado; abandónala e inicia otra.",
      retryable: false,
    });
  });
});
