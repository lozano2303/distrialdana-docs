# C4 nivel 2 — Contenedores

> Las piezas que se despliegan y cómo se hablan. Una sola base de código que corre como tres procesos ([ADR-001](../../05-architecture/decisions/ADR-001-modular-monolith.md)).
>
> **Sale de:** [overview.md](../../05-architecture/overview.md#contenedores), [deployment.md](../../05-architecture/deployment.md), [ADR-014](../../05-architecture/decisions/ADR-014-infrastructure.md) y [ADR-016](../../05-architecture/decisions/ADR-016-realtime-event-delivery.md).

---

```mermaid
flowchart TB
    subgraph clients["Clientes"]
        web["Web<br/><small>React + Vite<br/>sitio público, web del cliente, panel interno</small>"]
        app["App de campo<br/><small>Expo<br/>catálogo sin internet, Mi ruta, planilla</small>"]
    end

    edge["Cloudflare + Caddy<br/><small>protección, TLS y proxy</small>"]

    subgraph monolith["Monolito modular · Java + Spring"]
        api["API<br/><small>REST /api/v1</small>"]
        rt["Tiempo real<br/><small>WebSocket + STOMP</small>"]
        worker["Worker<br/><small>Outbox, vencimientos, purgas,<br/>importaciones, correos</small>"]
    end

    db[("PostgreSQL 18<br/><small>un schema por módulo<br/>+ tabla Outbox</small>")]
    files[("RustFS<br/><small>imágenes y documentos</small>")]

    erp["ERP"]
    mail["Correo SMTP"]
    google["Google"]
    pay["Pasarela de prueba"]

    web -->|HTTPS REST| edge
    app -->|HTTPS REST| edge
    web -.->|WebSocket STOMP| edge
    app -.->|WebSocket STOMP| edge
    edge --> api
    edge -.-> rt

    api -->|lee y escribe| db
    worker -->|lee y escribe| db
    rt -->|valida la sesión| db
    api -->|NOTIFY realtime| db
    worker -->|NOTIFY realtime| db
    db -.->|LISTEN realtime| rt

    api -->|enlaces firmados| files
    worker -->|lee reportes, genera PDF, purga| files

    worker -->|envía y reintenta| mail
    worker -.->|"conexión directa<br/>(por confirmar)"| erp
    api -->|valida token de identidad| google
    api -->|inicia el pago| pay
    pay -->|aviso de pago| api

    classDef container fill:#1e40af,stroke:#0f172a,color:#ffffff
    classDef store fill:#0f766e,stroke:#0f172a,color:#ffffff
    classDef external fill:#e5e7eb,stroke:#4b5563,color:#111827
    class web,app,api,rt,worker,edge container
    class db,files store
    class erp,mail,google,pay external
```

---

| Regla | Dónde se decide |
|-------|-----------------|
| Se escribe siempre por REST; el tiempo real solo avisa | [realtime.md](../../07-api/realtime.md) |
| El token viaja en el `CONNECT` de STOMP, nunca en la URL | [ADR-010](../../05-architecture/decisions/ADR-010-realtime-websocket-stomp.md) |
| La API y el worker avisan al tiempo real con `NOTIFY` después de confirmar la transacción | [ADR-016](../../05-architecture/decisions/ADR-016-realtime-event-delivery.md) |
| Los archivos privados se descargan con enlace firmado; la API no los sirve | [ADR-011](../../05-architecture/decisions/ADR-011-file-storage.md) |
| Las migraciones corren en un contenedor aparte con su propio usuario | [migration-strategy.md](../../06-data/migration-strategy.md) |
