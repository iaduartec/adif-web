# DR Capítulo II — Plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans. Steps use checkbox syntax.

**Goal:** Completar la unidad académica del capítulo II de la Declaración sobre la Red 2027: descripción de la infraestructura ferroviaria.

**Architecture:** Reutilizar teoría, fuentes, práctica y revisión existentes; añadir sección trazada al nodo `declaracion-red-capitulo-ii`, sin tocar el capítulo I.

**Tech Stack:** TypeScript, JSON, Vitest, Next.js.

**Spec:** `docs/superpowers/specs/2026-11-02-dr-capitulo-ii-design.md`

## Global Constraints

- Rama `codex/auditoria-adif-26`; preservar `AGENTS.md` y cambios ajenos.
- ORIGINAL ≠ OFFICIAL; históricos bloqueados; ninguna operación remota, merge, push ni deploy.
- No sustituir automáticamente la edición V.0 por la 31/07/2026; registrar la diferencia.
- Ningún `reviewed` sustituye revisión independiente.
- Red → green → refactor para cambios funcionales; commits locales por incremento solo tras verificación.

## Review Focus

1. Cada afirmación normativa tiene fuente, versión, artículo/apartado, fecha de comprobación.
2. La diferencia de versiones (V.0 ED 27/02/2026 vs. 31/07/2026) se registra y no se oculta.
3. Preguntas originales con cuatro opciones, clave defendible, explicación de cada opción.
4. DTO público no filtra claves antes de responder.
5. Históricos permanecen bloqueados.

## Tareas

### Tarea 1: Teoría y fuentes (DR cap. II)

**Archivos:** `content/theories/declaracion-red-2027.ts`, `content/summaries/declaracion-red-2027.ts`, `content/claim-review-manifest.json`; crear `tests/dr-capitulo-ii-content.test.ts`.

- [ ] Añadir tests `dr_cap2_infrastructure_definition`, `dr_cap2_network_composition`, `dr_cap2_energy_and_safety`: verifican que la teoría incluye los apartados 2.1–2.6 con localizadores de la edición disponible.
- [ ] Ejecutar tests; confirmar RED.
- [ ] Añadir sección de teoría para cap. II con fuentes primarias (DR 2027 V.0 ED 27/02/2026), localizadores 2.1–2.6, resumen recuperable, distinciones y errores frecuentes.
- [ ] Añadir claims con estado `needs_review`.
- [ ] Ejecutar tests + `pnpm verify:content`; revisar diff y commit local.

### Tarea 2: Preguntas originales (DR cap. II)

**Archivos:** `content/original-practice/general-knowledge.json`, `content/flashcards.ts`, `content/theory-concepts.ts`; crear `tests/dr-capitulo-ii-practice.test.ts`.

- [ ] Añadir tests `dr_cap2_questions_cover_infrastructure`, `dr_cap2_explanations_address_four_options`, `dr_cap2_questions_have_exact_locator`.
- [ ] Ejecutar tests; confirmar RED.
- [ ] Añadir preguntas originales (4 opciones, clave defendible, explicación de cada opción, fuente/version/localizador/fecha).
- [ ] Vincular flashcards y conceptos por objetivo.
- [ ] Ejecutar tests + `pnpm verify:content`; revisar diff y commit local.

### Tarea 3: Syllabus y evidencia

**Archivos:** `content/syllabus.ts`, `docs/declaracion-red-capitulo-ii-evidence-matrix.md`.

- [ ] Actualizar nodo `declaracion-red-capitulo-ii` a `partial` con `linkedModules: ["declaracion-red-2027"]`.
- [ ] Crear matriz de evidencia: afirmación, fuente, versión, localizador, acceso, fecha, decisión (incluyendo diferencia de versiones).
- [ ] Ejecutar `pnpm verify:content` + tests de syllabus; revisar diff y commit local.

### Tarea 4: Revisión independiente y gates

- [ ] Solicitar revisiones independientes (especialista ferroviario, preparador, pedagogo, auditor adversarial); registrar desacuerdos.
- [ ] Ejecutar `pnpm test`, `pnpm typecheck`, `pnpm build`, `pnpm verify:content`, `git diff --check`.
- [ ] Informar resultados; no certificar completo sin revisión independiente.