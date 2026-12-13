# Continuidad de la auditoría Codex — 2026-11-04

Repositorio `/home/kiri_/projects/adif-web`, rama `main`, HEAD `9efd1abbe92a9e04aaa61089c265c2794ff4d581`. El árbol contiene cambios locales propios y de otros trabajos: conservarlos todos. No intervenir en PRL mientras exista trabajo paralelo ni hacer commit, push, merge o despliegue sin autorización. Consultar Project Bridge y el estado Git de nuevo antes de continuar.

**Actualización de ejecución 2026-11-04:** el ciclo 8B RCF y 8D Incompatibilidades
quedaron trabajados y registrados en Bridge, ambos PARTIAL por falta de cotejo
integral/cobertura total. Para 8A se volvió a consultar Bridge: no había claim
activo sobre PRL y el claim `Cycle 8A PRL fire-test gaps` se obtuvo sin
conflicto. Se atendieron las lagunas de la prueba de fuego en LPRL arts. 14.4,
18, 33–36 y se añadió contexto complementario de arts. 30–31 y RD 39/1997 art.
11, expresamente fuera del extracto ADIF (caps. I, III y V). Las preguntas,
flashcards y pruebas están descritas en `STATUS.md`, `PENDIENTES.md` y
`REVISION_CODEX.md`. Siguiente ciclo autorizado: DR/CEM; PRL aún PARTIAL.

La auditoría y las reparaciones siguen **en curso**. Véanse `AUDITORIA_CODEX.md`, `RESUMEN_TREBEP.md` y `EXAMEN_RESERVADO_TREBEP_RESULTADOS.md`. Se corrigieron puntos de ICT, Estatuto, TREBEP, RCF, incompatibilidades y CEM y se revisaron con especialistas independientes los bloques indicados en esos documentos; ello no equivale a una revisión exhaustiva de todas sus afirmaciones. El ciclo 8C sigue PARTIAL por no poder cotejar los bytes del PDF ADIF de octubre con el snapshot local y el BOE. La aplicación general del Código al personal laboral de ADIF sí se aclaró posteriormente con las instrucciones oficiales BOE de 2007 y fue revisada de forma independiente; la responsabilidad concreta depende de los hechos y régimen aplicable. Segunda muestra reservada TREBEP: 4/4 respuestas correctas y 4/4 suficientemente respaldadas, muestra pequeña sin valor predictivo de examen.

Última ejecución general `pnpm vitest run`: 87 archivos de pruebas pasan y 2 fallan; 670 pruebas pasan y 2 fallan. Los fallos son la falta de práctica para el concepto ICT 36 y la divergencia entre estados de revisión heredados de PRL y su manifiesto. No modificar PRL sin resolver la coordinación. `typecheck`, `verify:theory`, `verify:theory-references`, `verify:theory-claims`, `verify:syllabus` y `verify:question-mappings` pasan. `verify:content` falla por dos avisos sobre la palabra «automáticamente», que se ha contrastado en su contexto literal legal; no ocultarlos para obtener un PASS. `git diff --check` advierte de una línea en blanco final preexistente en `content/flashcards.ts`.

La distribución de claves del Estatuto ya pasa tras intercambiar las posiciones de dos alternativas de una pregunta original y ajustar su clave; las alternativas y su corrección fueron revisadas independientemente. No se alteraron preguntas oficiales. El inventario de conceptos se actualizó para incluir los dos conceptos TREBEP añadidos, comprobando sus identificadores.

Secuencia de continuidad acordada: (1) terminar la revisión integral RCF; las mejoras del 04/11 atienden las tres lagunas de la prueba de fuego, pero el ciclo sigue PARTIAL por cobertura del capítulo 5; (2) Ciclo 8D, revisar remuneraciones, incompatibilidades, actividades, excepciones, autorizaciones, límites y casos, y resolver avisos editoriales solo si el contexto jurídico lo permite; (3) PRL únicamente si al reconsultar Project Bridge y Git no hay trabajo paralelo sobre sus archivos; (4) DR/CEM con documentos y ediciones legítimos, conservando pendientes 403 y distinguiendo fuentes complementarias; (5) bancos, explicaciones, distractores y tarjetas; (6) evaluación académica nueva con preguntas inéditas y reservadas separadas.

