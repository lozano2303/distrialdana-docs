# Changelog — 02-domain

Cambios de la carpeta `02-domain`.
Formato basado en [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/); las entradas más recientes van arriba.

## [Sin publicar]

### Cambiado

- 2026-12-17 — `entities-and-rules.md` y `domain-events.md`: los 15 minutos para cancelar cuentan desde el primer mensaje del asesor sin contestar; la posible orden falsa suma una incidencia una sola vez.
- 2026-12-17 — `domain-events.md`: `QuoteMessageSent` lo entrega el tiempo real; el aviso sale con `QuoteMessagesUnread`, a 1 minuto sin leer y uno por conversación.
- 2026-12-16 — `entities-and-rules.md` y `domain-events.md`: ajustar exige el carrito vacío y pasa las cajas apartadas al carrito en vez de liberarlas; avisa al asesor que la tomó.
- 2026-12-16 — `entities-and-rules.md` y `domain-events.md`: el segundo recordatorio les llega a los administradores de la agencia; las 2 horas del asesor corren hasta que tenga precios, aunque la tomen.
- 2026-12-14 — `entities-and-rules.md`: la solicitud se envía completa, el tope por presentación cuenta las cotizaciones abiertas y hay un límite de cancelaciones al día (HU-QUO-002 y 006).
- 2026-12-14 — `domain-events.md`: `StockReservationExpired` solo lo escucha el tiempo real; el dueño del carrito lo sabe por la hora de vencimiento.
- 2026-12-12 — `entities-and-rules.md`: stock por agencia y un carrito por cuenta para una sucursal. `domain-events.md`: `StockReserved` y `StockReservationExpired` pasan a Catálogo, que es quien aparta, y vencer no avisa en la campana.
- 2026-12-11 — `entities-and-rules.md` y `domain-events.md`: actualizar el negocio con revisión, deshabilitar una sucursal y la diferencia entre suspender la cuenta y las reservas (HU-CUS-005 a HU-CUS-007).
- 2026-12-10 — `entities-and-rules.md`: cartera por persona; ordena lo que ve cada asesor y mercaderista, no lo limita (Q-069).
- 2026-12-09 — `domain-events.md`: `SessionClosedAfterFailedReauth`, la sesión que se cierra cuando un intento fallido de confirmar la contraseña bloquea la cuenta (HU-SEC-004 CA6).
- 2026-12-07 — `entities-and-rules.md`: la plataforma es una fuente más; lo que el cliente dio en su registro aprobado no lo pisa el ERP. Reglas de la importación ampliadas.
- 2026-12-07 — `domain-events.md`: `ErpImportFailed` avisa a quien subió el reporte; `ErpImportCompleted` lo escucha mercadeo cuando exista.
- 2026-12-07 — `entities-and-rules.md`: el personal de cada agencia en Ubicaciones (una agencia por persona; quien no tiene agencia recibe los avisos de todas) y los avisos al personal de un registro nuevo, una verificación rápida y un cliente nuevo para cartera; una agencia con personal no se desactiva. `domain-events.md`: a quién avisan `BusinessRegistrationSubmitted`, `QuickReviewRequested` y `NewCustomerSentToCredit` (Q-054).
- 2026-12-05 — `domain-events.md`: `BusinessRegistrationRejected` también sale al retirar un registro aprobado.
- 2026-12-05 — `entities-and-rules.md`, `domain-map.md` y `domain-events.md`: el cliente registra su negocio desde cero sin ver nada del ERP; el personal lo cruza por dentro y lo aprueba con un solo botón, cartera crea los clientes nuevos, los cambios salen en una lista para el ERP y una sola cuenta por NIT con sus sucursales. Cinco eventos del registro (Q-017).
- 2026-11-30 — `entities-and-rules.md`: quién administra el catálogo, presentaciones a mano hasta que exista la importación del ERP, el stock solo del ERP y el producto como raíz de sus presentaciones. `domain-events.md`: cuándo se publica `ProductDeactivated`.
- 2026-11-30 — `entities-and-rules.md`: un producto sale solo con toda su cadena activa; nombre de respaldo mientras se responde Q-033.
- 2026-11-27 — `entities-and-rules.md` y `domain-events.md`: la cuenta bloqueada y la contraseña cambiada van también por correo, con reintentos.
- 2026-11-27 — `domain-events.md`: eventos nuevos `PasswordChanged` y `UserRolesChanged`; `AccountLocked` ya avisa hasta cuándo.
- 2026-11-26 — `entities-and-rules.md`: reglas de Ubicaciones ya implementadas (todo el país del DANE, agencias creadas por el administrador, cómo se cambia la sede principal y cómo se desactiva una agencia). `domain-events.md`: `AgencyCoverageChanged` va uno por municipio y también cuando entra o sale de la cobertura.
- 2026-11-23 — `entities-and-rules.md`: Compras enlaza la versión local en uso y las preguntas Q-047 a Q-049.
- 2026-11-23 — `entities-and-rules.md` y `domain-map.md`: Compras maneja los gastos de la empresa; no usa el catálogo y un proveedor no es un aliado (por confirmar, Q-046). Decía "por confirmar si Compras usa el Catálogo".
- 2026-11-21 — `domain-map.md`: el precio existe solo en la cotización y el usuario se vincula a un cliente del ERP; decían "por confirmar" (DD-013, DD-014).
- 2026-11-21 — `entities-and-rules.md`: sin sesión, el catálogo muestra solo si una presentación está agotada; las cajas disponibles, solo con sesión (hallazgo de la auditoría).
- 2026-11-20 — Recursos humanos es un rol propio (`human_resources`): se quitan los "por confirmar" en reglas y mapa del dominio, y los avisos de PQRSF y postulaciones van a recursos humanos.
- 2026-11-20 — Compras: correo a tesorería en el momento de la firma, rol de tesorería y consecutivo único por año de cuatro dígitos para el código de la orden.
- 2026-11-20 — Compras: la firma pasa a aprobación electrónica sin imagen (ADR-015), una orden firmada no se edita, correo a tesorería al firmar un lote y código de la orden con iniciales, año en dos dígitos y consecutivo. `PurchaseOrderApproved` también programa el correo a tesorería.
- 2026-11-20 — `entities-and-rules.md`: el primer asesor de la agencia que toma la solicitud la atiende; precio por caja en cada cotización, sin lista de precios; subtotal, IVA y total; plazos del cliente en una cotización cotizada (1 hora y 2 horas); el estado del pedido lo maneja la plataforma. `domain-events.md`: `QuoteTaken`, `QuoteOfferOverdue` y `QuoteOfferExpired`. `domain-map.md`: se resuelve dónde vive el precio.
- 2026-11-20 — Nuevo contexto Ubicaciones (`locations`), compartido: departamentos, municipios, agencias y cobertura. La Agencia sale de Clientes. `domain-map.md`, `entities-and-rules.md` y `domain-events.md` (evento `AgencyCoverageChanged`) pasan a once contextos. Se actualiza lo pendiente del stock: cuál manda con el ERP.
- 2026-11-20 — `entities-and-rules.md`: reserva de 5 minutos que se reinicia con cada cambio del carrito y pasa a en revisión al solicitar; plazos del asesor en horario laboral (15 minutos, 1 hora y 2 horas); cancelación por inactividad del cliente o posible orden falsa; medidas contra el acaparamiento de stock y contador de abuso en Clientes. `domain-events.md`: `QuoteReviewOverdue`, `QuoteReviewExpired`, `CustomerReservationsSuspended` y `CustomerReservationsRestored`; `QuoteCancelled` también por el asesor.
- 2026-11-20 — `entities-and-rules.md` y `domain-map.md`: Atención al cliente sin ZIP, archivos personales borrados a los 90 días con registro conservado, y consulta desde el panel de recursos humanos o de administración. La PQRSF y la postulación exigen cuenta con correo verificado; el contacto sigue sin cuenta, con límite por IP y verificación contra bots.
- 2026-11-19 — `entities-and-rules.md`: propuesta del ciclo de vida del pedido (confirmado, en alistamiento, despachado, entregado, cancelado y rechazado en la entrega) y sus reglas.
- 2026-11-19 — `domain-events.md`: eventos del ciclo del pedido.
- 2026-11-19 — `domain-map.md`: se agregan los contextos Notificaciones (`notifications`) y Archivos (`storage`); quedan diez.
- 2026-11-19 — `entities-and-rules.md`: catálogo público, catálogo para asesores sin internet, reserva temporal de stock y bloqueo al superar lo disponible; reglas de Notificaciones y Archivos.
- 2026-11-19 — `domain-events.md`: eventos `StockReserved`, `StockReservationExpired`, `QuoteMessageSent` y `FileVersionCreated`; Notificaciones como módulo que escucha a los demás.
- 2026-11-19 — `entities-and-rules.md`: se agregan Clientes, Mercadeo, Compras, Atención al cliente, Seguridad e Integración con el ERP.
- 2026-11-19 — `domain-map.md`: el precio sale de la lista de precios de cada cliente, según el prototipo.

### Agregado

- 2026-11-19 — `domain-events.md` (borrador): eventos de los ocho contextos, con quién los publica, quién los escucha y para qué.
- 2026-11-19 — `entities-and-rules.md` (borrador): entidades, ciclo de vida de la cotización y reglas de Catálogo y Cotizaciones.
- 2026-11-19 — `domain-map.md` (borrador): ocho contextos del negocio, uno por módulo del monolito, y sus relaciones.
- 2026-11-19 — `README.md` de la sección.
- 2026-11-19 — Este `CHANGELOG.md`.
