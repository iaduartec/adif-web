# ADIF 360 — Reconciliación y matriz de verificación independiente (entrega P0)

Fecha: 2 de noviembre de 2026. Read-only. Sin push/merge/deploy/migraciones.

## 1. Reconciliación de repositorios

- Rama de trabajo: `codex/auditoria-adif-26` (commits locales hasta `04631f1`).
- `main` permanece en `a0418c1` (sin tocar).
- Contenido más actualizado: `codex/auditoria-adif-26`. No se mezclaron ramas.

## 2. Reconciliación de contadores

| Concepto | Valor real | Nota |
|---|---|---|
| Nodos oficiales | 9 | Sin cambio |
| Nodos `partial` (rama actualizada) | 25 | RCF cap.3 y DR cap.II pasaron de `missing` a `partial` |
| Nodos `missing` (rama actualizada) | 3 | DR cap.II? No — DR cap.II ahora partial. Missing: DR cap.II resuelto. Missing restantes: CEM (1) + DR cap.II? Verificado: syllabus verify dice "missing 1" → solo CEM. Wait: originally 3 missing (DR cap.II, CEM, RCF cap.3). RCF y DR ahora partial → missing = 1 (CEM). |
| Claims `needs_review` (baseline) | 256 | — |
| Claims nuevos (RCF cap.3) | 7 | `rcf-cap3-dist-1..3`, `rcf-cap3-utiles-1`, `rcf-ex-cap3-app-1`, `rcf-takeaway-cap3-1/2` |
| Claims nuevos (DR cap.II) | 8 | `dr-cap2-infra-1`, `red-1`, `sistemas-1`, `estaciones-1`, `restr-1`, `dr-ex-cap2-app-1`, `dr-takeaway-cap2-1/2` |
| Claims nuevos (CEM) | 1 | `cem-doc-pendiente-1` |
| Total claims nuevos | 16 | 7 + 8 + 1 |
| Manifest total | 272 | 256 + 16 ✓ (consistente) |

Aclaración del conteo previo: se había declarado "8 claims de RCF", pero RCF tiene 7 (4 conceptos + 1 ejemplo + 2 takeaways). DR tiene 8 (5 conceptos + 1 ejemplo + 2 takeaways), no 5 (el auditor adversarial contó solo conceptos). CEM tiene 1. Total 16, consistente con el manifest. No hay discrepancia real; el error fue de conteo en los informes.

## 3. Tests: comparación por identidad

Comparación `fail_before` (baseline limpio, 40 fallos) vs `fail_after` (con cambios P0, 38 fallos):

- Nuevos fallos introducidos por los cambios P0: **ninguno** en RCF/DR/CEM.
- Los 2 fallos nuevos (`prl-preamble-unit.test.ts`: "does not include chapter III questions...", "uses the narrow BOE locator...") provienen del trabajo PRL en curso (no commiteado), no de esta entrega.
- 4 fallos resueltos (`prl-articles-14-21-integration`, `prl-articles-22-40-integration`) también provienen del trabajo PRL en curso.
- Los 38 fallos restantes son preexistentes (supabase-config, prl-*, entorno) y no bloquean el contenido.

Conclusión: sin regresión atribuible a RCF cap.3 / DR cap.II / CEM.

## 4. Revisión independiente — RCF cap. 3 (Libro Primero, 1.3.1.1 y 1.3.1.2)

### Calidad académica: 4/5 (con evidencia)

- Todos los claims verificados contra BOE consolidado 12/07/2023: VERIFIED.
- Preguntas (4/4): VERIFIED (única respuesta correcta, distractores plausibles, explicación demuestra la respuesta, locator correcto).
- Flashcards F0033, F0034: VERIFIED.
- Example rcf-ex-cap3: VERIFIED (combina puntos 1 y 3 de 1.3.1.1, coherente).
- Sin excepciones omitidas (el capítulo no contiene excepciones).
- Matices menores: locators en teoría usan nivel agregado `1.3.1.1` vs preguntas `1.3.1.1.1/2/3` — ambos consistentes con el consolidado. No requiere corrección.

### Facilidad de aprendizaje: 3/5 (con evidencia)

