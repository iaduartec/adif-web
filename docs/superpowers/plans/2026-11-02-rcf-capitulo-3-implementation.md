# RCF Capítulo 3 — Plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans. Steps use checkbox syntax.

**Goal:** Completar la unidad académica del capítulo 3 del Libro Primero del RCF (RD 664/2015): distribución de documentos y útiles de servicio.

**Architecture:** Reutilizar teoría, fuentes, práctica y revisión existentes; añadir sección trazada al nodo `rcf-capitulo-3`, sin tocar capítulos 1, 2, 4 ni 5.

**Tech Stack:** TypeScript, JSON, Vitest, Next.js.

**Spec:** `docs/superpowers/specs/2026-11-02-rcf-capitulo-3-design.md`

## Global Constraints

- Rama `codex/auditoria-adif-26`; preservar `AGENTS.md` y cambios ajenos.
- ORIGINAL ≠ OFFICIAL; históricos bloqueados; ninguna operación remota, merge, push ni deploy.
- Ningún `reviewed` sustituye revisión independiente.
- Solo capítulo 3; no tocar otros capítulos del RCF.
- Red → green → refactor para cambios funcionales; commits locales por incremento solo tras verificación.

## Review Focus

1. Cada afirmación normativa tiene fuente, versión, artículo/apartado, fecha de comprobación.
2. No se generaliza el capítulo 3 al resto del RCF.
3. Preguntas originales con cuatro opciones, clave defendible, explicación de cada opción.
4. DTO público no filtra claves antes de responder.
5. Históricos permanecen bloqueados.

## Tareas

### Tarea 1: Teoría y fuentes (RCF cap. 3)

**Archivos:** `content/theories/rcf-libro-1.ts`, `content/summaries/rcf-libro-1.ts`, `content/claim-review-manifest.json`; crear `tests/rcf-capitulo-3-content.test.ts`.

- [ ] Añadir tests `rcf_cap3_distribution_obligation`, `rcf_cap3_personal_acknowledgement`, `rcf_cap3_service_tools`: verifican que la teoría incluye los dos apartados con localizadores BOE exactos.
- [ ] Ejecutar `pnpm exec vitest run tests/rcf-capitulo-3-content.test.ts`; confirmar fallo por comportamiento anterior.
- [ ] Añadir sección de teoría para cap. 3 con fuentes primarias (BOE consolidado 12/07/2023), localizadores 1.3.1.1 y 1.3.1.2, resumen recuperable, distinciones y errores frecuentes.
- [ ] Añadir claims con estado `needs_review` en claim-review-manifest.
- [ ] Ejecutar tests focalizados + `pnpm verify:content`; revisar diff y commit local.

### Tarea 2: Preguntas originales (RCF cap. 3)

**Archivos:** `content/original-practice/telecom.json`, `content/flashcards.ts`, `content/theory-concepts.ts`; crear `tests/rcf-capitulo-3-practice.test.ts`.

- [ ] Añadir tests `rcf_cap3_questions_cover_both_articles`, `rcf_cap3_explanations_address_four_options`, `rcf_cap3_questions_have_exact_locator`.
- [ ] Ejecutar tests; confirmar RED.
- [ ] Añadir preguntas originales (4 opciones, clave defendible, explicación de cada opción, fuente/version/localizador/fecha).
- [ ] Vincular flashcards y conceptos por objetivo.
- [ ] Ejecutar tests + `pnpm verify:content`; revisar diff y commit local.

### Tarea 3: Syllabus y evidencia

**Archivos:** `content/syllabus.ts`, `docs/rcf-capitulo-3-evidence-matrix.md`.

- [ ] Actualizar nodo `rcf-capitulo-3` a `partial` (teoría trazada) con `linkedModules: ["rcf-libro-1"]`.
- [ ] Crear matriz de evidencia: afirmación, fuente, versión, localizador, acceso, fecha, decisión.
- [ ] Ejecutar `pnpm verify:content` + tests de syllabus; revisar diff y commit local.

### Tarea 4: Revisión independiente y gates

- [ ] Solicitar revisiones independientes (especialista ferroviario, preparador, pedagogo, auditor adversarial); registrar desacuerdos.
- [ ] Ejecutar `pnpm test`, `pnpm typecheck`, `pnpm build`, `pnpm verify:content`, `git diff --check`.
- [ ] Informar resultados; no certificar completo sin revisión independiente.