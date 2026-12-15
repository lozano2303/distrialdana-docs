# Changelog — 08-uml

Cambios de la carpeta `08-uml`.
Formato basado en [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/); las entradas más recientes van arriba.

## [Sin publicar]

### Cambiado

- 2026-12-15 — `seq-quote-flow.md`: la solicitud nueva llega a los asesores por `/user/queue/quote-requests`.
- 2026-12-14 — `seq-quote-flow.md` y `state-quote.md`: la solicitud renueva la reserva antes de enviarse, y el límite de cancelaciones al día.
- 2026-12-14 — `seq-quote-flow.md` y `c4-modules.md`: a quién le llega cada aviso del carrito, y qué pasa al vencer.
- 2026-12-12 — `seq-quote-flow.md` y `c4-modules.md`: la reserva por agencia, y `StockReservationExpired` sale de Catálogo.
- 2026-12-07 — `seq-erp-import.md`: el worker carga en una transacción por la interfaz pública de cada módulo; 409 `already_imported`, reglas de rechazo y rescate de importaciones trabadas.
- 2026-12-05 — `uc-by-role.md`: "Registrar mi negocio" y los casos de uso de `billing` como cartera.
- 2026-11-27 — `c4-containers`, `seq-erp-import`, `seq-purchase-signing` y el índice: RustFS en lugar de MinIO.
- 2026-11-21 — `README.md`: el entidad-relación también se ve en el modelo completo de 06-data.
- 2026-11-21 — `diagrams/state-order.md`: los estados en alistamiento y despachado dicen qué evento publican.
- 2026-11-21 — `diagrams/c4-context.md`: el visitante ve del stock solo si una presentación está agotada.

### Agregado

- 2026-11-20 — `diagram-index.md`: constancia de validación con Mermaid CLI 12.2.0 (los 12 archivos y sus 20 diagramas válidos), historial de lo encontrado y cómo repetirla.
- 2026-11-20 — Diagramas de secuencia: `seq-login.md` (web y app de campo, renovación con rotación, conexión STOMP), `seq-quote-flow.md` (carrito y reserva, toma con un solo ganador, precios y confirmación), `seq-purchase-signing.md` (reautenticación, firma por lote, PDF y correo a tesorería, verificación) y `seq-erp-import.md` (subida, proceso en el worker y reparto a los módulos). Validan con Mermaid CLI.
- 2026-11-20 — Diagramas de estados: `state-quote.md` (en revisión sin tomar y tomada, plazos del asesor y del cliente, motivos de cancelación), `state-order.md` (propuesta con la solicitud de cancelación), `state-purchase-order.md` (quién anula en cada estado) y `state-pqrsf.md` (estados por confirmar). Validan con Mermaid CLI.
- 2026-11-20 — `diagrams/uc-by-role.md`: casos de uso por rol en seis diagramas (catálogo; cotizaciones del cliente; del asesor, la entrega y la plataforma; mercadeo y clientes; compras; atención al cliente y administración), cada uno con su historia de usuario. Validan con Mermaid CLI.
- 2026-11-20 — `diagrams/c4-context.md`, `c4-containers.md` y `c4-modules.md`: contexto con usuarios por rol y sistemas externos; contenedores con los tres procesos, `NOTIFY`/`LISTEN` y almacenes; los 11 módulos con los eventos entre ellos y lo que avisa cada uno a Notificaciones. Validan con Mermaid CLI.
- 2026-11-20 — `README.md` de la sección: diagramas en Mermaid dentro de Markdown, uno por archivo y cada uno con el documento del que sale; lo que se deja fuera a propósito (entidad-relación, componentes por módulo, clases).
- 2026-11-20 — `diagram-index.md`: registro de los diagramas previstos, convención de nombres y cómo se validan.
- 2026-11-20 — Este `CHANGELOG.md`.
