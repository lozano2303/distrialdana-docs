# 05-architecture — Arquitectura

> Cómo se organiza la plataforma por dentro y por qué. Las decisiones importantes quedan como **ADR**
> (registro de decisiones de arquitectura), para que nadie tenga que adivinar por qué se hizo algo.

---

## Documentos en esta sección

| Archivo | Propósito | Estado |
|---------|-----------|--------|
| [CHANGELOG.md](./CHANGELOG.md) | Registro de cambios de esta carpeta | ✅ |
| [decisions/](./decisions/) | Registro de decisiones de arquitectura (ADR) | 18 aceptadas |
| [overview.md](./overview.md) | Vista general: módulos, procesos y cómo se comunican | Borrador |
| [deployment.md](./deployment.md) | Qué se despliega, cuántas copias y qué necesita cada entorno | Borrador |

---

## Decisiones registradas

| ADR | Decisión | Estado |
|-----|----------|--------|
| [ADR-001](./decisions/ADR-001-modular-monolith.md) | Monolito modular en lugar de microservicios | Aceptada |
| [ADR-002](./decisions/ADR-002-module-events-observer-outbox.md) | Comunicación entre módulos con Observer y Outbox | Aceptada |
| [ADR-003](./decisions/ADR-003-java-spring.md) | Backend en Java con Spring | Aceptada |
| [ADR-004](./decisions/ADR-004-postgresql-18.md) | Base de datos PostgreSQL 18 y sus convenciones | Aceptada |
| [ADR-005](./decisions/ADR-005-identifiers-uuidv7.md) | UUID v7 para lo expuesto, `bigint` para lo interno | Aceptada |
| [ADR-006](./decisions/ADR-006-authentication.md) | Autenticación con JWT, tokens de renovación y Google | Aceptada |
| [ADR-007](./decisions/ADR-007-payment-sandbox.md) | Pasarela de pagos de prueba: CapySoft Payment Sandbox | Aceptada |
| [ADR-008](./decisions/ADR-008-language.md) | Documentación en español; código y modelo en inglés | Aceptada |
| [ADR-009](./decisions/ADR-009-offline-catalog.md) | Catálogo sin internet en la app de Expo | Aceptada |
| [ADR-010](./decisions/ADR-010-realtime-websocket-stomp.md) | Tiempo real con WebSocket y STOMP | Aceptada |
| [ADR-011](./decisions/ADR-011-file-storage.md) | Archivos en almacenamiento de objetos compatible con S3 | Aceptada |
| [ADR-012](./decisions/ADR-012-stock-reservations.md) | Reservas de stock en PostgreSQL con bloqueo pesimista | Aceptada |
| [ADR-013](./decisions/ADR-013-frontend.md) | App de Expo para el personal de campo; web para todos los demás | Aceptada |
| [ADR-014](./decisions/ADR-014-infrastructure.md) | Infraestructura: VPS de Hostinger, Docker Compose, Cloudflare y Caddy | Aceptada |
| [ADR-015](./decisions/ADR-015-electronic-approval.md) | Aprobación electrónica de las órdenes de compra, sin imagen de firma | Aceptada |
| [ADR-016](./decisions/ADR-016-realtime-event-delivery.md) | Entrega de eventos al tiempo real con LISTEN / NOTIFY de PostgreSQL | Aceptada |
| [ADR-017](./decisions/ADR-017-code-repository.md) | Repositorio del código: monorepo aparte de la documentación, con `main` y tags | Aceptada |
| [ADR-018](./decisions/ADR-018-module-internal-structure.md) | Estructura interna de los módulos: hexagonal donde hay reglas, capas simples donde no | Aceptada |
| [ADR-019](./decisions/ADR-019-load-testing-k6.md) | Pruebas de carga con k6; JUnit 5 para la concurrencia | Aceptada |
| [ADR-020](./decisions/ADR-020-excel-reports-fastexcel.md) | Leer los reportes del ERP con fastexcel-reader | Aceptada |

"Aceptada" quiere decir que la decisión técnica está tomada. La fase 2 en sí todavía espera la aprobación de la gerencia (por confirmar).

---

## Cómo se escribe un ADR

1. Copiar [decisions/_template-adr.md](./decisions/_template-adr.md) como `ADR-NNN-titulo-corto.md`, con el siguiente número libre.
2. Llenar contexto, decisión, alternativas y consecuencias.
3. Agregarlo a la tabla de arriba y al [CHANGELOG](./CHANGELOG.md).
4. Un ADR aceptado **no se edita**: si la decisión cambia, se escribe uno nuevo que lo reemplaza, y el anterior queda como "Reemplazada por ADR-NNN".

---

## Si cambias algo aquí, revisa también

| Si cambia... | Revisar... |
|--------------|------------|
| Un módulo o cómo se comunican | El [mapa del dominio](../02-domain/domain-map.md) |
| La base de datos o los identificadores | El modelo de datos (`06-data`) |
| La autenticación | [security-rules.md](../00-governance/security-rules.md) y los contratos de la API (`07-api`) |
