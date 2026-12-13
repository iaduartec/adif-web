import { describe, expect, it, vi } from "vitest";

const { createServerClient, eq } = vi.hoisted(() => ({
  createServerClient: vi.fn(),
  eq: vi.fn(),
}));

vi.mock("../lib/supabase/server", () => ({ createServerClient }));

import { GET } from "../app/api/practice-sessions/active/route";

function request(search = "") {
  return new Request(`http://localhost/api/practice-sessions/active${search}`);
}

describe("GET /api/practice-sessions/active", () => {
  it("applies a validated domain filter in the database query before the result limit", async () => {
    eq.mockReset();
    const query = {
      select: vi.fn().mockReturnThis(),
      eq: eq.mockImplementation(function(this: unknown) { return this; }),
      order: vi.fn().mockReturnThis(),
      limit: vi.fn().mockResolvedValue({ data: [], error: null }),
    };
    createServerClient.mockResolvedValueOnce({
      auth: { getUser: vi.fn().mockResolvedValue({ data: { user: { id: "user-1" } } }) },
      from: vi.fn().mockReturnValue(query),
    });

    const response = await GET(request("?domain=psychometric"));

    expect(response.status).toBe(200);
    expect(eq).toHaveBeenCalledWith("domain", "psychometric");
    expect(eq.mock.invocationCallOrder.at(-1)).toBeLessThan(query.limit.mock.invocationCallOrder[0]);
  });

  it("rejects unknown domain and status filters before querying the database", async () => {
    const from = vi.fn();
    createServerClient.mockResolvedValue({
      auth: { getUser: vi.fn().mockResolvedValue({ data: { user: { id: "user-1" } } }) },
      from,
    });

    const badDomain = await GET(request("?domain=official"));
    const badStatus = await GET(request("?status=UNKNOWN"));

    expect(badDomain.status).toBe(400);
    expect(badStatus.status).toBe(400);
    expect(from).not.toHaveBeenCalled();
  });
});
