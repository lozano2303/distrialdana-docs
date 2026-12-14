# Changelog — 05-architecture

Cambios de la carpeta `05-architecture`.
Formato basado en [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/); las entradas más recientes van arriba.

## [Sin publicar]

### Cambiado

- 2026-12-14 — `ADR-012`: se mira si quedan cajas antes de bloquear el stock.
- 2026-12-14 — `ADR-016`: los avisos del stock y del carrito, cuándo salen y qué hay que medir. `ADR-012`: los eventos de las reservas salen como avisos, sin Outbox.
- 2026-12-14 — `ADR-012`: al cambiar de agencia solo se bloquea la nueva, cuánto se espera por un bloqueo y cuándo se revisa todo el carrito. `ADR-018`: `quotes` hexagonal y `catalog` hexagonal solo en las reservas.
- 2026-12-12 — `ADR-012`: el stock y las reservas van por agencia, y el orden de bloqueo.
- 2026-12-09 — `ADR-006`: el WebSocket se cierra con `4004` cuando la cuenta se suspende o se desactiva, para avisarlo distinto.
- 2026-12-07 — `ADR-006`: actualización: la sesión se revisa en cada petición (en memoria hasta 30 segundos), el WebSocket se cierra con `4003`, cerrar otras sesiones exige reautenticación y se descarta la "sesión principal"; "No fui yo" queda para la siguiente entrega.
- 2026-12-07 — `ADR-018`: actualización: `erp_integration` es el primer módulo hexagonal (paquete `erp`), con jMolecules, ArchUnit en modo `LENIENT` y la cobertura de `domain/`.
- 2026-12-04 — `ADR-009`: si fallan imágenes, el catálogo nuevo igual queda en uso y Descargas dice cuántas faltan.
- 2026-12-04 — `ADR-009`: actualización con cómo se construye el catálogo sin internet: cambios por `updated_at` con 2 minutos de margen, copia nueva que reemplaza a la vigente al terminar, solo las imágenes que se usan, la app lee siempre la copia descargada y entra sin internet con el último perfil.
- 2026-12-04 — `ADR-014`: enlace a ADR-019 por la herramienta de carga.
- 2026-12-02 — `ADR-018`: actualización tras la revisión técnica: `catalog` va en capas simples mientras solo guarda y consulta, y sube a hexagonal con las reservas (ADR-012); jMolecules, ArchUnit y la cobertura de `domain/` llegan con el primer módulo hexagonal.
- 2026-12-02 — `deployment.md`: los límites por IP cuentan la IP del visitante; Caddy solo confía en Cloudflare y la API solo en Caddy.
- 2026-12-01 — `ADR-014`: actualización con la segunda prueba de carga: el KVM 4 cumple el pico con margen y el KVM 8 queda de respaldo.
- 2026-11-30 — `ADR-014`: actualización con el resultado de la prueba de carga (el KVM 2 no alcanza, se recomienda el KVM 4). `deployment.md`: plan recomendado KVM 4.
- 2026-11-28 — ADR-008: registros y mensajes de la API en español; código en inglés (TD-014).
- 2026-11-27 — `ADR-010` y `ADR-016`: sección "Cómo quedó" (`/ws`, el `CONNECT` con el token, el cierre al vencer, sin CSRF de STOMP; `pg_notify` dentro de la transacción, el listener y las rutas por tipo). `overview.md`: el módulo técnico `realtime`.
- 2026-11-27 — `ADR-002`: "Los correos de Security": los códigos siguen fuera de la cola de correos, y por qué.
- 2026-11-27 — `ADR-002`: sección nueva "Cómo quedó el Outbox" (registro de publicaciones de Spring Modulith, reenvío y limpieza en el worker, `eventId`) y TD-005 decidido.
- 2026-11-27 — `ADR-011`: RustFS en lugar de MinIO, que dejó de publicar su imagen (sección nueva con las alternativas), y los tamaños de TD-013. `ADR-014`, `ADR-018`, `deployment.md` y `overview.md`: RustFS.
- 2026-11-25 — ADR-017: el monorepo se llama `distrialdana` y usa Maven para el backend y espacios de trabajo de pnpm para la web, la app y `packages/`. ADR-018: el paquete base `co.distrialdana` queda confirmado.
- 2026-11-23 — ADR-015: la versión local firma con imagen dibujada; si se mantiene se decide en Q-047.
- 2026-11-21 — `README.md`: ADR-018 registrado (18 aceptadas). `overview.md`: columna con la forma de cada módulo.
- 2026-11-21 — ADR-004: la separación por módulo ya está decidida (un schema por módulo); decía "por confirmar" (DD-012).
- 2026-11-21 — ADR-001, ADR-003, ADR-011, ADR-012 y ADR-013: se cambian los "por confirmar" que ya se decidieron por la decisión y su enlace: carpeta 09 que no aplica, versiones de Java y Spring Boot, MinIO, reserva de 5 minutos desde el carrito y monorepo (DD-004 a DD-008).
- 2026-11-21 — `deployment.md`: respaldos en Cloudflare R2 con sus metas, y enlaces a 10-devops y 13-operations.
- 2026-11-20 — `deployment.md`: enlace a los escenarios y metas de carga de 11-quality.
- 2026-11-20 — `README.md`, `overview.md` y `deployment.md`: ADR-017 registrado (17 aceptadas); el monorepo deja de estar pendiente; el entorno de pruebas pasa a llamarse QA, en local con los límites del VPS.
- 2026-11-20 — `overview.md`: módulo `locations` en la tabla de módulos; once contextos.
- 2026-11-20 — `deployment.md` y `overview.md`: proveedor de correo probable, Google por SMTP (por confirmar si Gmail gratuita o Google Workspace).
- 2026-11-20 — `overview.md`: contenedores y comunicación con las tecnologías de los ADR-009 a ADR-013; quedan pendientes el despliegue, el monorepo y desde dónde responde el asesor.

