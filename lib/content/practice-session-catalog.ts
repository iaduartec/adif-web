import { listOriginalPracticeQuestions } from "./original-practice-repository";

export type PracticeSessionQuestionCatalogRow = {
  question_id: string;
  domain: "general-knowledge" | "english-a2" | "psychometric" | "telecom";
  topic_id: string;
};

export function getPracticeSessionQuestionCatalog(): PracticeSessionQuestionCatalogRow[] {
  return listOriginalPracticeQuestions({ status: "reviewed" })
    .map(({ id, domain, topicId }) => ({ question_id: id, domain, topic_id: topicId }));
}
