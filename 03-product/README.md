# 03-product — Producto

> La respuesta a "¿qué vamos a construir y por qué?". No el cómo: eso está en la arquitectura. Aquí están el problema, la visión, lo que se construye primero y la propuesta para la gerencia.

---

## Principio

**Primero el problema, después la solución.** Una plataforma que nadie necesita es cara aunque funcione perfecto. Por eso esta sección empieza por cómo trabaja hoy cada área y qué le cuesta, y de ahí sale qué se construye primero.

Esta sección es el **acuerdo con la gerencia** sobre qué se construye y por qué.

---

## Documentos en esta sección

| Archivo | Responde | Estado |
|---------|----------|--------|
| [CHANGELOG.md](./CHANGELOG.md) | Registro de cambios de esta carpeta | ✅ |
| [problem-framing.md](./problem-framing.md) | ¿Qué problema tiene cada área hoy y cuánto le cuesta? | Borrador |
| [vision.md](./vision.md) | ¿Hacia dónde va la plataforma, con qué principios y cómo se sabe si funcionó? | Borrador |
| [product-backlog.md](./product-backlog.md) | ¿Qué se construye, en qué orden de valor, y qué queda para después? | Borrador |
| [business-case.md](./business-case.md) | La propuesta para la gerencia en un solo documento | Borrador |

---

## De dónde sale y a dónde va

| Viene de | Qué toma |
|----------|----------|
| Cómo trabaja hoy la empresa, según quien desarrolla | El problema de cada área |
| El prototipo de la fase 1 y su crítica de diseño | Lo que ya se mostró y lo que funcionó |
| [15-project-control](../15-project-control/README.md) | Roadmap, costos, riesgos y la agenda de preguntas |

| Alimenta a | Qué le da |
|------------|-----------|
| [01-context](../01-context/overview.md) | El problema que resuelve la plataforma |
| [04-requirements](../04-requirements/README.md) | La prioridad de las historias |
| La reunión con la gerencia | [business-case.md](./business-case.md) |

## Qué cambió frente a TuEvento

| En TuEvento | Aquí | Por qué |
|-------------|------|---------|
| Problema y visión de un producto para el público | Problema de cada área de una empresa | Es una plataforma para una distribuidora y sus clientes |
| Roadmap por fases dentro de la visión | El roadmap vive en [15-project-control](../15-project-control/roadmap.md); aquí se enlaza | No tenerlo en dos lugares |
| Backlog con plantilla, sin escribir | Backlog priorizado con MoSCoW | Las 56 historias ya existen; faltaba el orden por valor |
| — | Propuesta para la gerencia | La fase 2 todavía no está aprobada |
