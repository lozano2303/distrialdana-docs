# Revisión de código — Plataforma Distrialdana

> Qué revisa quien revisa un pull request en el monorepo, además de "funciona".
>
> **Estado:** borrador. Mientras el equipo sea de una persona, esta lista sirve de autorrevisión antes de fusionar; la aprobación de otra persona se exige cuando haya más ([git-conventions.md](../00-governance/git-conventions.md#protección-de-main)).

---

## Lo que ya revisó el CI

No se revisa a mano lo que la máquina ya comprobó: compila, pruebas en verde, cobertura que no baja, formato y linter, contrato, permisos por rol, secretos y dependencias ([ci-cd.md](../10-devops/ci-cd.md#pipeline-de-pull-request)). Si el CI está en rojo, no se empieza la revisión.

---

## Lista de revisión

### El cambio

- [ ] El PR hace **una sola cosa** y su título sigue el formato de los commits.
- [ ] La descripción dice qué historia cubre y qué quedó por confirmar.
- [ ] Cumple los criterios de aceptación de la historia ([user-stories.md](../04-requirements/user-stories.md)).

### Reglas del negocio

- [ ] La regla vive en el **dominio**, no en el controlador ni en la web.
- [ ] Coincide con lo escrito en [entities-and-rules.md](../02-domain/entities-and-rules.md). Si el código cambia una regla, el documento cambia en el mismo trabajo.
- [ ] Los plazos usan el `Clock` y el horario laboral, no `now()` ([tdd-guide.md](./tdd-guide.md#probar-el-tiempo)).

### Pruebas

- [ ] Hay una prueba por cada regla nueva, y cada una **prueba algo**: tiene aserciones sobre el resultado, no solo recorre líneas.
- [ ] Se probaron los bordes: la última caja, el minuto 4:59, el festivo, la lista vacía, el usuario de otra agencia.
- [ ] Si arregla un error, hay una prueba que fallaba antes del arreglo.

### Módulos y datos

- [ ] Ningún módulo usa clases internas de otro ni lee sus tablas (`RNF-MAN-01`).
- [ ] Los avisos entre módulos van por eventos; si no se pueden perder, por Outbox ([ADR-002](../05-architecture/decisions/ADR-002-module-events-observer-outbox.md)).
- [ ] Las migraciones son nuevas (nunca se edita una aplicada), compatibles con la versión anterior y siguen las [convenciones de datos](../06-data/modeling-conventions.md).
- [ ] Las consultas nuevas tienen su índice, y las listas, paginación.

### API

- [ ] Si cambia una ruta, cambió el contrato en [07-api](../07-api/README.md) y su `x-roles`.
- [ ] Un cambio que rompe el contrato es compatible con la versión anterior de la web y de la app instalada.
- [ ] Los errores salen como Problem Details, en español, sin detalles internos ([guidelines.md](../07-api/guidelines.md#errores)).

### Seguridad

- [ ] Cada acción revisa el permiso en el servidor, y si el recurso es de alguien, que sea de quien llama ([security-testing.md](./security-testing.md#por-recurso-de-quién-es)).
- [ ] Ningún registro tiene contraseñas, tokens, códigos ni datos personales completos (`RNF-PRI-03`).
- [ ] Las entradas se validan; los archivos, por su tipo real y su tamaño.
- [ ] No hay secretos, ni datos reales de la empresa, en el código ni en las pruebas.

### Legibilidad

- [ ] Los nombres dicen qué hacen, en inglés en el código ([ADR-008](../05-architecture/decisions/ADR-008-language.md)).
- [ ] No hay código comentado, ni `TODO` sin un pendiente registrado.
- [ ] Lo difícil de entender tiene un comentario que explica **por qué**, no qué.

---

## Cómo se comenta

- Se comenta el código, no a la persona.
- Cada comentario dice si **bloquea** o si es una **sugerencia**. Ejemplo: "Bloquea: falta revisar que la cotización sea de este cliente" o "Sugerencia: este nombre podría ser más claro".
- Si algo se discute más de dos veces por escrito, se habla y se deja la conclusión en el PR.

## Tiempos

- Un PR se revisa dentro del siguiente día hábil (por confirmar cuando haya equipo).
- Un PR de más de 400 líneas cambiadas, sin contar pruebas ni migraciones generadas, se parte en varios.
