# Changelog

Resumen de cambios del repositorio. El detalle está en el `CHANGELOG.md` de cada carpeta.

| Carpeta | Changelog | Último cambio |
|---------|-----------|---------------|
| 00-governance | [CHANGELOG](./00-governance/CHANGELOG.md) | 2026-11-21 — Modelos DBML validados en el workflow |
| 01-context | [CHANGELOG](./01-context/CHANGELOG.md) | 2026-11-23 — Órdenes de compra como gastos de la empresa |
| 02-domain | [CHANGELOG](./02-domain/CHANGELOG.md) | 2026-11-23 — Compras: gastos, sin catálogo (Q-046) |
| 03-product | [CHANGELOG](./03-product/CHANGELOG.md) | 2026-11-21 — 18 decisiones en la propuesta |
| 04-requirements | [CHANGELOG](./04-requirements/CHANGELOG.md) | 2026-11-23 — Historias de Compras como gastos |
| 05-architecture | [CHANGELOG](./05-architecture/CHANGELOG.md) | 2026-11-21 — ADR-018: estructura interna de los módulos |
| 06-data | [CHANGELOG](./06-data/CHANGELOG.md) | 2026-11-23 — Encabezado de compras: gastos de la empresa |
| 07-api | [CHANGELOG](./07-api/CHANGELOG.md) | 2026-11-21 — Cajas disponibles solo con sesión |
| 08-uml | [CHANGELOG](./08-uml/CHANGELOG.md) | 2026-11-21 — Entidad-relación también en el modelo completo |
| 10-devops | [CHANGELOG](./10-devops/CHANGELOG.md) | 2026-11-21 — Check de modelos de datos en el workflow |
| 11-quality | [CHANGELOG](./11-quality/CHANGELOG.md) | 2026-11-21 — Dos formas de módulo en la guía de TDD |
| 12-ux-ui | [CHANGELOG](./12-ux-ui/CHANGELOG.md) | 2026-11-21 — Stock sin sesión: solo agotado |
| 13-operations | [CHANGELOG](./13-operations/CHANGELOG.md) | 2026-11-21 — Mantenimiento |
| 14-training | [CHANGELOG](./14-training/CHANGELOG.md) | 2026-11-21 — Guías de uso por rol |
| 15-project-control | [CHANGELOG](./15-project-control/CHANGELOG.md) | 2026-11-23 — Pregunta Q-046 sobre las órdenes de compra |

## Raíz del repositorio

Los archivos de la raíz no tienen carpeta propia, así que sus cambios se anotan aquí.

- 2026-11-21 — `.github/workflows/docs.yml`: job "Modelos de datos (DBML)" que valida los 11 modelos y el completo con `.github/scripts/build-dbml.mjs --check`. `.gitignore`: ignora `.github/.tools/`, donde el script busca `@dbml/core` en local. `README.md`: cuatro checks.
- 2026-11-21 — `README.md`: 18 decisiones de arquitectura (ADR-018).
- 2026-11-21 — `README.md`: estado actual del diseño, por dónde empezar según quién lee, las 16 carpetas con lo que tiene cada una (09 no aplica), la plataforma en breve, la validación automática y la regla de datos ficticios.
- 2026-11-20 — `.github/workflows/docs.yml`: en cada PR y push a `main` valida los contratos con Redocly, los diagramas con Mermaid y los enlaces internos con `.github/scripts/check-links.mjs`.
- 2026-11-19 — `.gitattributes`: finales de línea LF en todos los archivos de texto y marca de binarios.
