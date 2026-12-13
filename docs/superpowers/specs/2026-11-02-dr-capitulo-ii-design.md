# Especificación académica — Declaración sobre la Red 2027, Capítulo II

Estado: borrador para aprobación. Base: rama `codex/auditoria-adif-26`, HEAD `190f2b7`, 2 de noviembre de 2026.

## Resultado y límites

Una unidad académica trazable sobre el capítulo II de la Declaración sobre la Red 2027: descripción de la infraestructura ferroviaria (red de alta velocidad, red convencional, red de ancho métrico, sistemas de seguridad, electrificación, estaciones, terminales, etc.). Incremento pequeño y verificable.

No se modifica ICT, CEM ni RCF. No se activan históricos, simulacros oficiales, cambios remotos, merge, push ni deploy. Se conserva ORIGINAL ≠ OFFICIAL.

## Fuente primaria y versión

- Declaración sobre la Red de Adif, Edición 2027.
- Ficha ADIF: edición vigente 31/07/2026 (inaccesible en esta consulta: ADIF devuelve 403).
- Full-text local disponible: edición V.0 (ED 27/02/2026) en `content/full-texts/declaracion-red-2027.json`.
- **Decisión de versión**: NO se sustituye automáticamente la versión enlazada por ADIF por una más reciente. Se usa la edición disponible (V.0 ED 27/02/2026) como evidencia de trabajo y se registra la diferencia de versiones. El contenido no se certifica contra la edición 31/07/2026 hasta verificarla.
- Localizadores exactos (edición V.0): Capítulo 2, apartados 2.1 (Introducción), 2.2 (Ámbito de la red gestionada por Adif), 2.3 (Descripción de la red: 2.3.1 tipología de vías, 2.3.2 ancho de vías, 2.3.3 estaciones de viajeros y terminales, 2.3.4 gálibo, 2.3.5 límite de carga, 2.3.6 rampas, 2.3.7 velocidades máximas, 2.3.8 longitud máxima de los trenes, 2.3.9 suministro de energía eléctrica, 2.3.10 sistemas de seguridad y señalización, 2.3.11 sistemas de control y gestión del tráfico, 2.3.12 sistemas de comunicación, 2.3.13 sistemas de control y protección del tren, 2.3.14 autopistas ferroviarias, 2.3.15 protección y seguridad), 2.4 (restricciones de tráfico), 2.5 (disponibilidad de la infraestructura), 2.6 (desarrollo de la infraestructura).
- Ley 38/2015, art. 4 (RFIG) y art. 32 (DR) como marco legal.

## Objetivos verificables

1. Comprender qué es la infraestructura ferroviaria según el art. 3 de la Ley del Sector Ferroviario y su anexo IV.
2. Conocer la composición de la red gestionada por Adif (tres anchos de vía, líneas mixtas).
3. Identificar tipología de vías, ancho, estaciones, gálibo, límite de carga, rampas, velocidades máximas, longitud máxima de trenes.
4. Conocer el suministro de energía eléctrica, sistemas de seguridad y señalización, control y gestión del tráfico, comunicaciones, control y protección del tren.
5. Conocer autopistas ferroviarias, protección y seguridad, restricciones de tráfico, disponibilidad y desarrollo de la infraestructura.
6. Distinguir entre red de alta velocidad, red convencional y red de ancho métrico.

## Contenido didáctico previsto

- Introducción: la infraestructura ferroviaria y la RFIG.
- Desarrollo: apartados 2.1–2.6 con explicación, distinciones, errores frecuentes.
- Resumen recuperable (flashcard por concepto).
- Preguntas originales (4 opciones, una clave defendible, explicación de cada opción, fuente/version/localizador/fecha).
- Práctica vinculada al módulo `declaracion-red-2027`.

## Archivos previstos

- `content/theories/declaracion-red-2027.ts` (añadir sección cap. II).
- `content/summaries/declaracion-red-2027.ts` (resumen recuperable).
- `content/original-practice/general-knowledge.json` (preguntas originales nuevas, si aplica por materia común).
- `content/flashcards.ts`, `content/theory-concepts.ts` (vinculación por concepto).
- `content/syllabus.ts` (nodo `declaracion-red-capitulo-ii` → `partial`).
- `content/claim-review-manifest.json` (claims nuevos con estado `needs_review`).
- `docs/declaracion-red-capitulo-ii-evidence-matrix.md` (matriz de evidencia, incluyendo diferencia de versiones).
- Tests específicos en `tests/`.

## Aceptación

1. Mapa íntegro de los apartados 2.1–2.6 con localizador de la edición disponible.
2. Texto comprensible, resumen recuperable, regla/excepción y ejemplo.
3. Preguntas originales con cuatro opciones y explicación de cada una.
4. Citas primarias exactas y versión (edición V.0 ED 27/02/2026, con diferencia de versiones registrada).
5. Práctica disponible mediante mecanismos existentes.
6. Pendientes visibles y verificables (incluyendo la edición 31/07/2026 no verificada).
7. Tests de no exposición y preservación de históricos.
8. Revisión independiente por especialista, preparador, pedagogo y auditor.

## Nota sobre el estado académico

El nodo pasa a `partial` al completar la teoría trazada. No se certifica contra la edición 31/07/2026 hasta verificarla. El estado `covered` requiere revisión independiente de claims y validación de exhaustividad. Los tests automáticos no certifican corrección académica.