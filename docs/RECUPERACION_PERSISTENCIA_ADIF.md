# ADIF Web — Recuperación de base técnica y verificación de persistencia

Estado: EN CURSO. Documento de trabajo; los PASS se añadirán solo con evidencia ejecutada.

## Procedencia y preservación

- Checkout principal `/home/kiri_/projects/adif-web`: `main`, HEAD `a0418c1c867c24740fad608ae41cd40a27a0cdec`. `git status --porcelain --untracked-files=all`: 18 archivos sin seguimiento, agrupados en 13 entradas en la vista abreviada. No se han sobrescrito.
- Worktree académico `.worktrees/codex-adif-audit`: `codex/auditoria-adif-26`, HEAD `d5f10b3959bf9845d3a8327f758ce8318406b3f2`. Diez archivos rastreados modificados y 17 sin seguimiento al inicio. No se ha mezclado con main.
- Worktree `~/.codex/worktrees/6c02/adif-web`: HEAD `deaeeef501f6b5db014a6b280e7e02a1573505f6`, limpio al inicio.
- Worktree de reparación `.worktrees/codex-recuperacion-persistencia`: rama `codex/recuperacion-persistencia`, base `a0418c1`. Se copiaron solo seis rutas API, tipos y migración sin seguimiento de main y se comprobó la igualdad de SHA-256 antes de editarlas. Git no registra autoría de esos archivos. Los commits técnicos `099b319`, `8bb367c`, `aed3412`, `d5f10b3` están en la rama académica, pero sus versiones no son idénticas a la copia sin seguimiento de main. No se incorporaron automáticamente.
- El chequeo académico del otro worktree instaló dependencias en su `node_modules` ignorado; no se han eliminado ni alterado sus archivos académicos.

## Línea base

En main, `pnpm verify:content` PASS (9 documentos oficiales: 8 parciales, 1 ausente, ninguno completo); `pnpm test` PASS (83 archivos, 652 pruebas); `pnpm typecheck` FAIL: marcadores `MD`, imports de servidor no resueltos, tipos RPC ausentes y tipo implícito. Todo ello se reprodujo en esta sesión.

En la copia aislada se corrigieron marcadores/imports/tipos, con pruebas de validación API. `pnpm typecheck` PASS y `pnpm exec vitest run tests/practice-sessions-route.test.ts tests/practice-sessions-active-route.test.ts` PASS (9 pruebas). Estas pruebas usan mocks, no acreditan seguridad ni persistencia real.

## Supabase aislado y prueba roja

Proyecto local temporal `/tmp/adif-persistencia-codex`, contenedores con nombre `adif-persistencia-codex`, API puerto 56431 y Postgres 56432. Las diez migraciones base del HEAD se aplicaron en esa instancia, sin tocar la instancia independiente PRL. La versión candidata `20261103000000` no figuraba en el historial local. El estado remoto no se consultó ni se puede inferir.

La migración copiada falló en `MD` al ejecutarse mediante `docker exec -i ... psql -X -v ON_ERROR_STOP=1 -1`, con rollback comprobado por `to_regclass`: no quedó la tabla. Se eliminaron los dos renglones finales `MD` y `echo "done"` solo en la copia aislada, y su SQL sintáctico se ejecutó en transacción en la DB descartable sin registrar versión de migración. Origen exacto de los renglones: desconocido.

`docker exec -i supabase_db_adif-persistencia-codex psql -X -v ON_ERROR_STOP=1 -U postgres -d postgres < supabase/tests/practice_sessions.sql` reprodujo FAIL `Version conflict` en el reintento del mismo evento. Las fixtures se encontraban dentro de una transacción interrumpida y no quedaron sesiones.

## Conciliación académica diagnóstica

Estados son los marcados por `content/syllabus.ts`; no representan revisión independiente de exactitud ni completitud real. P = parcial; M = ausente. Los claims cuentan solo módulos enlazados al nodo.

| Documento | main: nodos | Rama académica: nodos | Claims main revisados/total | Claims worktree académico revisados/total |
|---|---|---|---:|---:|
| Igualdad | P | P | 0/39 | 39/39 |
| PRL | M, M, P, P | P, P, P, P | 0/25 | 16/127 |
| Estatuto | 6 P | 6 P | 0/65 | 11/65 |
| Declaración sobre la Red | P, M | P, P | 0/12 | 0/20 |
| Código de Conducta EBEP | P | P | 0/10 | 10/10 |
| Incompatibilidades | P | P | 0/12 | 7/12 |
| ICT | 7 P | 7 P | 0/39 | 34/39 |
| CEM | M | M | 0 enlazados | 0 enlazados |
| RCF | P, P, M, P, P | 5 P | 0/18 | 26/26 |

La rama académica tiene 338 claims enlazados en su árbol de trabajo, 143 revisados; main tiene 220 enlazados, ninguno marcado revisado. El módulo CEM existe pero no está enlazado a su nodo, por lo que no se suma. El HEAD académico aislado no permite calcular el conjunto de claims: su módulo PRL importa cuatro archivos que no están en Git y sí están sin seguimiento en su árbol de trabajo. Ambas ramas registran 8 documentos parciales, 1 ausente y 0 completos; los nodos ausentes bajan de 5 a 1. El estado PRL es solo diagnóstico, sin edición.

Rectificación preservando el historial: `docs/ADIF_RED_TEAM_REVIEW.md` afirma que los psicotécnicos carecen de corrección funcional. El componente actual `components/practice/original-practice-session.tsx` sí implementa corrección y registro de intentos; esto se basa en inspección, no en E2E. Su afirmación histórica se conserva sin modificar.
