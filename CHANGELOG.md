# Changelog

Resumen de cambios del repositorio. El detalle está en el `CHANGELOG.md` de cada carpeta.

| Carpeta | Changelog | Último cambio |
|---------|-----------|---------------|
| 00-governance | [CHANGELOG](./00-governance/CHANGELOG.md) | 2026-11-20 — Scope `quality` en las convenciones Git |
| 01-context | [CHANGELOG](./01-context/CHANGELOG.md) | 2026-11-20 — Recursos humanos como usuario |
| 02-domain | [CHANGELOG](./02-domain/CHANGELOG.md) | 2026-11-20 — Recursos humanos como rol propio |
| 04-requirements | [CHANGELOG](./04-requirements/CHANGELOG.md) | 2026-11-20 — HU-SER-004 y HU-SER-005 con rol de recursos humanos |
| 05-architecture | [CHANGELOG](./05-architecture/CHANGELOG.md) | 2026-11-20 — ADR-017 del repositorio del código |
| 06-data | [CHANGELOG](./06-data/CHANGELOG.md) | 2026-11-20 — Diccionario de datos (borrador): la sección queda completa |
| 07-api | [CHANGELOG](./07-api/CHANGELOG.md) | 2026-11-20 — Registro de validación de los 11 contratos |
| 08-uml | [CHANGELOG](./08-uml/CHANGELOG.md) | 2026-11-20 — Constancia de validación de los diagramas |
| 10-devops | [CHANGELOG](./10-devops/CHANGELOG.md) | 2026-11-20 — CI/CD y publicación de la app |
| 11-quality | [CHANGELOG](./11-quality/CHANGELOG.md) | 2026-11-20 — Aprobación de QA y flujos E2E |

## Raíz del repositorio

Los archivos de la raíz no tienen carpeta propia, así que sus cambios se anotan aquí.

- 2026-11-20 — `.github/workflows/docs.yml`: en cada PR y push a `main` valida los contratos con Redocly, los diagramas con Mermaid y los enlaces internos con `.github/scripts/check-links.mjs`.
- 2026-11-19 — `.gitattributes`: finales de línea LF en todos los archivos de texto y marca de binarios.
