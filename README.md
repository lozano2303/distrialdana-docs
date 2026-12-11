# distrialdana-docs

Documentación de diseño de la **Plataforma Distrialdana**, la plataforma digital de **Distribuciones Aldana y Cía. S. en C.**: catálogo y cotizaciones para los tenderos, catálogo sin internet para asesores y mercaderistas, rutas de mercadeo, órdenes de compra con firma electrónica y atención al cliente.

> **Estado:** diseño de la fase 2 completo, en borrador, esperando la aprobación de la gerencia. Lo que falta confirmar está marcado **(por confirmar)** en cada documento y reunido en [las preguntas abiertas](./15-project-control/open-questions.md).

---

## Por dónde empezar

| Si eres… | Lee primero |
|----------|-------------|
| **Gerencia** | [La propuesta de la fase 2](./03-product/business-case.md) (10 minutos) y [la agenda de preguntas](./15-project-control/open-questions.md#agenda-para-la-reunión-con-la-gerencia) |
| **Quien llega a desarrollar** | [El onboarding técnico](./14-training/technical-onboarding.md) |
| **Quien quiere entender la plataforma** | [Descripción general](./01-context/overview.md), [el problema](./03-product/problem-framing.md) y [la arquitectura](./05-architecture/overview.md) |
| **Quien va a editar este repositorio** | [Convenciones Git](./00-governance/git-conventions.md) y [reglas de documentación](./00-governance/documentation-rules.md) |

**Para verlo como un mapa:** la carpeta se puede abrir como bóveda de [Obsidian](https://obsidian.md). Los enlaces son relativos, así que el grafo y los vínculos de regreso funcionan sin cambiar nada. Su configuración (`.obsidian/`) queda en cada equipo: está en el `.gitignore`.

---

## Contenido

La estructura sigue la guía SDD del proyecto anterior (TuEvento), adaptada a esta plataforma.

| Carpeta | Qué tiene |
|---------|-----------|
| [00-governance](./00-governance/README.md) | Reglas del repositorio: Git, documentación, seguridad y herramientas |
| [01-context](./01-context/README.md) | Qué es la plataforma, para quién, alcance y glosario |
| [02-domain](./02-domain/README.md) | Los 11 módulos, sus reglas y sus eventos |
| [03-product](./03-product/README.md) | El problema, la visión, el backlog priorizado y la propuesta para la gerencia |
| [04-requirements](./04-requirements/README.md) | 56 historias de usuario, requisitos no funcionales y matriz de trazabilidad |
| [05-architecture](./05-architecture/README.md) | Vista general, despliegue y 18 decisiones de arquitectura (ADR) |
| [06-data](./06-data/README.md) | Convenciones, 11 modelos de datos en DBML, migraciones y diccionario de datos |
| [07-api](./07-api/README.md) | Reglas de la API, autenticación, tiempo real y 11 contratos OpenAPI validados |
| [08-uml](./08-uml/README.md) | 20 diagramas en Mermaid: C4, casos de uso, estados y secuencias |
| 09-microservices | No aplica: la plataforma es un monolito modular ([ADR-001](./05-architecture/decisions/ADR-001-modular-monolith.md)) |
| [10-devops](./10-devops/README.md) | Ambientes, cómo levantar el proyecto, CI/CD y publicación de la app |
| [11-quality](./11-quality/README.md) | Estrategia de pruebas, TDD, carga, seguridad, aprobación de QA y revisión de código |
| [12-ux-ui](./12-ux-ui/README.md) | Mapa de navegación, sistema de diseño, wireframes y patrones de interacción |
| [13-operations](./13-operations/README.md) | Monitoreo, respaldos, incidentes, runbooks y mantenimiento |
| [14-training](./14-training/README.md) | Onboarding técnico, plan de capacitación con piloto y guías por rol |
| [15-project-control](./15-project-control/README.md) | Preguntas abiertas, riesgos, dependencias, costos, roadmap y backlog técnico |

El estado de cada carpeta está en [documentation-status.md](./15-project-control/documentation-status.md), y los cambios, en el [CHANGELOG](./CHANGELOG.md).

---

## La plataforma en breve

| Pieza | Decisión |
|-------|----------|
| Arquitectura | Monolito modular en Java 25 y Spring Boot 4: API, tiempo real y worker ([ADR-001](./05-architecture/decisions/ADR-001-modular-monolith.md)) |
| Datos | PostgreSQL 18, un schema por módulo ([ADR-004](./05-architecture/decisions/ADR-004-postgresql-18.md)) |
| Clientes | Web en React + Vite; app de campo en Expo, con catálogo sin internet ([ADR-013](./05-architecture/decisions/ADR-013-frontend.md)) |
| Infraestructura | Un VPS con Docker Compose, Cloudflare y Caddy ([ADR-014](./05-architecture/decisions/ADR-014-infrastructure.md)) |
| Código | Un monorepo aparte de esta documentación, con `main` y tags ([ADR-017](./05-architecture/decisions/ADR-017-code-repository.md)) |
| Entrega | Por versiones, de v0.1 a v1.0, con un piloto en una agencia ([roadmap](./15-project-control/roadmap.md)) |

---

## Validación automática

Cada pull request pasa por el workflow [`docs`](./.github/workflows/docs.yml), y `main` no acepta cambios sin sus cuatro checks en verde:

| Check | Qué valida |
|-------|------------|
| Contratos (Redocly) | Los 11 contratos OpenAPI ([constancia](./07-api/validation.md)) |
| Diagramas (Mermaid) | Que cada diagrama se dibuje ([constancia](./08-uml/diagram-index.md#validación)) |
| Modelos de datos (DBML) | Los 11 modelos, sus referencias entre módulos y que el [modelo completo](./06-data/models/00-full-system.dbml) esté al día |
| Enlaces internos | Que ningún enlace relativo ni título esté roto |

---

## Datos

Este repositorio **no tiene datos reales de la empresa**: ni reportes del ERP, ni precios, ni clientes, ni datos personales. Los ejemplos son ficticios ([security-rules.md](./00-governance/security-rules.md)).
