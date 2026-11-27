# Vista general de la arquitectura — Plataforma Distrialdana

> Cómo está armada la plataforma: quién la usa, qué procesos corren, qué módulos tiene y con qué sistemas habla.
>
> **Estado:** borrador. Sale de los [ADR](./README.md#decisiones-registradas) aceptados y del [mapa del dominio](../02-domain/domain-map.md).

---

## Contexto del sistema

Quién usa la plataforma y con qué sistemas externos se conecta.

```
   Cliente (tendero)      Mercaderista / asesor      Personal interno         Visitante
   web del cliente        app en tablet, también     coordinación, compras,   sitio público
                          sin internet               administración
          │                       │                        │                     │
          └───────────────────────┴───────────┬────────────┴─────────────────────┘
                                              ▼
                               ┌──────────────────────────────┐
                               │    Plataforma Distrialdana   │
                               └──┬─────────┬─────────┬──────┬┘
                                  │         │         │      │
                                  ▼         ▼         ▼      ▼
                                 ERP     Correo    Google   Pasarela de pagos
                              (reportes) (avisos) (inicio   de prueba
                                                  de sesión)
```

| Sistema externo | Para qué | Cómo se conecta |
|-----------------|----------|-----------------|
| ERP de la empresa | Productos, clientes, ventas y stock | Importación de reportes; conexión directa (por confirmar) |
| Servicio de correo | Notificaciones por correo y códigos de verificación | SMTP; lo más probable, Google (por confirmar) |
| Google | Inicio de sesión con cuenta de Google | OAuth 2.0 |
| CapySoft Payment Sandbox | Probar el flujo de pago sin dinero real | API de la pasarela ([ADR-007](./decisions/ADR-007-payment-sandbox.md)) |

---

## Contenedores

Las piezas que se despliegan. La plataforma es un **monolito modular** ([ADR-001](./decisions/ADR-001-modular-monolith.md)): una sola base de código que corre como tres procesos.

```
 ┌───────────────────────── Clientes ─────────────────────────┐
 │  App de Expo: mercaderistas y asesores en campo            │
 │  (catálogo sin internet, Mi ruta, planilla)                │
 │  Web: sitio público, web del cliente (cotizaciones y chat) │
 │  y panel interno (mercadeo, compras, atención, admin.)     │
 └──────────────┬───────────────────────────┬─────────────────┘
          HTTPS │ REST                      │ conexión en tiempo real
                ▼                           ▼
 ┌──────────────────────┐        ┌──────────────────────┐
 │         API          │        │     Tiempo real      │
 │  peticiones de los   │        │  chat de cotización, │
 │  usuarios            │        │  stock y avisos      │
 └──────────┬───────────┘        └──────────┬───────────┘
            │                               │
            │        ┌──────────────────────┴───┐
            │        │          Worker          │
            │        │  entrega eventos Outbox, │
            │        │  vence reservas, purgas, │
            │        │  importaciones, correos  │
            │        └────────────┬─────────────┘
            ▼                     ▼
 ┌──────────────────────────────────────────────┐   ┌─────────────────────┐
 │               PostgreSQL 18                  │   │ Almacén de archivos │
 │  tablas de cada módulo + tabla de salida     │   │ imágenes y          │
 │  de eventos (Outbox)                         │   │ documentos          │
 └──────────────────────────────────────────────┘   └─────────────────────┘
```

| Contenedor | Qué hace | Tecnología |
|------------|----------|------------|
| API | Atiende las peticiones de todos los clientes: catálogo, cotizaciones, compras, mercadeo, cuentas | Java + Spring ([ADR-003](./decisions/ADR-003-java-spring.md)) |
| Tiempo real | Mantiene las conexiones abiertas para el chat, los cambios de stock y los avisos dentro de la plataforma | Java + Spring; WebSocket con STOMP ([ADR-010](./decisions/ADR-010-realtime-websocket-stomp.md)) |
| Worker | Entrega los eventos guardados en el Outbox, vence las reservas de stock, purga datos vencidos, procesa importaciones y envía correos | Java + Spring |
| Base de datos | Guarda los datos de todos los módulos | PostgreSQL 18 ([ADR-004](./decisions/ADR-004-postgresql-18.md)) |
| Almacén de archivos | Guarda las imágenes del catálogo y los documentos | RustFS, compatible con S3 ([ADR-011](./decisions/ADR-011-file-storage.md), [ADR-014](./decisions/ADR-014-infrastructure.md)) |
| App | Mercaderistas y asesores en campo; catálogo sin internet | Expo (React Native) ([ADR-013](./decisions/ADR-013-frontend.md), [ADR-009](./decisions/ADR-009-offline-catalog.md)) |
| Web | Sitio público, web del cliente y panel interno | React + Vite ([ADR-013](./decisions/ADR-013-frontend.md)) |

---

## Módulos

Los once contextos del [mapa del dominio](../02-domain/domain-map.md) son módulos dentro del mismo código, más `realtime`, que es técnico: lleva los avisos al proceso de tiempo real ([ADR-016](./decisions/ADR-016-realtime-event-delivery.md)). Cada módulo corre en los procesos que necesita. La columna **Forma** dice cómo se ordena el módulo por dentro: hexagonal donde hay reglas y capas simples donde casi solo se guarda y consulta ([ADR-018](./decisions/ADR-018-module-internal-structure.md)).

| Módulo | Forma | API | Tiempo real | Worker |
|--------|-------|:---:|:-----------:|:------:|
| `catalog` | Hexagonal | ✓ | ✓ stock | ✓ actualizar desde el ERP |
| `quotes` | Hexagonal | ✓ | ✓ chat | ✓ vencer reservas |
| `customers` | Capas simples | ✓ | | ✓ actualizar desde el ERP |
| `merchandising` | Hexagonal | ✓ | | ✓ recordatorios |
| `purchasing` | Hexagonal | ✓ | | |
| `customer_service` | Capas simples | ✓ | | |
| `security` | Capas simples | ✓ | ✓ validar la conexión | ✓ purgas |
| `erp_integration` | Hexagonal | ✓ subir reportes | | ✓ procesar importaciones |
| `notifications` | Capas simples | ✓ leer avisos | ✓ avisos al instante | ✓ enviar correos |
| `storage` | Capas simples | ✓ subir y descargar | | |
| `locations` | Capas simples | ✓ consultar y cambiar la cobertura | | |
| `realtime` | Capas simples (técnico, sin dominio) | ✓ avisar con `NOTIFY` | ✓ `/ws`, `LISTEN` y las rutas de cada tipo | ✓ avisar con `NOTIFY` |

---

## Cómo se comunican

| Entre | Cómo | Regla |
|-------|------|-------|
| Cliente → plataforma | HTTPS con REST | Solo HTTPS (`RNF-SEG-06`) |
| Cliente ↔ tiempo real | WebSocket con STOMP | El token de acceso viaja en el `CONNECT` de STOMP, nunca en la URL ([ADR-010](./decisions/ADR-010-realtime-websocket-stomp.md)) |
| Módulo → módulo, consulta | Interfaz pública del módulo | Ningún módulo lee las tablas de otro (`RNF-MAN-01`) |
| Módulo → módulo, aviso | Eventos de dominio: Observer o Outbox | [ADR-002](./decisions/ADR-002-module-events-observer-outbox.md) |
| API o worker → tiempo real | `NOTIFY` de PostgreSQL en el canal `realtime`, después de confirmar la transacción | Mensajes cortos con identificadores; el tiempo real escucha con `LISTEN` ([ADR-016](./decisions/ADR-016-realtime-event-delivery.md)) |
| Worker → servicios externos | Correo y ERP | Reintenta si fallan |

---

## Capacidades transversales

Lo que aplica a todos los módulos.

| Capacidad | Dónde vive | Referencia |
|-----------|------------|------------|
| Autenticación y permisos | Módulo `security` | [ADR-006](./decisions/ADR-006-authentication.md), [security-rules.md](../00-governance/security-rules.md) |
| Auditoría de acciones sensibles | Módulo `security` | `RNF-AUD-01` |
| Notificaciones | Módulo `notifications` | `HU-NOT-001` |
| Archivos con versiones | Módulo `storage` | `HU-STO-001` |
| Identificadores | Convención de todo el modelo | [ADR-005](./decisions/ADR-005-identifiers-uuidv7.md) |
| Idioma | Convención de todo el proyecto | [ADR-008](./decisions/ADR-008-language.md) |

---

## Decisiones pendientes

- **Despliegue:** decidido en el [ADR-014](./decisions/ADR-014-infrastructure.md); falta el plan del VPS, los respaldos y el dominio (ver [deployment.md](./deployment.md)).
- **Repositorio del código:** decidido en el [ADR-017](./decisions/ADR-017-code-repository.md): monorepo con el backend, la web y la app, aparte de la documentación.
- **Asesor:** si responde las cotizaciones y el chat desde la web, desde la app o desde ambas (por confirmar).