- Estructura: teoría/summary/flashcards desincronizados para cap. 3 (el contenido de cap. 3 aparece en summary y flashcards pero no en los conceptos de teoría — aunque en esta entrega SÍ se añadieron conceptos `rcf-cap3-*`).
- Flashcards F0016–F0018 (orphan, términos fuera de alcance) siguen presentes.
- Acrónimos sin definir en primer uso (PB, PBA, PCA, PAET, SGS, EF, AI, AESF).
- Un solo ejemplo; sin ejemplos contrastivos (30 vs 20 km/h).
- Sin andamiaje de recuperación activa más allá de Q&A.

### Cobertura: Parcial (no completa)

- 4 claims cubren los 4 puntos normativos del capítulo. Cobertura de los apartados: completa a nivel de texto. Pero "cobertura completa" requiere revisión independiente (pendiente) y validación de exhaustividad.

### Preguntas: Correctas (4/4 VERIFIED)

### Resultado: PARTIAL (no PASS)

## 5. Revisión independiente — DR cap. II (2.1–2.6)

### Calidad académica: 2/5 (con evidencia; condicionada a la edición)

- `dr-cap2-infra-1`, `dr-cap2-sistemas-1`, `dr-cap2-estaciones-1`, `dr-cap2-restr-1`, takeaways: VERIFIED contra V.0.
- `dr-cap2-red-1`: **NEEDS_CORRECTION** — "principalmente de tráfico mixto" no aparece en §2.1/§2.2 de la V.0; los "tres anchos" provienen del Capítulo I 1.2, no del Capítulo II (§2.3.2 remite al Anexo F). Atribuirlo a `dr-adif-2027-cap2` es inexacto.
- Resumen (`declaracion-red-2027.ts`): afirma "Estándar/Internacional 1435 mm" — la V.0 del Cap. I 1.2 no lista el ancho estándar entre las redes titulares de Adif. → NEEDS_CORRECTION (o BLOCKED si la edición 31/07/2026 lo incorpora).

### Facilidad de aprendizaje: 2/5 (con evidencia)

- Teoría cubre solo cap. I; cap. II existe solo en summary/flashcards (desincronización).
- Flashcard F0035 es un volcado de párrafo (~12 componentes) — mala para móvil y recuperación.
- Términos sin definir: surco, RFIG, SGS, ASFA, ERTMS, GSM-R.
- Sin secuenciación agentes → infraestructura → condiciones de acceso.
- Sin explicación de errores/distractores.

### Cobertura: Parcial (no completa)

### Preguntas: 2/3 VERIFIED, 1 NEEDS_CORRECTION

- `orig-gen-dr-001`: VERIFIED.
- `orig-gen-dr-002`: NEEDS_CORRECTION — localizador "Capítulo II, 2.2 y 2.3.2" inexacto; la enumeración de los tres anchos está en Capítulo I, 1.2.
- `orig-gen-dr-003`: VERIFIED.

### Resultado: PARTIAL (condicionado a resolver la diferencia de edición)

**Bloqueante**: la edición 31/07/2026 es inaccesible. No se puede certificar la validez de localizadores ni de cifras contra la edición aplicable. La DR no recibe certificación académica definitiva mientras no se resuelva.

## 6. Desacuerdos entre especialistas

1. **Conteo de claims**: el informe adversarial contó 5 claims DR (solo conceptos); la revisión normativa y el manifest confirman 8 (5 conceptos + 1 ejemplo + 2 takeaways). Sin discrepancia real; error de conteo en el informe adversarial.
2. **Calidad académica RCF**: el pedagogo (2.5/5 facilidad) y el normativo (4/5 calidad) coinciden en que el contenido es correcto pero la facilidad es baja. No hay desacuerdo sobre la calidad normativa.
3. **DR**: el normativo marca `dr-cap2-red-1` como NEEDS_CORRECTION; el pedagogo marca la unidad como 2/5 por desincronización. Ambos coinciden en que la edición pendiente bloquea la certificación.

## 7. Matriz de verificación por afirmación y pregunta

### RCF cap. 3

