import { describe, expect, it } from "vitest";
import { sourceManifest } from "../lib/content/source-manifest";
import type { TheorySection } from "../content/theory-types";
import { prlArt33To40Theory } from "../content/theories/prl-art33-40";

describe("PRL articles 33–40 study unit", () => {
  const theory: TheorySection = prlArt33To40Theory;
  const claims = theory.concepts.flatMap((concept) => concept.claims);
  const text = claims.map((claim) => claim.text).join(" ");

  it("cites the actual article paragraphs and letters used by the claims", () => {
    expect(theory.sources.map((source) => source.locator)).toEqual(
      expect.arrayContaining([
        "Artículo 33.1.a–f",
        "Artículo 33.2",
        "Artículo 34.1",
        "Artículo 34.2",
        "Artículo 34.3, párrafo primero",
        "Artículo 34.3.a–b",
        "Artículo 34.3.c–d",
        "Artículo 35.1",
        "Artículo 35.2",
        "Artículo 35.3.a–b",
        "Artículo 35.4",
        "Artículo 36.1.a–d y párrafo final",
        "Artículo 36.2.a–g",
        "Artículo 36.3",
        "Artículo 36.4",
        "Artículo 37.1",
        "Artículo 37.2",
        "Artículo 37.3",
        "Artículo 37.4",
        "Artículo 38.1",
        "Artículo 38.2",
        "Artículo 38.3",
        "Artículo 39.1.a–b",
        "Artículo 39.2.a–d",
        "Artículo 39.3",
        "Artículo 40.1",
        "Artículo 40.2",
        "Artículo 40.3",
        "Artículo 40.4",
      ]),
    );
  });

  it("teaches thresholds, representation rules, scales, and exceptions", () => {
    expect(theory.concepts.map((concept) => concept.title)).toEqual([
      "Artículo 33 · Consulta previa",
      "Artículo 34 · Participación y representación",
      "Artículo 35 · Delegados de Prevención y escala",
      "Artículo 36 · Competencias y facultades de los delegados",
      "Artículo 37 · Garantías, formación y sigilo",
      "Artículo 38 · Comité de Seguridad y Salud",
      "Artículo 39 · Competencias y facultades del Comité",
      "Artículo 40 · Colaboración con la Inspección de Trabajo",
    ]);
    for (const fragment of [
      "seis o más trabajadores",
      "Hasta 30 trabajadores",
      "Entre 31 y 49 trabajadores",
      "de 50 a 100",
      "de 4.001 en adelante",
      "cada 200 días trabajados o fracción",
      "si reserva esa facultad",
      "quince días",
      "cuentan siempre como trabajo efectivo",
      "con voz pero sin voto",
      "50 o más trabajadores",
      "trimestralmente",
      "salvo que considere que dichas comunicaciones puedan perjudicar",
    ]) {
      expect(text).toContain(fragment);
    }
  });

  it("links each claim to BOE sources registered as primary legislation", () => {
    const sourceIds = new Set(theory.sources.map((source) => source.id));

    expect(claims.length).toBeGreaterThan(0);
    for (const claim of claims) {
      expect(claim.legalBasis.length).toBeGreaterThan(0);
      expect(claim.legalBasis.every((id) => sourceIds.has(id))).toBe(true);
    }
    expect(theory.sources.every((source) => source.sourceId === "Ley 31/1995")).toBe(true);
    expect(theory.sources.every((source) => source.sourceTitle === "Ley 31/1995, de 8 de noviembre, de prevención de riesgos laborales")).toBe(true);
    expect(theory.sources.every((source) => source.sourceUrl === "https://www.boe.es/buscar/act.php?id=BOE-A-1995-24292")).toBe(true);
    const registeredSource = sourceManifest.sources.find((entry) => entry.sourceId === "Ley 31/1995");
    expect(registeredSource).toMatchObject({
      sourceType: "primary",
      sourceKind: "legislation",
      title: "Ley 31/1995, de 8 de noviembre, de prevención de riesgos laborales",
      url: "https://www.boe.es/buscar/act.php?id=BOE-A-1995-24292",
    });
  });

  it("keeps every new claim pending independent review", () => {
    expect(claims.every((claim) => claim.review?.status === "needs_review")).toBe(true);
    expect(claims.every((claim) => !claim.review?.reviewedBy)).toBe(true);
  });
});
