import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

import { getPracticeSessionQuestionCatalog } from "../lib/content/practice-session-catalog";

const catalogArtifactPath = resolve(process.cwd(), "supabase/catalog/practice_session_questions.sql");
const generatedStart = "-- BEGIN GENERATED PRACTICE SESSION QUESTION CATALOG";
const generatedEnd = "-- END GENERATED PRACTICE SESSION QUESTION CATALOG";

describe("practice-session question catalog artifact", () => {
  it("matches the reviewed Git bank and is reproducible without editing historical migrations", () => {
    const artifact = readFileSync(catalogArtifactPath, "utf8");
    const regenerated = execFileSync(
      "pnpm",
      ["exec", "tsx", "scripts/export-practice-session-catalog.ts"],
      { cwd: process.cwd(), encoding: "utf8" },
    );
    const start = artifact.indexOf(generatedStart);
    const end = artifact.indexOf(generatedEnd);

    expect(start).toBeGreaterThanOrEqual(0);
    expect(end).toBeGreaterThan(start);
    expect(artifact).toBe(regenerated);
    const block = artifact.slice(start, end + generatedEnd.length);
    const seedMatch = block.match(/jsonb_to_recordset\('((?:''|[^'])*)'::jsonb\)/);

    expect(seedMatch).not.toBeNull();
    expect(JSON.parse(seedMatch![1]!.replaceAll("''", "'"))).toEqual(getPracticeSessionQuestionCatalog());
    expect(block).not.toMatch(/"(?:answer|correct_answer|explanation|key)"\s*:/i);
  });
});