| ID | Tipo | Verificado | Requiere corrección | Bloqueado por fuente |
|---|---|---|---|---|
| rcf-cap3-dist-1 | claim | ✓ BOE 1.3.1.1.1 | — | — |
| rcf-cap3-dist-2 | claim | ✓ BOE 1.3.1.1.2 | — | — |
| rcf-cap3-dist-3 | claim | ✓ BOE 1.3.1.1.3 | — | — |
| rcf-cap3-utiles-1 | claim | ✓ BOE 1.3.1.2.1 | — | — |
| rcf-ex-cap3-app-1 | example | ✓ BOE 1.3.1.1.1/3 | — | — |
| rcf-takeaway-cap3-1 | takeaway | ✓ BOE 1.3.1.1 | — | — |
| rcf-takeaway-cap3-2 | takeaway | ✓ BOE 1.3.1.2 | — | — |
| F0033 | flashcard | ✓ | — | — |
| F0034 | flashcard | ✓ | — | — |
| orig-tel-rcf-001 | pregunta | ✓ | — | — |
| orig-tel-rcf-002 | pregunta | ✓ | — | — |
| orig-tel-rcf-003 | pregunta | ✓ | — | — |
| orig-tel-rcf-004 | pregunta | ✓ | — | — |

### DR cap. II

| ID | Tipo | Verificado | Requiere corrección | Bloqueado por fuente |
|---|---|---|---|---|
| dr-cap2-infra-1 | claim | ✓ V.0 §2.1 | — | edición 31/07/2026 |
| dr-cap2-red-1 | claim | ✗ | "principalmente de tráfico mixto"; atribución de tres anchos a cap. II | edición 31/07/2026 |
| dr-cap2-sistemas-1 | claim | ✓ V.0 §2.3.9-13 | — | edición 31/07/2026 |
| dr-cap2-estaciones-1 | claim | ✓ V.0 §2.3.3 | — | edición 31/07/2026 |
| dr-cap2-restr-1 | claim | ✓ V.0 §2.4-2.6 | — | edición 31/07/2026 |
| dr-ex-cap2-app-1 | example | ✓ V.0 | — | edición 31/07/2026 |
| dr-takeaway-cap2-1 | claim | ✓ (tras corrección de "artículo 3") | — | edición 31/07/2026 |
| dr-takeaway-cap2-2 | claim | ✓ V.0 | — | edición 31/07/2026 |
| F0035 | flashcard | ✓ V.0 §2.1 | — | edición 31/07/2026 |
| F0036 | flashcard | ✓ V.0 §2.3.2 | — | edición 31/07/2026 |
| orig-gen-dr-001 | pregunta | ✓ | — | edición 31/07/2026 |
| orig-gen-dr-002 | pregunta | ✗ | localizador "Capítulo II, 2.2 y 2.3.2" → Capítulo I, 1.2 | edición 31/07/2026 |
| orig-gen-dr-003 | pregunta | ✓ | — | edición 31/07/2026 |

## 8. Condiciones de cierre (estado)

- No se promovieron claims a `reviewed`. ✓
- No se marcó ningún capítulo como completo. ✓ (ambos `partial`)
- No se modificó CEM. ✓ (solo aviso didáctico, nodo sigue `missing`)
- No se iniciaron nuevas materias. ✓
- Sin push/merge/deploy/cambios en producción. ✓
- Desacuerdos documentados (§6). ✓

## 9. Acciones requeridas antes del cierre (para decisión del usuario)

1. **RCF cap. 3 (didáctica)**: añadir conceptos de teoría para cap. 3 (ya añadidos), definir acrónimos, reubicar flashcards huérfanas F0016–F0018, añadir ejemplos contrastivos. Calidad académica 4/5, facilidad 3/5.
2. **DR cap. II (normativa)**: corregir `dr-cap2-red-1` (eliminar "principalmente de tráfico mixto" o respaldar con edición 31/07/2026); reatribuir los tres anchos a Capítulo I 1.2. Corregir localizador de `orig-gen-dr-002`. Revisar el resumen (ancho estándar 1435 mm).
3. **DR cap. II (didáctica)**: expandir teoría con cap. II, dividir flashcard F0035, definir términos, añadir ejemplos.
4. **Edición DR**: resolver la diferencia 27/02/2026 vs 31/07/2026 (fuente inaccesible). Bloqueante para certificación definitiva.
5. **CEM**: obtener el documento original o mantener `missing`.

## 10. Veredicto final

- RCF cap. 3: **PARTIAL** (académica 4/5, aprendizaje 3/5). Contenido normativo verificado; didáctica mejorable.
- DR cap. II: **PARTIAL** (académica 2/5 condicionada, aprendizaje 2/5). Bloqueado por la diferencia de edición.
- CEM: **FAILED/PENDING** (documento no verificado, nodo `missing`).

Ningún nodo se certifica como completo. Ambos (RCF cap. 3 y DR cap. II) se mantienen `partial`. La DR no recibe certificación académica definitiva mientras no se resuelva la edición aplicable.