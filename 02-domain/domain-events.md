# Eventos del dominio — Plataforma Distrialdana

> Hechos del negocio que un módulo publica y que otros módulos necesitan conocer.
> Un evento ya pasó: se nombra en pasado y no se puede rechazar, solo reaccionar a él.
>
> **Estado:** borrador. Los eventos salen de las [reglas de cada contexto](./entities-and-rules.md), para los once contextos del mapa.
> Lo que falta confirmar va marcado **(por confirmar)**.

---

## Convenciones

- **Nombre en código:** en inglés y en pasado, como `QuoteRequested`. La descripción va en español.
- **Quién lo publica:** solo el módulo dueño del hecho. Ningún otro módulo publica eventos de un contexto ajeno.
- **Datos mínimos:** el identificador de lo que cambió, la fecha y quién lo hizo. Quien escucha consulta el resto por la interfaz pública del módulo, si lo necesita.
- **Reaccionar dos veces no hace daño:** quien escucha debe poder recibir el mismo evento más de una vez sin duplicar efectos.
- **Cómo viaja:** eventos dentro del mismo proceso (Observer) o guardados junto con el cambio y entregados después por el worker (Outbox). Cuál usa cada evento se decide en `05-architecture` (por confirmar).

---

## Catálogo (`catalog`)

| Evento | Código | Cuándo ocurre | Quién escucha | Para qué |
|--------|--------|---------------|---------------|----------|
| Stock actualizado | `StockUpdated` | La importación del ERP cambia las cajas de una presentación en una agencia | Tiempo real | Mostrar la disponibilidad correcta en el catálogo y en los carritos |
| Stock reservado | `StockReserved` | Cambia lo reservado de una presentación en una agencia: el cliente agrega, quita, vuelve a reservar o cambia de agencia | Tiempo real | Mostrar a los demás las cajas que quedan |
| Reserva vencida | `StockReservationExpired` | Pasan 5 minutos sin cambios en el carrito y el worker borra la reserva | Tiempo real | Mostrar a los demás las cajas liberadas. El dueño del carrito lo sabe por la hora de vencimiento, y no le llega un aviso a la campana |
| Producto desactivado | `ProductDeactivated` | El administrador desactiva un producto (no cuando se desactiva su marca, su aliado o su clasificación) | Cotizaciones | Mostrarlo como "Ya no está disponible" en los carritos que lo tienen; sus cajas se liberan con el siguiente cambio o al vencer |
---

## Cotizaciones (`quotes`)

