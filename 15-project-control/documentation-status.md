# Estado de la documentación — Plataforma Distrialdana

> En qué estado está cada carpeta de esta documentación frente a la estructura de la base (TuEvento): qué está, qué falta y qué no aplica.
>
> **Revisado:** 2026-12-07 (cierre de v0.1 en código). Se actualiza al cerrar cada carpeta o cuando cambia su estado.

---

## Resumen

| Carpeta | Estado | Documentos | Pull request | Lo que queda abierto |
|---------|:------:|:----------:|:------------:|----------------------|
| [00-governance](../00-governance/README.md) | ✅ | 5 | #1 | Equipo y roles; tags de la documentación ([TD-020](./technical-backlog.md#decisiones-técnicas-pendientes)) |
| [01-context](../01-context/README.md) | ✅ Borrador | 4 | #3 | Aprobación del alcance ([Q-001](./open-questions.md#q-001)) |
| [02-domain](../02-domain/README.md) | ✅ Borrador | 4 | #4 | Reglas por confirmar con comercial y la gerencia |
| [03-product](../03-product/README.md) | ✅ Borrador | 4 | Este | Validar el problema y las prioridades con la gerencia |
| [04-requirements](../04-requirements/README.md) | ✅ Borrador | 4 | #5 | Metas sugeridas por confirmar |
| [05-architecture](../05-architecture/README.md) | ✅ | 23 (19 ADR) | #6 | — |
| [06-data](../06-data/README.md) | ✅ Borrador | 15 (11 modelos) | #7 | Valores por confirmar en los modelos |
| [07-api](../07-api/README.md) | ✅ Borrador | 18 (11 contratos) | #8 | Dominio; `x-roles` descriptivos ([TD-019](./technical-backlog.md#decisiones-técnicas-pendientes)) |
| [08-uml](../08-uml/README.md) | ✅ | 14 (20 diagramas) | #9 | — |
| 09-microservices | ➖ No aplica | — | — | La plataforma es un monolito modular ([ADR-001](../05-architecture/decisions/ADR-001-modular-monolith.md)); cada módulo está descrito en el dominio, los modelos y los contratos |
| [10-devops](../10-devops/README.md) | ✅ Borrador | 5 | #10 | El monorepo existe y su CI corre; falta todo lo de producción: compose, Caddyfile, imagen de la web, despliegue, monitoreo externo y respaldo en R2 |
| [11-quality](../11-quality/README.md) | ✅ Borrador | 8 | #11 | Usuarios simultáneos reales ([Q-004](./open-questions.md#q-004)) |
| [12-ux-ui](../12-ux-ui/README.md) | ✅ Borrador | 7 | #12 | Preguntas de la crítica del prototipo |
| [13-operations](../13-operations/README.md) | ✅ Borrador | 6 | #13 | Metas por aprobar ([Q-005](./open-questions.md#q-005)) |
| [14-training](../14-training/README.md) | ✅ Borrador | 12 | #14 | Capturas cuando existan las pantallas |
| [15-project-control](./README.md) | ✅ Vivo | 7 | #15 | Se actualiza siempre |

**Estados:** ✅ escrito · ✅ Borrador: escrito, con datos por confirmar · ✅ Vivo: se actualiza de forma continua · ⬜ Pendiente · ➖ No aplica.

"Borrador" no quiere decir incompleto: quiere decir que tiene valores marcados "(por confirmar)" que dependen de otras personas ([open-questions.md](./open-questions.md)).

---

## Validación automática

