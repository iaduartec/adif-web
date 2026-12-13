import { expect, it } from "vitest";
import { lessonTheories } from "../content/lesson-theory";

it("makes the BOE-based article 14–21 study units reachable in the PRL lesson", () => {
  const lesson = lessonTheories["prevencion-riesgos-laborales"];
  const ids = ["prl-art14-proteccion", "prl-art15-principios", "prl-art16-plan-evaluation", "prl-art17-equipment-protection", "prl-art18-information-consultation", "prl-art19-training", "prl-art20-emergency", "prl-art21-serious-imminent-risk"];
  for (const id of ids) {
    const concept = lesson.concepts.find((entry) => entry.id === id);
    expect(concept, id).toBeDefined();
    expect(concept?.claims.every((claim) => claim.legalBasis.every((reference) => lesson.sources.some((source) => source.id === reference)))).toBe(true);
  }
});

it("preserves reduction and control together in article 16.2.b", async () => {
  const { prlArt14to17Concepts } = await import("../content/theories/prl-art14-17");
  const claim = prlArt14to17Concepts.flatMap((c) => c.claims).find((c) => c.id === "prl-art16-activity-planning");
  expect(claim?.text).toMatch(/eliminarlos o reducirlos y controlarlos/i);
});

it("requires the serious and imminent risk condition for collective stoppage", async () => {
  const { prlArt18To21Concepts } = await import("../content/theories/prl-art18-21");
  const claim = prlArt18To21Concepts.flatMap((c) => c.claims).find((c) => c.id === "prl-21-representative-stop-work");
  expect(claim?.text).toMatch(/riesgo grave e inminente/i);
  expect(claim?.text).toMatch(/mayoría de sus miembros/i);
});

it("provides retrieval prompts for the article 14–21 unit", async () => {
  const { prevencionRiesgosLaboralesSummary } = await import("../content/summaries/prevencion-riesgos-laborales");
  const unit = prevencionRiesgosLaboralesSummary.sections.find((section) => section.title.includes("14–21"));
  expect(unit?.points.join(" ")).toMatch(/sin mirar/i);
  expect(unit?.points.join(" ")).toMatch(/18.*21/);
});

it("qualifies the existing representative stoppage summary with its risk condition", () => {
  const concept = lessonTheories["prevencion-riesgos-laborales"].concepts.find((item) => item.id === "prl-concept-8");
  const claim = concept?.claims.find((item) => item.id === "prl-c8-2");
  expect(claim?.text).toMatch(/riesgo grave e inminente/i);
});

it("provides source-linked original practice on costs, protection equipment, information and stoppage", async () => {
  const { listOriginalPracticeQuestions } = await import("../lib/content/original-practice-repository");
  const items = listOriginalPracticeQuestions({ domain: "general-knowledge", topicId: "prl-capitulo-iii", status: "reviewed" });
  const expected = ["orig-gen-prl-14-21-001", "orig-gen-prl-14-21-002", "orig-gen-prl-14-21-003", "orig-gen-prl-14-21-004"];
  for (const id of expected) {
    const question = items.find((item) => item.id === id);
    expect(question, id).toBeDefined();
    expect(question?.origin).toBe("original");
    for (const key of ["A", "B", "C", "D"]) expect(question?.explanation).toMatch(new RegExp(`${key}\\)`));
  }
});

it("challenges common threshold and information timing confusions", async () => {
  const { getOriginalPracticeQuestion } = await import("../lib/content/original-practice-repository");
  const epi = getOriginalPracticeQuestion("orig-gen-prl-14-21-002");
  const info = getOriginalPracticeQuestion("orig-gen-prl-14-21-003");
  expect(epi?.options.find((option) => option.key === "C")?.text).toMatch(/suficientemente/i);
  expect(info?.options.find((option) => option.key === "D")?.text).toMatch(/daño/i);
});
