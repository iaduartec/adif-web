#!/usr/bin/env node

import { randomUUID } from "node:crypto";
import { spawnSync } from "node:child_process";

const expectedApiUrl = "http://127.0.0.1:56431";
const cliWorkdir = "/tmp/adif-persistencia-codex";
const cliEntry = process.env.SUPABASE_CLI_JS
  ?? "/home/kiri_/.npm/_npx/aa8e5c70f9d8d161/node_modules/supabase/dist/supabase.js";

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function localCredentials() {
  const result = spawnSync(process.execPath, [cliEntry, "status", "--workdir", cliWorkdir, "-o", "json"], {
    encoding: "utf8",
    maxBuffer: 1024 * 1024,
    windowsHide: true,
  });
  if (result.error || result.status !== 0) {
    throw new Error("Supabase CLI status failed for the isolated local project.");
  }
  let status;
  try {
    status = JSON.parse(result.stdout);
  } catch {
    throw new Error("Supabase CLI did not return parseable local status JSON.");
  }
  const apiUrl = String(status.API_URL ?? "").replace(/\/$/, "");
  assert(apiUrl === expectedApiUrl, "CLI API_URL does not match the requested isolated endpoint.");
  assert(typeof status.ANON_KEY === "string" && status.ANON_KEY.length > 0, "CLI status did not provide an anon key.");
  assert(typeof status.SERVICE_ROLE_KEY === "string" && status.SERVICE_ROLE_KEY.length > 0, "CLI status did not provide a service role key.");
  return { apiUrl, anonKey: status.ANON_KEY, serviceRoleKey: status.SERVICE_ROLE_KEY };
}