Cada pull request pasa por el workflow `docs` ([ci-cd.md](../10-devops/ci-cd.md#repositorio-de-documentación)):

| Qué | Resultado vigente |
|-----|-------------------|
| 11 contratos OpenAPI con Redocly | Sin errores ni advertencias ([validation.md](../07-api/validation.md)) |
| 21 diagramas Mermaid (20 de 08-uml y 1 de ci-cd.md) | Todos se dibujan ([diagram-index.md](../08-uml/diagram-index.md#validación)) |
| 11 modelos DBML y el completo, con `@dbml/core` | Todos válidos; 99 tablas y 83 referencias entre módulos, todas a tablas que existen |
| Enlaces internos | Ninguno roto |

Nada entra a `main` sin los cuatro checks en verde. GitHub no lo exige, porque el repositorio es privado y está en el plan gratuito: se cuida con la regla y un hook local ([git-conventions.md](../00-governance/git-conventions.md#cuidar-main)).

---

## El código frente al diseño

El código vive en el monorepo `lozano2303/distrialdana`. Al 16 de diciembre de 2026:

| Qué | Estado |
|-----|--------|
| Módulos | 8 de los 11 del negocio con código (security, storage, notifications, locations, catalog, customers, erp_integration y quotes), más `platform` y `realtime`, que son técnicos |
| Historias | 27 de 56 con código: las 14 de v0.1, que queda completa en código ([roadmap.md](./roadmap.md#v01--fundaciones)), y de v0.2, HU-CUS-005 a HU-CUS-007, HU-QUO-001 a HU-QUO-008, HU-QUO-013 y HU-QUO-015. De solicitar, ver, cancelar, poner precios y confirmar como pedido están la API y la web, con el pago por transferencia en la pasarela de prueba. De los plazos en horario laboral están la API y la web, así que la web de cotizaciones ya puede salir a los clientes del piloto. De ajustar las cantidades están la API y la web. Del chat de la cotización están la API y la web, con los avisos de mensajes sin leer. Del carrito están la API y la web, que cerró además CAT-002 CA3, CUS-005 CA4 y CUS-007 CA1 y CA4. Ya tiene los avisos en vivo y las pruebas de carga; queda por resolver el arranque en frío, con el despliegue ([resultados](../11-quality/performance-testing.md#cuarta-medición-el-carrito)). Siguen abiertos los demás reportes del ERP (ERP-001 CA3, [Q-035](./open-questions.md#q-035)). Falta la operación de v0.1: VPS, dominio, monitoreo y despliegue |
| Calidad | Pruebas de integración con PostgreSQL 18 real, validación contra los contratos, `ModularityTests`, JaCoCo, SpotBugs, gitleaks y Trivy en el CI |
| Revisión técnica del 2 dic | Corregidos y fusionados S-01 (IP real detrás del proxy, falta su parte en Caddy), D-01 (evidencia que no se borra), S-03 (renovaciones simultáneas), B-01 (409 en vez de 500) y B-02 (nombres sin importar mayúsculas) |
| Publicado | Nada: falta la infraestructura de producción (fila de 10-devops) |

Donde el código y el diseño no coinciden todavía:

- [ADR-018](../05-architecture/decisions/ADR-018-module-internal-structure.md#actualización-2026-12-14-quotes-y-las-reservas-de-catalog): `catalog` es hexagonal solo en las reservas; lo que guarda y consulta sigue en capas simples.
- Modelo de datos: el DBML tiene las 99 tablas de todo el alcance; las migraciones crean las de los módulos construidos.
- La app de campo ya tiene ingresar, la restricción por rol, Cuenta, el catálogo con internet y el catálogo sin internet ([ADR-009](../05-architecture/decisions/ADR-009-offline-catalog.md)): Descargas, la copia local con búsqueda sin tildes y entrar sin internet con el último perfil. Se probó en un celular con Expo Go, en vertical y en horizontal, contra la API local; falta probarla en una tablet.
- La verificación contra bots (Turnstile, TD-011) todavía no tiene código.
- El personal de cada agencia lo asigna el administrador en el detalle de la agencia ([Q-054](./open-questions.md#q-054)). Hasta que lo haga, nadie tiene agencia y los avisos de los registros les llegan a todos los asesores y administradores. Sigue sin plazo para la revisión.

---

## Lo que falta para cerrar la documentación de diseño

1. **Reunión con la gerencia** con la [agenda de preguntas](./open-questions.md#agenda-para-la-reunión-con-la-gerencia), y actualizar los documentos con las respuestas.
2. **Tag de la documentación** (por ejemplo `docs-v1.0`) cuando la gerencia apruebe, como punto de partida del monorepo ([TD-020](./technical-backlog.md#decisiones-técnicas-pendientes)).