### Agregado

- 2026-12-07 — `ADR-020`: leer los reportes del ERP en Excel con fastexcel-reader.
- 2026-12-04 — `ADR-019`: pruebas de carga con k6 y concurrencia exacta con JUnit 5, frente a Gatling, JMeter y Locust.
- 2026-11-21 — `ADR-018-module-internal-structure.md`: estructura interna de los módulos. Hexagonal en `quotes`, `catalog`, `purchasing`, `merchandising` y `erp_integration`; capas simples en los demás; cuándo un módulo sube a hexagonal; límites verificados con Spring Modulith, jMolecules y ArchUnit.
- 2026-11-20 — `ADR-017-code-repository.md`: el código va en un monorepo propio (backend, web y app), aparte de la documentación, con `main` como única rama permanente y tags `vX.Y.Z` para las versiones.
- 2026-11-20 — ADR-016: entrega de eventos al tiempo real con `LISTEN` / `NOTIFY` de PostgreSQL. `overview.md`: la comunicación entre la API o el worker y el tiempo real. `README.md`: 16 aceptadas.
- 2026-11-20 — ADR-015: aprobación electrónica de las órdenes de compra, sin imagen de firma. Reemplaza la fila de firmas del ADR-011. `README.md`: 15 aceptadas.
- 2026-11-20 — ADR-014: infraestructura en un VPS de Hostinger con Docker Compose, Cloudflare (plan gratuito) delante, Caddy como proxy inverso y MinIO como almacén de archivos. Plan inicial sugerido KVM 2, a confirmar con pruebas de carga locales con k6; el entorno de pruebas es local.
- 2026-11-20 — `deployment.md` (borrador): dónde corre, piezas y copias de cada una, diagrama, entornos, requisitos de la infraestructura y lo que falta confirmar.
- 2026-11-20 — ADR-009 a ADR-013: catálogo sin internet en Expo, tiempo real con WebSocket y STOMP, archivos en almacenamiento compatible con S3, reservas con bloqueo pesimista, y frontend mixto: app de Expo para el personal de campo y web para el cliente, el público y el personal interno. Las imágenes del catálogo van en WebP, y el archivo de una imagen vieja se borra a los 45 días, conservando su registro. Las hojas de vida y los soportes de PQRSF se borran a los 90 días; no se aceptan ZIP.
- 2026-11-19 — `overview.md` (borrador): contexto del sistema, contenedores, módulos por proceso, comunicación, capacidades transversales y decisiones pendientes.
- 2026-11-19 — ADR-001 a ADR-008: monolito modular, Observer y Outbox, Java con Spring, PostgreSQL 18, identificadores, autenticación, pasarela de pruebas e idioma.
- 2026-11-19 — `decisions/_template-adr.md`: plantilla de ADR.
- 2026-11-19 — `README.md` de la sección, con la tabla de decisiones.
- 2026-11-19 — Este `CHANGELOG.md`.
