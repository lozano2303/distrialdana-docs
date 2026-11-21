# 08-uml — Diagramas

> Cómo se ve la plataforma en dibujos: con quién habla, qué piezas corren, quién hace qué y cómo cambian de estado las cotizaciones, los pedidos, las órdenes de compra y las PQRSF.

---

## Principio

**Un diagrama desactualizado es peor que no tener diagrama**, porque da una confianza falsa. Por eso hay pocos, y cada uno dice de qué documento sale. Si cambia ese documento, se actualiza el diagrama en el mismo cambio.

Los diagramas no inventan reglas: dibujan lo que ya está escrito en [dominio](../02-domain/README.md), [arquitectura](../05-architecture/README.md), [datos](../06-data/README.md) y [API](../07-api/README.md). Si un diagrama y su documento dicen cosas distintas, manda el documento y el diagrama se corrige.

---

## Formato

| Pieza | Valor |
|-------|-------|
| Lenguaje | [Mermaid](https://mermaid.js.org), dentro de archivos Markdown |
| Dónde se ven | Directo en GitHub, que dibuja los bloques `mermaid`. No hay imágenes exportadas que mantener |
| Validación | Mermaid CLI: cada diagrama debe dibujarse sin errores. Ver el [índice](./diagram-index.md#validación) |
| Idioma | Textos en español; nombres de módulos, estados y rutas como están en el código y en los contratos ([ADR-008](../05-architecture/decisions/ADR-008-language.md)) |

Cada archivo tiene: de qué documentos sale, el diagrama, y una tabla corta que explica lo que el dibujo no alcanza a decir.

---

## Documentos en esta sección

| Archivo | Propósito | Estado |
|---------|-----------|--------|
| [CHANGELOG.md](./CHANGELOG.md) | Registro de cambios de esta carpeta | ✅ |
| [diagram-index.md](./diagram-index.md) | Registro de los diagramas: de qué sale cada uno, cuándo se revisó y si valida | ✅ |
| [diagrams/](./diagrams/) | Un archivo por diagrama | Ver el índice |

---

## Lo que no está aquí, a propósito

| Diagrama | Por qué no | Dónde verlo |
|----------|------------|-------------|
| Entidad-relación | Los 11 modelos DBML y el modelo completo ya se dibujan en dbdiagram.io. Repetirlos en Mermaid sería tener lo mismo en dos lugares | [06-data/models/](../06-data/models/) |
| Componentes por módulo (C4 nivel 3) | Todavía no hay código; el detalle dentro de cada módulo se dibuja cuando empiece (por confirmar) | — |
| Clases | Las entidades están en el dominio y en los modelos de datos | [entities-and-rules.md](../02-domain/entities-and-rules.md) |
| Microservicios | La plataforma es un monolito modular | [ADR-001](../05-architecture/decisions/ADR-001-modular-monolith.md) |