async function request(apiUrl, path, { key, token = key, method = "GET", body, expected = "success" }) {
  const response = await fetch(`${apiUrl}${path}`, {
    method,
    headers: {
      apikey: key,
      Authorization: `Bearer ${token}`,
      ...(body === undefined ? {} : { "Content-Type": "application/json" }),
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    signal: AbortSignal.timeout(15000),
  });
  const raw = await response.text();
  let data = null;
  if (raw) {
    try {
      data = JSON.parse(raw);
    } catch {
      throw new Error(`${method} ${path} returned non-JSON HTTP ${response.status}.`);
    }
  }
  if (expected === "success" && !response.ok) {
    const code = typeof data?.code === "string" ? ` (${data.code})` : "";
    throw new Error(`${method} ${path} returned HTTP ${response.status}${code}.`);
  }
  if (expected === "failure" && response.ok) {
    throw new Error(`${method} ${path} unexpectedly succeeded.`);
  }
  return { status: response.status, data };
}

function assertNoAnswerKeys(value, location = "response") {
  if (Array.isArray(value)) {
    value.forEach((item, index) => assertNoAnswerKeys(item, `${location}[${index}]`));
    return;
  }
  if (value && typeof value === "object") {
    for (const [key, child] of Object.entries(value)) {
      const normalized = key.toLowerCase().replace(/[^a-z]/g, "");
      assert(!/(correctanswer|answerkey|solution)/.test(normalized), `${location} contains a private answer-key field.`);
      assertNoAnswerKeys(child, `${location}.${key}`);
    }
  }
}

function withoutIdempotent(value) {
  const { idempotent: _idempotent, ...stable } = value;
  return stable;
}

async function createTestUser(apiUrl, keys, runTag, label, createdUsers) {
  const email = `practice-session-${runTag}-${label}@example.invalid`;
  const password = `T-${randomUUID()}-a9!`;
  const created = await request(apiUrl, "/auth/v1/admin/users", {
    key: keys.serviceRoleKey,
    method: "POST",
    body: { email, password, email_confirm: true },
  });
  const userId = created.data?.id;
  assert(typeof userId === "string", "Auth Admin API did not return a test user ID.");
  createdUsers.push(userId);

  const signedIn = await request(apiUrl, "/auth/v1/token?grant_type=password", {
    key: keys.anonKey,
    method: "POST",
    body: { email, password },
  });
  const accessToken = signedIn.data?.access_token;
  assert(typeof accessToken === "string" && accessToken.length > 0, "Local auth password grant returned no access token.");
  const verified = await request(apiUrl, "/auth/v1/user", { key: keys.anonKey, token: accessToken });
  assert(verified.data?.id === userId, "Authenticated user identity did not match the created test user.");
  return { id: userId, accessToken };
}

async function deleteTestUser(apiUrl, keys, userId) {
  await request(apiUrl, `/auth/v1/admin/users/${encodeURIComponent(userId)}`, {
    key: keys.serviceRoleKey,
    method: "DELETE",
  });
}

function envCredentials() {
  const apiUrl = process.env.SUPABASE_API_URL;
  const anonKey = process.env.SUPABASE_ANON_KEY;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (apiUrl && anonKey && serviceRoleKey) {
    return { apiUrl: apiUrl.replace(/\/$/, ""), anonKey, serviceRoleKey };
  }
  return null;
}

async function main() {
  const keys = envCredentials() ?? localCredentials();
  const runTag = randomUUID();
  const createdUsers = [];
  let primaryError;

  try {
    const userA = await createTestUser(keys.apiUrl, keys, runTag, "a", createdUsers);
    const userB = await createTestUser(keys.apiUrl, keys, runTag, "b", createdUsers);

    const questionA = "orig-gen-igualdad-001";
    const questionB = "orig-gen-igualdad-002";
    const domain = "general-knowledge";
    const topicId = "igualdad-ley-completa";
    const rpc = (token, name, body, expected = "success") => request(keys.apiUrl, `/rest/v1/rpc/${name}`, {
      key: keys.anonKey,
      token,
      method: "POST",
      body,
      expected,
    });
    const clientEventId = () => randomUUID();

    const sharedCreateEvent = clientEventId();
    const createA = await rpc(userA.accessToken, "create_practice_session", {
      p_domain: domain,
      p_topic_id: topicId,
      p_mode: "practice",
      p_question_ids: [questionA, questionB],
      p_client_event_id: sharedCreateEvent,
    });
    const sessionA = createA.data?.sessionId;
    assert(typeof sessionA === "string", "Create RPC returned no session ID.");
    assert(createA.data?.created === true, "Create RPC did not report a new session.");
    assertNoAnswerKeys(createA.data, "create response");

    const saveEvent = clientEventId();
    const firstSave = await rpc(userA.accessToken, "save_practice_answer", {
      p_session_id: sessionA,
      p_question_id: questionA,
      p_selected_answer: "A",
      p_elapsed_ms: 800,
      p_client_event_id: saveEvent,
      p_expected_version: 1,
    });
    assert(firstSave.data?.idempotent === false && firstSave.data?.version === 2, "First answer save did not advance version to 2.");
    assertNoAnswerKeys(firstSave.data, "save response");

    const saveRetry = await rpc(userA.accessToken, "save_practice_answer", {
      p_session_id: sessionA,
      p_question_id: questionA,
      p_selected_answer: "A",
      p_elapsed_ms: 800,
      p_client_event_id: saveEvent,
      p_expected_version: 1,
    });
    assert(saveRetry.data?.idempotent === true, "Exact answer retry was not idempotent.");

    const secondSave = await rpc(userA.accessToken, "save_practice_answer", {
      p_session_id: sessionA,
      p_question_id: questionB,
      p_selected_answer: "A",
      p_elapsed_ms: 600,
      p_client_event_id: clientEventId(),
      p_expected_version: 2,
    });
    assert(secondSave.data?.version === 3, "Second answer save did not advance version to 3.");

    const ownSession = await rpc(userA.accessToken, "get_practice_session", { p_session_id: sessionA });
    assert(ownSession.data?.id === sessionA && ownSession.data?.status === "IN_PROGRESS", "Owner could not read the in-progress session.");
    assert(ownSession.data?.answers?.[questionA] === "A", "Owner read did not include the saved answer.");
    assertNoAnswerKeys(ownSession.data, "get response");

    const createB = await rpc(userB.accessToken, "create_practice_session", {
      p_domain: domain,
      p_topic_id: topicId,
      p_mode: "practice",
      p_question_ids: [questionA],
      p_client_event_id: sharedCreateEvent,
    });
    const sessionB = createB.data?.sessionId;
    assert(typeof sessionB === "string" && sessionB !== sessionA, "Same client event ID across users did not create separate sessions.");
    assert(createB.data?.created === true, "User B's client event ID was incorrectly treated as User A's retry.");

    const crossGet = await rpc(userB.accessToken, "get_practice_session", { p_session_id: sessionA }, "failure");
    assert(crossGet.data?.code === "P0002", "Cross-user get did not fail as not found.");
    const crossSave = await rpc(userB.accessToken, "save_practice_answer", {
      p_session_id: sessionA,
      p_question_id: questionA,
      p_selected_answer: "B",
      p_elapsed_ms: 10,
      p_client_event_id: clientEventId(),
      p_expected_version: 3,
    }, "failure");
    assert(crossSave.data?.code === "P0002", "Cross-user save did not fail as not found.");

    const sessionsRls = await request(keys.apiUrl,
      `/rest/v1/practice_sessions?id=eq.${encodeURIComponent(sessionA)}&select=id`,
      { key: keys.anonKey, token: userB.accessToken });
    assert(Array.isArray(sessionsRls.data) && sessionsRls.data.length === 0, "RLS exposed User A's session to User B.");
    const answersRls = await request(keys.apiUrl,
      `/rest/v1/practice_session_answers?session_id=eq.${encodeURIComponent(sessionA)}&select=id`,
      { key: keys.anonKey, token: userB.accessToken });
    assert(Array.isArray(answersRls.data) && answersRls.data.length === 0, "RLS exposed User A's answers to User B.");

    const submitEvent = clientEventId();
    const submitted = await rpc(userA.accessToken, "submit_practice_session", {
      p_session_id: sessionA,
      p_client_event_id: submitEvent,
    });
    assert(submitted.data?.status === "COMPLETED", "Submit did not complete the session.");
    assert(submitted.data?.scoreCorrect === 1 && submitted.data?.scoreTotal === 2, "Server-side score was not 1/2 for the original questions.");
    assert(submitted.data?.results?.[questionA]?.isCorrect === true, "Correct original answer was graded incorrectly.");
    assert(submitted.data?.results?.[questionB]?.isCorrect === false, "Incorrect original answer was graded incorrectly.");
    assertNoAnswerKeys(submitted.data, "submit response");

    const submitRetry = await rpc(userA.accessToken, "submit_practice_session", {
      p_session_id: sessionA,
      p_client_event_id: submitEvent,
    });
    assert(submitRetry.data?.idempotent === true, "Same-event submit retry was not marked idempotent.");
    assert(JSON.stringify(withoutIdempotent(submitRetry.data)) === JSON.stringify(withoutIdempotent(submitted.data)), "Same-event submit retry changed the stored result.");
    assertNoAnswerKeys(submitRetry.data, "submit retry response");

    const finalGet = await rpc(userA.accessToken, "get_practice_session", { p_session_id: sessionA });
    assert(finalGet.data?.status === "COMPLETED" && finalGet.data?.version === 4, "Final get did not return the completed version 4 session.");
    assertNoAnswerKeys(finalGet.data, "final get response");

    console.log("PASS auth identities: 2");
    console.log("PASS create (same event key scoped per user), save, exact retry, get, and submit over local HTTP");
    console.log("PASS owner isolation: RPC and REST queries reject/censor cross-user data");
    console.log("PASS original-question score: 1/2; no answer-key fields returned");
  } catch (error) {
    primaryError = error instanceof Error ? error : new Error("HTTP integration failed.");
  } finally {
    const cleanupResults = await Promise.allSettled(createdUsers.map((id) => deleteTestUser(keys.apiUrl, keys, id)));
    if (cleanupResults.some((result) => result.status === "rejected")) {
      console.error("CLEANUP_WARNING: one or more test users could not be deleted by the local Auth Admin API.");
      if (!primaryError) primaryError = new Error("Local test-user cleanup failed.");
    } else if (createdUsers.length > 0) {
      console.log(`CLEANUP: deleted ${createdUsers.length} test users and their owned sessions.`);
    }
  }

  if (primaryError) throw primaryError;
}

await main();
