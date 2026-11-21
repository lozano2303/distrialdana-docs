# Estado de la documentación — Plataforma Distrialdana

> En qué estado está cada carpeta de esta documentación frente a la estructura de la base (TuEvento): qué está, qué falta y qué no aplica.
>
> **Revisado:** 2026-11-21. Se actualiza al cerrar cada carpeta o cuando cambia su estado.

---

## Resumen

| Carpeta | Estado | Documentos | Pull request | Lo que queda abierto |
|---------|:------:|:----------:|:------------:|----------------------|
| [00-governance](../00-governance/README.md) | ✅ | 5 | #1 | Equipo y roles; tags de la documentación ([TD-020](./technical-backlog.md#decisiones-técnicas-pendientes)) |
| [01-context](../01-context/README.md) | ✅ Borrador | 4 | #3 | Aprobación del alcance ([Q-001](./open-questions.md#q-001)) |
| [02-domain](../02-domain/README.md) | ✅ Borrador | 4 | #4 | Reglas por confirmar con comercial y la gerencia |
| 03-product | ⬜ Pendiente | — | — | Visión, problema y backlog del producto: lo que se le muestra a la gerencia para aprobar la fase 2. Es la siguiente carpeta |
| [04-requirements](../04-requirements/README.md) | ✅ Borrador | 4 | #5 | Metas sugeridas por confirmar |
| [05-architecture](../05-architecture/README.md) | ✅ | 21 (17 ADR) | #6 | Documentos que quedaron atrás ([DD](./technical-backlog.md#documentación-que-quedó-atrás)) |
| [06-data](../06-data/README.md) | ✅ Borrador | 15 (11 modelos) | #7 | Valores por confirmar en los modelos |
| [07-api](../07-api/README.md) | ✅ Borrador | 18 (11 contratos) | #8 | Dominio; `x-roles` descriptivos ([TD-019](./technical-backlog.md#decisiones-técnicas-pendientes)) |
| [08-uml](../08-uml/README.md) | ✅ | 14 (20 diagramas) | #9 | — |
| 09-microservices | ➖ No aplica | — | — | La plataforma es un monolito modular ([ADR-001](../05-architecture/decisions/ADR-001-modular-monolith.md)); cada módulo está descrito en el dominio, los modelos y los contratos |
| [10-devops](../10-devops/README.md) | ✅ Borrador | 5 | #10 | El monorepo todavía no existe |
| [11-quality](../11-quality/README.md) | ✅ Borrador | 7 | #11 | Usuarios simultáneos reales ([Q-004](./open-questions.md#q-004)) |
| [12-ux-ui](../12-ux-ui/README.md) | ✅ Borrador | 6 | #12 | Preguntas de la crítica del prototipo |
| [13-operations](../13-operations/README.md) | ✅ Borrador | 6 | #13 | Metas por aprobar ([Q-005](./open-questions.md#q-005)) |
| [14-training](../14-training/README.md) | ✅ Borrador | 12 | #14 | Capturas cuando existan las pantallas |
| [15-project-control](./README.md) | ✅ Vivo | 7 | Este | Se actualiza siempre |

**Estados:** ✅ escrito · ✅ Borrador: escrito, con datos por confirmar · ✅ Vivo: se actualiza de forma continua · ⬜ Pendiente · ➖ No aplica.

"Borrador" no quiere decir incompleto: quiere decir que tiene valores marcados "(por confirmar)" que dependen de otras personas ([open-questions.md](./open-questions.md)).

---

## Validación automática

Cada pull request pasa por el workflow `docs` ([ci-cd.md](../10-devops/ci-cd.md#repositorio-de-documentación)):

| Qué | Resultado vigente |
|-----|-------------------|
| 11 contratos OpenAPI con Redocly | Sin errores ni advertencias ([validation.md](../07-api/validation.md)) |
| 20 diagramas Mermaid | Todos se dibujan ([diagram-index.md](../08-uml/diagram-index.md#validación)) |
| Enlaces internos | Ninguno roto |

`main` está protegida: nada entra sin los tres checks en verde.

---

## Lo que falta para cerrar la documentación de diseño

1. **03-product:** visión, problema que resuelve y backlog del producto, pensado para presentar la fase 2 a la gerencia.
2. **Reunión con la gerencia** con la [agenda de preguntas](./open-questions.md#agenda-para-la-reunión-con-la-gerencia), y actualizar los documentos con las respuestas.
3. **Limpieza de los documentos que quedaron atrás** ([DD-001 a DD-011](./technical-backlog.md#documentación-que-quedó-atrás)).
4. **Tag de la documentación** (por ejemplo `docs-v1.0`) cuando la gerencia apruebe, como punto de partida del monorepo ([TD-020](./technical-backlog.md#decisiones-técnicas-pendientes)).
