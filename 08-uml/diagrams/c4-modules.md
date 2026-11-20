# Módulos y sus eventos

> Los 11 módulos del monolito y qué eventos se mandan entre ellos. Ningún módulo lee las tablas de otro: consulta su interfaz pública o escucha sus eventos ([ADR-002](../../05-architecture/decisions/ADR-002-module-events-observer-outbox.md)).
>
> **Sale de:** [domain-map.md](../../02-domain/domain-map.md), [domain-events.md](../../02-domain/domain-events.md) y [overview.md](../../05-architecture/overview.md#módulos).

---

## Quién avisa a quién

Cada flecha es uno o varios eventos de dominio. No se dibujan los que van a Notificaciones: casi todos los módulos le avisan y la tabla de abajo los resume.

```mermaid
flowchart LR
    erp["erp_integration"]
    cat["catalog"]
    cus["customers"]
    quo["quotes"]
    mer["merchandising"]
    pur["purchasing"]
    ser["customer_service"]
    sec["security"]
    loc["locations"]
    sto["storage"]
    noti["notifications"]

    erp -->|ErpImportCompleted| cat
    erp -->|ErpImportCompleted| cus
    erp -->|ErpImportCompleted| mer

    quo -->|"StockReserved, StockReservationExpired,<br/>QuoteCancelled, QuoteReturnedToCart,<br/>QuoteReviewExpired, QuoteOfferExpired"| cat
    quo -->|"OrderPlaced, OrderCancelled,<br/>OrderRejectedAtDelivery"| cat
    quo -->|"QuoteCancelled, OrderDelivered,<br/>OrderRejectedAtDelivery"| cus
    quo -.->|"OrderPlaced (por confirmar)"| erp

    cat -->|"StockUpdated, ProductDeactivated"| quo
    cus -->|"CustomerReservationsSuspended,<br/>CustomerReservationsRestored"| quo
    cus -->|"CustomerDeactivated, CustomerReactivated"| quo
    cus -->|"CustomerDeactivated, CustomerReactivated"| mer

    loc -->|AgencyCoverageChanged| cus
    loc -->|AgencyCoverageChanged| mer
    sec -->|UserRegistered| cus
    sto -->|FileVersionCreated| cat

    classDef core fill:#1e40af,stroke:#0f172a,color:#ffffff
    classDef support fill:#0f766e,stroke:#0f172a,color:#ffffff
    classDef generic fill:#e5e7eb,stroke:#4b5563,color:#111827
    class quo,cat core
    class cus,mer,pur,ser support
    class sec,erp,noti,sto,loc generic
```

---

## A Notificaciones

| Módulo | Eventos que avisan a alguien |
|--------|------------------------------|
| `quotes` | Solicitud nueva, tomada, con precios, mensaje en el chat, recordatorios y vencimientos, pedido y sus cambios, cancelaciones |
| `customers` | Reservas suspendidas (aviso al administrador) |
| `merchandising` | Planilla aprobada |
| `purchasing` | Orden creada, aprobada (y correo a tesorería), anulada |
| `customer_service` | PQRSF y postulación recibidas (aviso a recursos humanos) |
| `security` | Cuenta bloqueada (por confirmar) |
| `erp_integration` | Importación con errores |

---

| Pieza | Nota |
|-------|------|
| Colores | Azul: principal. Verde: de apoyo. Gris: genérico. La clasificación está en [domain-map.md](../../02-domain/domain-map.md) |
| Observer u Outbox | Observer para lo inmediato dentro del proceso; Outbox cuando la reacción no se puede perder: se guarda en la misma transacción y la entrega el worker. Cuál usa cada evento (por confirmar) ([ADR-002](../../05-architecture/decisions/ADR-002-module-events-observer-outbox.md)) |
| `purchasing` y `customer_service` | No avisan a otros módulos de negocio, solo a Notificaciones |
| Flecha punteada | Pendiente de decidir con la gerencia |
