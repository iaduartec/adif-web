// Regenerate the checked-in artifact with:
// pnpm exec tsx scripts/export-practice-session-catalog.ts > supabase/catalog/practice_session_questions.sql
import { getPracticeSessionQuestionCatalog } from "../lib/content/practice-session-catalog";

const catalogJson = JSON.stringify(getPracticeSessionQuestionCatalog()).replaceAll("'", "''");

process.stdout.write(`-- BEGIN GENERATED PRACTICE SESSION QUESTION CATALOG
INSERT INTO private.practice_session_questions (question_id, domain, topic_id)
SELECT seed.question_id, seed.domain, seed.topic_id
FROM jsonb_to_recordset('${catalogJson}'::jsonb)
  AS seed(question_id TEXT, domain TEXT, topic_id TEXT);
-- END GENERATED PRACTICE SESSION QUESTION CATALOG
`);