| Evento | Código | Cuándo ocurre | Quién escucha | Para qué |
|--------|--------|---------------|---------------|----------|
| Cotización solicitada | `QuoteRequested` | El cliente envía el carrito | Notificaciones | Avisar a los asesores de la agencia del cliente |
| Cotización tomada | `QuoteTaken` | Un asesor toma la solicitud antes que los demás | Notificaciones | Quitarla de los pendientes de los demás asesores; avisar al cliente que un asesor la atiende |
| Cotización enviada con precios | `QuotePriced` | El asesor pone los precios | Notificaciones | Avisar al cliente |
| Mensaje en la cotización | `QuoteMessageSent` | El cliente o el asesor escriben en el chat | Tiempo real | Entregarlo a la otra persona si tiene el chat abierto |
| Mensajes sin leer | `QuoteMessagesUnread` | Un mensaje lleva 1 minuto sin leer y no hay otro avisado y sin leer en esa conversación | Notificaciones | Avisar a la otra persona, una vez por conversación ([quote-chat.md](../12-ux-ui/quote-chat.md#avisos)) |
| Pedido confirmado | `OrderPlaced` | El cliente confirma con forma de pago y entrega | Catálogo; Integración con el ERP; Notificaciones | Descontar el stock; enviar el pedido al ERP (por confirmar); avisar al asesor |
| Cancelación de pedido solicitada | `OrderCancellationRequested` | El cliente pide cancelar un pedido confirmado | Notificaciones | Avisar al asesor para que la apruebe o la rechace |
| Pedido cancelado | `OrderCancelled` | El asesor aprueba la cancelación | Catálogo; Notificaciones | Devolver las cajas al stock; avisar al cliente |
| Pedido en alistamiento | `OrderPreparationStarted` | La bodega empieza a separar la mercancía | Notificaciones | Avisar al cliente; desde aquí ya no se cancela |
| Pedido despachado | `OrderDispatched` | La mercancía sale a ruta | Notificaciones | Avisar al cliente |
| Pedido entregado | `OrderDelivered` | El cliente recibe la mercancía | Clientes | Dejar el historial del cliente al día |
| Pedido rechazado en la entrega | `OrderRejectedAtDelivery` | El cliente no recibe la mercancía | Catálogo; Clientes; Notificaciones | Devolver las cajas al stock cuando regresen; sumar al contador de rechazos del cliente; avisar al asesor |
| Cotización cancelada | `QuoteCancelled` | El cliente la cancela, o el asesor por inactividad del cliente o posible orden falsa | Catálogo; Clientes; Notificaciones | Liberar el stock reservado; sumar una incidencia `false_order` al contador de abuso, una sola vez, si el motivo es posible orden falsa; avisar al cliente si la canceló el asesor, o al asesor que la tomó si la canceló el cliente |
| Cotización sin atender | `QuoteReviewOverdue` | Pasan 15 minutos o 1 hora, en horario laboral, sin precios | Notificaciones | Recordar a los asesores de la agencia, o a quien la tomó; a la hora, también a los administradores de la agencia |
| Cotización vencida en revisión | `QuoteReviewExpired` | Pasan 2 horas, en horario laboral, sin precios, aunque alguien la haya tomado | Catálogo; Notificaciones | Liberar las cajas; avisar al cliente y a quien la tomó |
| Cotizada sin respuesta | `QuoteOfferOverdue` | Pasa 1 hora, en horario laboral, sin que el cliente responda una cotización cotizada | Notificaciones | Recordar al cliente |
| Cotizada vencida | `QuoteOfferExpired` | Pasan 2 horas, en horario laboral, sin que el cliente la confirme | Catálogo; Notificaciones | Liberar las cajas; avisar al cliente y al asesor |
| Cotización devuelta al carrito | `QuoteReturnedToCart` | El cliente pide ajustar cantidades, con el carrito vacío | Catálogo; Notificaciones | Pasar las cajas apartadas al carrito, sin liberarlas, con 5 minutos nuevos; avisar al asesor si la había tomado |

---

## Clientes (`customers`)

| Evento | Código | Cuándo ocurre | Quién escucha | Para qué |
|--------|--------|---------------|---------------|----------|
| Cliente desactivado | `CustomerDeactivated` | Un cliente pasa a inactivo en el ERP | Mercadeo; Cotizaciones | Avisar si está en una ruta; impedir que cotice (por confirmar) |
| Cliente reactivado | `CustomerReactivated` | Un cliente vuelve a estar activo | Mercadeo; Cotizaciones | Quitar los avisos y permitir que cotice |
| Reservas suspendidas | `CustomerReservationsSuspended` | El contador de abuso llega al límite | Cotizaciones; Notificaciones | Impedir que reserve; avisar al administrador |
| Reservas restablecidas | `CustomerReservationsRestored` | Un administrador revisa el caso y levanta la suspensión | Cotizaciones | Permitir que reserve otra vez |
| Negocio registrado | `BusinessRegistrationSubmitted` | Un cliente envía el registro de su negocio | Notificaciones | Avisar a los asesores comerciales y administradores de la agencia de cada sucursal, y a los que no tienen agencia ([Q-054](../15-project-control/open-questions.md#q-054)) |
| Verificación rápida pedida | `QuickReviewRequested` | Un cliente sin aprobar intenta comprar y pide la verificación rápida | Notificaciones | Avisar al instante a los mismos revisores, dentro de la plataforma |
| Cliente nuevo para cartera | `NewCustomerSentToCredit` | El revisor ve que el negocio no está en el ERP | Notificaciones | Avisar a todos los de cartera que hay un cliente por crear |
| Registro aprobado | `BusinessRegistrationApproved` | Un revisor o cartera aprueba el registro | Notificaciones | Avisar al cliente que ya puede comprar |
| Registro rechazado | `BusinessRegistrationRejected` | Un revisor rechaza el registro o retira uno aprobado | Notificaciones | Avisar al cliente, con el motivo |
| Cambio del negocio pedido | `BusinessChangeSubmitted` | Un cliente pide cambiar la información principal o una sucursal, o agregar una | Notificaciones | Avisar a los mismos revisores de un registro, de la agencia de la sucursal |
| Sucursal nueva para cartera | `BusinessChangeSentToCredit` | El revisor ve que la sucursal nueva no está en el ERP | Notificaciones | Avisar a todos los de cartera que hay una sucursal por crear |
| Cambio del negocio aprobado | `BusinessChangeApproved` | Un revisor o cartera aprueba el cambio | Notificaciones | Avisar al cliente que ya se aplicó |
| Cambio del negocio rechazado | `BusinessChangeRejected` | Un revisor o cartera rechaza el cambio | Notificaciones | Avisar al cliente, con el motivo |
| Sucursal deshabilitada | `BusinessBranchDisabled` | Un administrador deshabilita una sucursal | Notificaciones; Cotizaciones | Avisar al cliente, con el motivo; impedir que reserve desde ella |
| Sucursal habilitada | `BusinessBranchEnabled` | Un administrador la vuelve a habilitar | Notificaciones; Cotizaciones | Avisar al cliente; permitir que reserve otra vez |

---

## Mercadeo (`merchandising`)

| Evento | Código | Cuándo ocurre | Quién escucha | Para qué |
|--------|--------|---------------|---------------|----------|
| Planilla aprobada | `WeeklySheetApproved` | El coordinador aprueba la planilla de una semana | Notificaciones | Avisar al mercaderista que recoja su planilla impresa |
| Planilla recibida | `WeeklySheetReceived` | Vuelve la planilla firmada con el resultado de cada visita | Mercadeo (estadísticas) | Calcular el cumplimiento de visitas (por confirmar si las estadísticas entran) |
| Ausencia registrada | `AbsenceRegistered` | Se registra un día sin trabajo de un mercaderista | Mercadeo | Recordar que hay que revisar la cobertura |

---

## Compras (`purchasing`)

| Evento | Código | Cuándo ocurre | Quién escucha | Para qué |
|--------|--------|---------------|---------------|----------|
| Orden creada | `PurchaseOrderCreated` | Se crea una orden nueva | Notificaciones | Avisar al aprobador que hay una orden por firmar |
| Orden aprobada | `PurchaseOrderApproved` | El aprobador firma un lote de una o varias órdenes | Notificaciones | Avisar a quien la elaboró; enviar en el momento el correo a tesorería con los PDF |
| Orden recibida | `PurchaseOrderReceived` | Se marca recibida a satisfacción | Compras | Dejarla lista para pago |
| Orden pagada | `PurchaseOrderPaid` | Se marca pagada | Compras | Cerrar su ciclo |
| Orden anulada | `PurchaseOrderCancelled` | Se anula la orden | Notificaciones | Avisar a quien la elaboró (por confirmar) |
| Mes aprobado | `RecurringMonthApproved` | Se aprueba un mes de una orden recurrente | Compras | Sacarla de los pendientes del mes |

---

## Atención al cliente (`customer_service`)

| Evento | Código | Cuándo ocurre | Quién escucha | Para qué |
|--------|--------|---------------|---------------|----------|
| PQRSF recibida | `PqrsfSubmitted` | Alguien envía una PQRSF | Notificaciones | Avisar a recursos humanos |
| Postulación recibida | `JobApplicationSubmitted` | Alguien se postula | Notificaciones | Avisar a recursos humanos |

---

## Seguridad (`security`)

| Evento | Código | Cuándo ocurre | Quién escucha | Para qué |
|--------|--------|---------------|---------------|----------|
| Usuario registrado | `UserRegistered` | Se crea una cuenta | Clientes | Nada al instante: la persona registra su negocio después, en Mi negocio ([Q-017](../15-project-control/open-questions.md#q-017)) |
| Política aceptada | `PolicyAccepted` | Un usuario acepta una versión de un documento legal | Seguridad (auditoría) | Dejar la evidencia que pide la Ley 1581 |
| Cuenta bloqueada | `AccountLocked` | Se supera el límite de intentos fallidos | Notificaciones | Avisar al usuario, en la campana y por correo, hasta cuándo queda bloqueada |
| Sesión cerrada por intentos fallidos | `SessionClosedAfterFailedReauth` | Un intento fallido de confirmar la contraseña con la sesión abierta bloquea la cuenta, y esa sesión se cierra (en lugar de `AccountLocked`) | Notificaciones | Avisarle en la campana y por correo desde qué dispositivo fue, que se cerró y hasta cuándo queda bloqueada |
| Contraseña cambiada | `PasswordChanged` | El usuario cambia, recupera o pone su contraseña | Notificaciones | Avisarle en la campana y por correo, por si no fue él |
| Roles cambiados | `UserRolesChanged` | Un administrador cambia los roles de una cuenta | Notificaciones | Avisarle qué roles ganó y cuáles perdió |

---

## Integración con el ERP (`erp_integration`)

| Evento | Código | Cuándo ocurre | Quién escucha | Para qué |
|--------|--------|---------------|---------------|----------|
| Importación terminada | `ErpImportCompleted` | Termina de cargar un reporte del ERP, con o sin inconsistencias | Mercadeo (cuando exista) | Saber la fecha de corte de los datos. Cada módulo ya actualizó lo suyo dentro de la importación, por su interfaz pública |
| Importación con errores | `ErpImportFailed` | Un reporte se rechazó o no se pudo cargar | Notificaciones | Avisar a quien lo subió (`erp_import_failed`) |

---

## Archivos (`storage`)

| Evento | Código | Cuándo ocurre | Quién escucha | Para qué |
|--------|--------|---------------|---------------|----------|
| Archivo actualizado | `FileVersionCreated` | Se sube o reemplaza un archivo | Catálogo | Marcar que el catálogo sin internet tiene algo nuevo para descargar |

---

## Notificaciones (`notifications`)

No publica eventos de negocio: escucha los de los demás módulos y los convierte en avisos dentro de la plataforma y por correo.

---

## Ubicaciones (`locations`)

| Evento | Código | Cuándo ocurre | Quién escucha | Para qué |
|--------|--------|---------------|---------------|----------|
| Cobertura cambiada | `AgencyCoverageChanged` | Un municipio pasa a otra agencia, entra a la cobertura o queda fuera de ella. Uno por municipio, con la agencia de antes y la de ahora (cualquiera puede ser nula) y quién lo cambió | Clientes; Mercadeo | Revisar la agencia de los clientes de ese municipio y sus rutas (por confirmar qué se hace) |

---

## Lo que falta definir

- **Stock con el ERP:** cuál stock manda, el del ERP o el de la plataforma, y por qué medio se sincronizan (por confirmar con la gerencia).
- **Pedido al ERP:** si `OrderPlaced` termina creando el pedido en el ERP (por confirmar).
- **Eventos del pedido:** el ciclo del pedido es una propuesta de diseño (por confirmar con la gerencia). Su estado lo maneja la plataforma, así que los publica Cotizaciones.
