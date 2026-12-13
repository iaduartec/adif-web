import { describe, expect, it } from "vitest";
import { sourceManifest } from "../lib/content/source-manifest";
import type { TheorySection } from "../content/theory-types";
import { prlArt18To21Theory } from "../content/theories/prl-art18-21";

describe("PRL articles 18–21 study unit", () => {
  const theory: TheorySection = prlArt18To21Theory;
  const claims = theory.concepts.flatMap((concept) => concept.claims);

  it("provides a source locator for each covered article paragraph", () => {
    expect(theory.sources.map((source) => source.locator)).toEqual(
      expect.arrayContaining([
        "Artículo 18.1.a–c",
        "Artículo 18.1, regla de comunicación a través de representantes y comunicación directa",
        "Artículo 18.2",
        "Artículo 19.1",
        "Artículo 19.2",
        "Artículo 20, párrafo primero",
        "Artículo 20, párrafo segundo",
        "Artículo 20, párrafo tercero",
        "Artículo 21.1.a–c",
        "Artículo 21.2",
        "Artículo 21.3",
        "Artículo 21.4",
      ]),
    );
  });

  it("matches the registered BOE title, URL, version and legislation identity", () => {
    expect(theory.sources.every((source) => source.sourceId === "Ley 31/1995")).toBe(true);
    expect(theory.sources.every((source) => source.sourceTitle === "Ley 31/1995, de 8 de noviembre, de prevención de riesgos laborales")).toBe(true);
    expect(theory.sources.every((source) => source.sourceUrl === "https://www.boe.es/buscar/act.php?id=BOE-A-1995-24292")).toBe(true);
    expect(theory.sources.every((source) => source.sourceVersion === "consolidated-page-2026-11-02" && source.verifiedAt === "2026-11-02")).toBe(true);
    const registeredSource = sourceManifest.sources.find((entry) => entry.sourceId === "Ley 31/1995");
    expect(registeredSource).toMatchObject({
      sourceType: "primary",
      sourceKind: "legislation",
      title: "Ley 31/1995, de 8 de noviembre, de prevención de riesgos laborales",
      url: "https://www.boe.es/buscar/act.php?id=BOE-A-1995-24292",
    });
  });

  it("teaches the distinctions and conditions in articles 18–21", () => {
    const text = claims.map((claim) => claim.text).join(" ");

    expect(theory.concepts.map((concept) => concept.title)).toEqual([
      "Artículo 18 · Información, consulta y propuestas",
      "Artículo 19 · Formación preventiva",
      "Artículo 20 · Preparación ante emergencias",
      "Artículo 21 · Riesgo grave e inminente",
    ]);
    expect(text).toContain("facilita a través de ellos");
    expect(text).toContain("directamente a cada trabajador");
    expect(text).toContain("cualquiera que sea la modalidad o duración");
    expect(text).toContain("se descuenta de la jornada el tiempo empleado");
    expect(text).toContain("posible presencia de personas ajenas");
    expect(text).toContain("servicios externos");
    expect(text).toContain("No puede exigir que reanuden");
    expect(text).toContain("veinticuatro horas");
    expect(text).toContain("de mala fe o con negligencia grave");
  });

  it("links every normative or interpretative claim to an exact source", () => {
    const sourceIds = new Set(theory.sources.map((source) => source.id));

    expect(claims.length).toBeGreaterThan(0);
    for (const claim of claims) {
      expect(["normative", "interpretative"]).toContain(claim.kind);
      expect(claim.legalBasis.length).toBeGreaterThan(0);
      expect(claim.legalBasis.every((id) => sourceIds.has(id))).toBe(true);
    }
    expect(theory.sources.every((source) => source.sourceUrl === "https://www.boe.es/buscar/act.php?id=BOE-A-1995-24292")).toBe(true);
  });

  it("keeps independent academic review pending", () => {
    expect(claims.every((claim) => claim.review?.status === "needs_review")).toBe(true);
    expect(claims.every((claim) => !claim.review?.reviewedBy)).toBe(true);
  });
});
