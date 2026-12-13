import { describe, expect, it } from "vitest";
import { prlArt22to29Concepts, prlArt22to29Sources } from "../content/theories/prl-art22-29";

describe("PRL articles 22–29 study module", () => {
  it("uses the exact BOE source title and article/paragraph locators", () => {
    expect(prlArt22to29Sources.map((source) => source.locator)).toEqual([
      "Artículo 41.1, último párrafo",
      "Artículo 22.1",
      "Artículo 22.2",
      "Artículo 22.3–4",
      "Artículo 22.5–6",
      "Artículo 23.1, letras a–c",
      "Artículo 23.1, letras d–e",
      "Artículo 23.2–4",
      "Artículo 24.1",
      "Artículo 24.2",
      "Artículo 24.3",
      "Artículo 24.4",
      "Artículo 24.5–6",
      "Artículo 25.1",
      "Artículo 25.2",
      "Artículo 26.1",
      "Artículo 26.2",
      "Artículo 26.3",
      "Artículo 26.4",
      "Artículo 26.5",
      "Artículo 27.1",
      "Artículo 27.2",
      "Artículo 28.1",
      "Artículo 28.2",
      "Artículo 28.3",
      "Artículo 28.4",
      "Artículo 28.5",
      "Artículo 29.1",
      "Artículo 29.2, ordinales 1.º–6.º",
      "Artículo 29.3",
    ]);
    expect(new Set(prlArt22to29Sources.map((source) => source.id)).size).toBe(29);
    expect(prlArt22to29Sources.every((source) => source.sourceId === "Ley 31/1995")).toBe(true);
    expect(prlArt22to29Sources.every((source) => source.sourceTitle === "Ley 31/1995, de 8 de noviembre, de prevención de riesgos laborales")).toBe(true);
    expect(prlArt22to29Sources.every((source) => source.sourceUrl === "https://www.boe.es/buscar/act.php?id=BOE-A-1995-24292")).toBe(true);
  });

  it("preserves the conditions, exceptions, and divided duties in articles 22–28", () => {
    const claims = prlArt22to29Concepts.flatMap((concept) => concept.claims);
    const text = claims.map((claim) => claim.text).join(" ").toLowerCase();

    for (const phrase of [
      "consentimiento",
      "previo informe",
      "imprescindible",
      "disposición legal",
      "menores molestias",
      "consentimiento expreso",
      "conclusiones",
      "tras finalizar la relación laboral",
      "personal sanitario",
      "superior a un día de trabajo",
      "propia actividad",
      "empresa principal",
      "autónomos",
      "estado biológico conocido",
      "función de procreación",
      "trabajo nocturno",
      "servicios médicos",
      "menores de nueve meses",
      "padres o tutores",
      "mismo nivel de protección",
      "empresa usuaria",
      "empresa de trabajo temporal",
    ]) {
      expect(text).toContain(phrase);
    }

    expect(claims.every((claim) => claim.legalBasis.length > 0)).toBe(true);
    const sourceIds = new Set(prlArt22to29Sources.map((source) => source.id));
    expect(claims.every((claim) => claim.legalBasis.every((sourceId) => sourceIds.has(sourceId)))).toBe(true);
    expect(claims.every((claim) => claim.review?.status === "needs_review")).toBe(true);
  });

  it("covers all six employee duties and the applicable consequences without turning limits into a ban", () => {
    const text = prlArt22to29Concepts.flatMap((concept) => concept.claims).map((claim) => claim.text).join(" ").toLowerCase();
    const minorLimit = prlArt22to29Concepts.find((concept) => concept.id === "prl-art27-young-workers")?.claims.find((claim) => claim.id === "prl-art27-government-limitations");

    for (const phrase of [
      "posibilidades",
      "formación e instrucciones",
      "herramientas",
      "equipos de protección",
      "dispositivos de seguridad",
      "informar inmediatamente",
      "autoridad competente",
      "cooperar con el empresario",
      "régimen disciplinario",
      "gobierno establecer limitaciones",
    ]) {
      expect(text).toContain(phrase);
    }
    expect(minorLimit?.kind).toBe("interpretative");
    expect(prlArt22to29Concepts.length).toBeGreaterThanOrEqual(8);
    for (const concept of prlArt22to29Concepts) {
      expect(concept.id).toMatch(/^prl-art2[2-9]-/);
      expect(concept.claims.length).toBeGreaterThan(0);
    }
  });
});
