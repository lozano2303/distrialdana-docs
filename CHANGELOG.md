# Changelog

Resumen de cambios del repositorio. El detalle está en el `CHANGELOG.md` de cada carpeta.

| Carpeta | Changelog | Último cambio |
|---------|-----------|---------------|
| 00-governance | [CHANGELOG](./00-governance/CHANGELOG.md) | 2026-11-21 — Diagramas en Mermaid y enlaces de seguridad (DD) |
| 01-context | [CHANGELOG](./01-context/CHANGELOG.md) | 2026-11-21 — Decisiones ya tomadas en overview y scope (DD) |
| 02-domain | [CHANGELOG](./02-domain/CHANGELOG.md) | 2026-11-20 — Recursos humanos como rol propio |
| 03-product | [CHANGELOG](./03-product/CHANGELOG.md) | 2026-11-21 — Propuesta de la fase 2 para la gerencia |
| 04-requirements | [CHANGELOG](./04-requirements/CHANGELOG.md) | 2026-11-21 — Reserva decidida en HU-QUO-001 (DD) |
| 05-architecture | [CHANGELOG](./05-architecture/CHANGELOG.md) | 2026-11-21 — ADR al día con las decisiones tomadas (DD) |
| 06-data | [CHANGELOG](./06-data/CHANGELOG.md) | 2026-11-21 — Herramienta de respaldo antes de migrar (DD) |
| 07-api | [CHANGELOG](./07-api/CHANGELOG.md) | 2026-11-20 — Registro de validación de los 11 contratos |
| 08-uml | [CHANGELOG](./08-uml/CHANGELOG.md) | 2026-11-20 — Constancia de validación de los diagramas |
| 10-devops | [CHANGELOG](./10-devops/CHANGELOG.md) | 2026-11-21 — Enlaces a 13-operations |
| 11-quality | [CHANGELOG](./11-quality/CHANGELOG.md) | 2026-11-21 — Disponibilidad y respaldos en producción |
| 12-ux-ui | [CHANGELOG](./12-ux-ui/CHANGELOG.md) | 2026-11-21 — Del prototipo a la plataforma |
| 13-operations | [CHANGELOG](./13-operations/CHANGELOG.md) | 2026-11-21 — Mantenimiento |
| 14-training | [CHANGELOG](./14-training/CHANGELOG.md) | 2026-11-21 — Guías de uso por rol |
| 15-project-control | [CHANGELOG](./15-project-control/CHANGELOG.md) | 2026-11-21 — Documentos atrasados corregidos |

## Raíz del repositorio

Los archivos de la raíz no tienen carpeta propia, así que sus cambios se anotan aquí.

- 2026-11-21 — `README.md`: estado actual del diseño, por dónde empezar según quién lee, las 16 carpetas con lo que tiene cada una (09 no aplica), la plataforma en breve, la validación automática y la regla de datos ficticios.
- 2026-11-20 — `.github/workflows/docs.yml`: en cada PR y push a `main` valida los contratos con Redocly, los diagramas con Mermaid y los enlaces internos con `.github/scripts/check-links.mjs`.
- 2026-11-19 — `.gitattributes`: finales de línea LF en todos los archivos de texto y marca de binarios.
