# Vista general de la arquitectura — Plataforma Distrialdana

> Cómo está armada la plataforma: quién la usa, qué procesos corren, qué módulos tiene y con qué sistemas habla.
>
> **Estado:** borrador. Sale de los [ADR](./README.md#decisiones-registradas) aceptados y del [mapa del dominio](../02-domain/domain-map.md).

---

## Contexto del sistema

Quién usa la plataforma y con qué sistemas externos se conecta.

```
   Cliente (tendero)      Asesor / mercaderista      Personal interno         Visitante
   app del tendero        tablet, también            coordinación, compras,   sitio público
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
| Servicio de correo | Notificaciones por correo y códigos de verificación | Proveedor (por confirmar) |
| Google | Inicio de sesión con cuenta de Google | OAuth 2.0 |
| CapySoft Payment Sandbox | Probar el flujo de pago sin dinero real | API de la pasarela ([ADR-007](./decisions/ADR-007-payment-sandbox.md)) |

---

## Contenedores

Las piezas que se despliegan. La plataforma es un **monolito modular** ([ADR-001](./decisions/ADR-001-modular-monolith.md)): una sola base de código que corre como tres procesos.

```
 ┌───────────────────────── Clientes ─────────────────────────┐
 │  Sitio público   App del tendero   Catálogo para asesores   │
 │                                    (copia sin internet)     │
 │  Panel interno: mercadeo, compras, atención, administración │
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
| Tiempo real | Mantiene las conexiones abiertas para el chat, los cambios de stock y los avisos dentro de la plataforma | Java + Spring; protocolo (por confirmar) |
| Worker | Entrega los eventos guardados en el Outbox, vence las reservas de stock, purga datos vencidos, procesa importaciones y envía correos | Java + Spring |
| Base de datos | Guarda los datos de todos los módulos | PostgreSQL 18 ([ADR-004](./decisions/ADR-004-postgresql-18.md)) |
| Almacén de archivos | Guarda las imágenes del catálogo y los documentos | (por confirmar) |
| Clientes | Lo que ven los usuarios | (por confirmar) |

---

## Módulos

Los diez contextos del [mapa del dominio](../02-domain/domain-map.md) son módulos dentro del mismo código. Cada módulo corre en los procesos que necesita.

| Módulo | API | Tiempo real | Worker |
|--------|:---:|:-----------:|:------:|
| `catalog` | ✓ | ✓ stock | ✓ actualizar desde el ERP |
| `quotes` | ✓ | ✓ chat | ✓ vencer reservas |
| `customers` | ✓ | | ✓ actualizar desde el ERP |
| `merchandising` | ✓ | | ✓ recordatorios |
| `purchasing` | ✓ | | |
| `customer_service` | ✓ | | |
| `security` | ✓ | ✓ validar la conexión | ✓ purgas |
| `erp_integration` | ✓ subir reportes | | ✓ procesar importaciones |
| `notifications` | ✓ leer avisos | ✓ avisos al instante | ✓ enviar correos |
| `storage` | ✓ subir y descargar | | |

---

## Cómo se comunican

| Entre | Cómo | Regla |
|-------|------|-------|
| Cliente → plataforma | HTTPS con REST | Solo HTTPS (`RNF-SEG-06`) |
| Cliente ↔ tiempo real | Conexión abierta | Se autentica con el mismo token de acceso (por confirmar el protocolo) |
| Módulo → módulo, consulta | Interfaz pública del módulo | Ningún módulo lee las tablas de otro (`RNF-MAN-01`) |
| Módulo → módulo, aviso | Eventos de dominio: Observer o Outbox | [ADR-002](./decisions/ADR-002-module-events-observer-outbox.md) |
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

Estas piezas aparecen en el diagrama pero todavía no tienen ADR:

- **Catálogo sin internet:** cómo se guarda la copia en el dispositivo y cómo se actualiza (por confirmar).
- **Tiempo real:** protocolo de la conexión abierta (por confirmar).
- **Almacén de archivos:** dónde se guardan las imágenes y documentos (por confirmar).
- **Reservas de stock:** cómo se vencen y cómo se evita que dos clientes aparten la misma última caja (por confirmar).
- **Clientes:** tecnología del frontend y si la app del tendero es instalable o web (por confirmar).
- **Despliegue:** dónde corren los procesos (ver `deployment.md`, pendiente).
