import { expect, it } from "vitest";
import { lessonTheories } from "../content/lesson-theory";

it("exposes the remaining BOE-based PRL article units in the lesson", () => {
  const lesson = lessonTheories["prevencion-riesgos-laborales"];
  const ids = ["prl-art22-health-surveillance", "prl-art23-documentation", "prl-art24-coordination", "prl-art25-sensitive-workers", "prl-art26-maternity", "prl-art27-young-workers", "prl-art28-temporary-agency-workers", "prl-art29-worker-duties", "prl-art33-consultation", "prl-art34-participation", "prl-art35-delegates-scale", "prl-art36-delegate-functions", "prl-art37-delegate-guarantees", "prl-art38-committee", "prl-art39-committee-functions", "prl-art40-inspection"];
  for (const id of ids) {
    const concept = lesson.concepts.find((entry) => entry.id === id);
    expect(concept, id).toBeDefined();
    expect(concept?.claims.every((claim) => claim.legalBasis.every((reference) => lesson.sources.some((source) => source.id === reference)))).toBe(true);
  }
});

it("includes change of position in the lactation protection sequence", async () => {
  const { prlArt22to29Concepts } = await import("../content/theories/prl-art22-29");
  const claim = prlArt22to29Concepts.flatMap((c) => c.claims).find((c) => c.id === "prl-art26-lactation");
  expect(claim?.text).toMatch(/cambio de puesto/i);
});

it("covers all protective means and equipment in the worker's duties", async () => {
  const { prlArt22to29Concepts } = await import("../content/theories/prl-art22-29");
  const claim = prlArt22to29Concepts.flatMap((c) => c.claims).find((c) => c.id === "prl-art29-specific-duties");
  expect(claim?.text).toMatch(/medios y equipos de protección/i);
});

it("requires several centres each with a committee for an intercentre committee", async () => {
  const { prlArt33To40Concepts } = await import("../content/theories/prl-art33-40");
  const text = prlArt33To40Concepts.find((c) => c.id === "prl-art38-committee")?.claims.map((c) => c.text).join(" ");
  expect(text).toMatch(/varios centros/i);
  expect(text).toMatch(/cada uno.*Comité/i);
});

it("preserves the alternative justified impossibility of demanding a change of position", async () => {
  const { prlArt22to29Concepts } = await import("../content/theories/prl-art22-29");
  const text = prlArt22to29Concepts.flatMap((c) => c.claims).find((c) => c.id === "prl-art26-lactation")?.text;
  expect(text).toMatch(/no pueda razonablemente exigirse por motivos justificados/i);
});

it("keeps the exact cross-reference governing supplied equipment away from the principal's centre", async () => {
  const { prlArt22to29Concepts, prlArt22to29Sources } = await import("../content/theories/prl-art22-29");
  const claim = prlArt22to29Concepts.flatMap((c) => c.claims).find((c) => c.id === "prl-art24-supplied-equipment-away");
  expect(claim?.text).toMatch(/41\.1/);
  expect(claim?.legalBasis.some((id) => prlArt22to29Sources.some((s) => s.id === id && /41\.1/.test(s.locator)))).toBe(true);
});
