import { describe, expect, it } from "vitest";
import { prlArt14to17Concepts, prlArt14to17Sources } from "../content/theories/prl-art14-17";

describe("PRL articles 14–17 study module", () => {
  it("exports uniquely identified legal sources with exact article and paragraph locators", () => {
    expect(prlArt14to17Sources.map((source) => source.locator)).toEqual([
      "Artículo 14.1",
      "Artículo 14.2",
      "Artículo 14.4 y 14.5",
      "Artículo 15.1, letras a–i",
      "Artículo 15.2–3",
      "Artículo 15.4",
      "Artículo 15.5",
      "Artículo 16.1",
      "Artículo 16.2 y apartado 2.a",
      "Artículo 16.2.b",
      "Artículo 16.2 bis y 3",
      "Artículo 17.1",
      "Artículo 17.2",
    ]);
    expect(new Set(prlArt14to17Sources.map((source) => source.id)).size).toBe(13);
    expect(prlArt14to17Sources.every((source) => source.sourceId === "Ley 31/1995")).toBe(true);
    expect(prlArt14to17Sources.every((source) => source.sourceUrl === "https://www.boe.es/buscar/act.php?id=BOE-A-1995-24292")).toBe(true);
    expect(prlArt14to17Sources.every((source) => source.sourceTitle === "Ley 31/1995, de 8 de noviembre, de prevención de riesgos laborales")).toBe(true);
  });

  it("covers the duties and safeguards in articles 14–17 without claiming independent approval", () => {
    const claims = prlArt14to17Concepts.flatMap((concept) => concept.claims);
    const text = claims.map((claim) => claim.text).join(" ").toLowerCase();

    for (const phrase of [
      "seguimiento permanente",
      "no exime",
      "coste",
      "evitar los riesgos",
      "capacidades profesionales",
      "distracciones",
      "relaciones sociales",
      "trabajo personal",
      "plan de prevención",
      "simplificada",
      "investigación",
      "equipos de protección individual",
      "protección colectiva",
    ]) {
      expect(text).toContain(phrase);
    }

    expect(claims.every((claim) => claim.legalBasis.length > 0)).toBe(true);
    const sourceIds = new Set(prlArt14to17Sources.map((source) => source.id));
    expect(claims.every((claim) => claim.legalBasis.every((sourceId) => sourceIds.has(sourceId)))).toBe(true);
    expect(claims.every((claim) => claim.review?.status === "needs_review")).toBe(true);
  });

  it("provides concepts and source arrays that fit the TheorySection contract", () => {
    expect(prlArt14to17Concepts.length).toBeGreaterThanOrEqual(4);
    expect(prlArt14to17Sources).toHaveLength(13);
    for (const concept of prlArt14to17Concepts) {
      expect(concept.id).toMatch(/^prl-art1[4-7]-/);
      expect(concept.claims.length).toBeGreaterThan(0);
    }
  });
});
