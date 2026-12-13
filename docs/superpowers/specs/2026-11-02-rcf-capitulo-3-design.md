# Especificación académica — RCF Libro Primero, Capítulo 3

Estado: borrador para aprobación. Base: rama `codex/auditoria-adif-26`, HEAD `190f2b7`, 2 de noviembre de 2026. El usuario autorizó la primera entrega P0 con orden: primero RCF cap. 3, después Declaración sobre la Red cap. II, después CEM.

## Resultado y límites

Una unidad académica completa y trazable sobre el capítulo 3 del Libro Primero del RCF (RD 664/2015): distribución de documentos y útiles de servicio. Incremento pequeño y verificable. No se modifica ICT, CEM ni Declaración sobre la Red. No se activan históricos, simulacros oficiales, cambios remotos, merge, push ni deploy. Se conserva ORIGINAL ≠ OFFICIAL.

## Fuente primaria

- Real Decreto 664/2015, de 17 de julio, por el que se aprueba el Reglamento de Circulación Ferroviaria.
- BOE consolidado: https://www.boe.es/buscar/act.php?id=BOE-A-2015-8042
- Última actualización publicada: 12/07/2023 (en vigor 13/07/2023). Texto consolidado informativo, no oficial.
- Localizadores exactos:
  - Libro Primero, Capítulo 3, apartado 1.3.1.1 (Distribución de documentos).
  - Libro Primero, Capítulo 3, apartado 1.3.1.2 (Útiles de servicio).
- Alcance del capítulo: solo dos apartados. No se amplía a otros capítulos.

## Objetivos verificables

1. Comprender la obligación de cada entidad responsable de la publicación de un documento reglamentario de garantizar su publicidad y difusión a los destinatarios afectados.
2. Comprender la obligación de EF y AI de asegurar, en todo momento, la actualización y distribución de los documentos a su personal afectado.
3. Comprender la obligación del personal que recibe una modificación de su documentación de seguridad a título personal de acusar recibo y acreditar conocimiento de su contenido conforme al SGS.
4. Comprender el derecho de los colectivos de personal que intervienen en la circulación a recibir de su AI o EF, a título individual, los útiles de servicio necesarios para desarrollar su función.

## Contenido didáctico previsto

- Introducción: qué es la documentación reglamentaria y por qué su distribución es un elemento de seguridad.
- Desarrollo: los dos apartados con explicación, distinciones (publicidad vs. distribución; documentación general vs. personal; útiles de servicio), errores frecuentes.
- Resumen recuperable (flashcard por concepto).
- Preguntas originales (4 opciones, una clave defendible, explicación de cada opción, fuente/version/localizador/fecha).
- Práctica vinculada al módulo `rcf-libro-1`.

## Archivos previstos

- `content/theories/rcf-libro-1.ts` (añadir sección cap. 3, sin tocar cap. 1/2/4/5).
- `content/summaries/rcf-libro-1.ts` (resumen recuperable).
- `content/original-practice/telecom.json` (preguntas originales nuevas).
- `content/flashcards.ts`, `content/theory-concepts.ts` (vinculación por concepto).
- `content/syllabus.ts` (nodo `rcf-capitulo-3` → `partial` o `covered` según evidencia).
- `content/claim-review-manifest.json` (claims nuevos con estado `needs_review` hasta revisión independiente).
- `docs/rcf-capitulo-3-evidence-matrix.md` (matriz de evidencia).
- Tests específicos en `tests/`.

## Aceptación

1. Mapa íntegro de los dos apartados con localizador BOE exacto.
2. Texto comprensible, resumen recuperable, regla/excepción y ejemplo.
3. Preguntas originales con cuatro opciones y explicación de cada una.
4. Citas primarias exactas y versión (BOE consolidado 12/07/2023).
5. Práctica disponible mediante mecanismos existentes.
6. Pendientes visibles y verificables.
7. Tests de no exposición y preservación de históricos.
8. Revisión independiente por especialista, preparador, pedagogo y auditor.

## Nota sobre el estado académico

El nodo pasa a `partial` al completar la teoría trazada. Pasa a `covered` solo tras revisión independiente de los claims y validación de exhaustividad. Los tests automáticos no certifican corrección académica.

No se declara completo el RCF Libro Primero ni el temario; los demás nodos permanecen con su estado actual.