TREBEP 8C: la revisión académica está realizada; no reabrir arts. 52–54 sin evidencia nueva. Queda PARTIAL solo el cotejo documental del PDF ADIF, cuya URL exacta, HTTP 403 y SHA-256 esperado están registrados en `RESUMEN_TREBEP.md`; no bloquea otros ciclos. Seguir además con ICT 36, cotejo de edición y condición de norma armonizada EN 50121, concepto CEM 16 y atribución en `estatuto-c9-1` (art. 29.2 además del 27). Las tarjetas TREBEP nuevas están disponibles en «Todos», pero no existe filtro propio para conducta. Inglés y psicotécnicos, la cobertura completa de todos los documentos y un veredicto global siguen sin evaluarse.

Un especialista propuso cuatro cuestiones sobre incompatibilidades después de conocer el curso; no constituyen examen ciego y no se han validado ni incorporado. En particular, revisar las excepciones de la cuestión sobre pensiones antes de utilizarla.
# Actualización de continuidad — 2026-11-04

El Ciclo 9 ha avanzado con revisión documental y correcciones editoriales CEM.
La página oficial de ADIF identifica la DR 2027 general de 31/07/2026 y cambios
en caps. 2, 4, 5 y 7; el PDF de esa edición, el adjunto DR de PNI26/01 y el
artículo CEM asignado devuelven HTTP 403 al 04/11/2026. Los hashes históricos
del 15/10/2026 y los hashes locales distintos constan por versión en el
manifiesto. No se afirma equivalencia ni cobertura oficial completa. 9A y 9B
quedan PARTIAL, no bloquean materias independientes. Se corrigieron los
takeaways CEM 4–7 que elevaban afirmaciones históricas del artículo REE a
requisitos actuales, además de su ámbito, fechas, definición y ejemplos. La
revisión independiente señaló cuatro defectos importantes y tres menores; los
siete se corrigieron. 41/41 pruebas focalizadas, `verify:content` y typecheck
PASS; la cobertura de temario global sigue 44,44 %. Siguiente orden: Ciclo 10 bancos de preguntas, después
pedagogía y nueva prueba académica independiente; mantener las preguntas
reservadas TREBEP separadas del entrenamiento.

## Continuación verificada tras ciclos 10–12 — 2026-11-04

El pase de preguntas ICT 36–55 ya está implementado. El banco RCF existente se
revisó selectivamente en preguntas 001–026 y se corrigieron dos defectos; la
auditoría integral del capítulo 5 aún queda pendiente. La nueva muestra
académica se generó desde teoría sin consultar bancos ni respuestas reservadas:
11/12 inicialmente suficientes y 1/12 parcial. Después de incorporar criterios
de la Orden ITC/1644/2011, el supuesto de 24 viviendas fue resuelto con teoría
solamente. No es evaluación ciega ni prueba de exhaustividad. `verify:content`,
typecheck y tests focalizados 20/20 pasan; cobertura global verificada 44,44 %.

Siguiente orden autorizado: completar bancos y pedagogía, después continuar con
la evaluación académica independiente en muestras nuevas; mantener las
preguntas reservadas del Ciclo 6 separadas. 8B, 8A, 8D y 9 siguen PARTIAL por
los límites registrados. TREBEP 52–54 permanece cerrado académicamente y
PARTIAL solo por el cotejo documental del PDF exacto ADIF (403), sin bloqueo del
resto del proyecto. No hacer operaciones destructivas ni confundir cobertura
focalizada con cierre del curso.

