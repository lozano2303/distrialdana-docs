# Historias de usuario — Plataforma Distrialdana

> Lo que cada usuario necesita hacer en la plataforma, con criterios de aceptación verificables.
>
> **Estado:** borrador. Cubre los once contextos del [mapa del dominio](../02-domain/domain-map.md).
> Las historias salen del prototipo de la fase 1 y del [alcance](../01-context/scope.md); ninguna está aprobada todavía.

---

## Catálogo (`HU-CAT`)

### HU-CAT-001: Ver el catálogo por línea y aliado

**Como** cliente, **quiero** recorrer el catálogo por línea y por aliado, **para** encontrar los productos que vende la distribuidora.

- [x] **CA1:** Dado que entro al catálogo, cuando elijo una línea (confitería, comida o aseo), entonces veo los aliados de esa línea.
- [x] **CA2:** Dado que estoy en un aliado, cuando elijo una categoría, entonces veo solo los productos de esa categoría.
- [x] **CA3:** Dado que un producto está inactivo, cuando recorro el catálogo, entonces no aparece.

**Módulo:** `catalog` · **Rol:** cualquiera, sin iniciar sesión

### HU-CAT-002: Ver el detalle de un producto

**Como** cliente, **quiero** ver el detalle de un producto con sus presentaciones, **para** elegir la que necesito.

- [x] **CA1:** Dado que abro un producto, cuando cargo su detalle, entonces veo su nombre comercial, su marca y cada presentación con su referencia y su empaque.
- [x] **CA2:** Dado que una presentación tiene stock, cuando veo el detalle, entonces se muestra cuántas cajas hay disponibles en la agencia que atiende la sucursal escogida.
- [x] **CA3:** Dado que una presentación no tiene stock, cuando veo el detalle, entonces aparece como **agotada** y no se puede agregar al carrito. Con la sucursal escogida, agotada es que no hay en la agencia que la atiende; sin ella, que no hay en ninguna.

**Módulo:** `catalog` · **Rol:** cualquiera

### HU-CAT-003: Buscar en el catálogo

**Como** cliente o asesor, **quiero** buscar en todo el catálogo, **para** llegar rápido a un producto.

- [x] **CA1:** Dado que escribo un texto, cuando busco, entonces encuentro coincidencias por nombre, referencia, marca, aliado, categoría o presentación.
- [x] **CA2:** Dado que escribo con o sin tildes y en mayúsculas o minúsculas, cuando busco, entonces obtengo los mismos resultados.
- [x] **CA3:** Dado que no hay coincidencias, cuando busco, entonces veo un mensaje claro de que no se encontró nada. La API devuelve la lista vacía; la web dice que no encontró productos con esa palabra y sugiere buscar por el aliado.
- [x] **CA4:** Dado que escribo una palabra de 4 o más letras con un error (por ejemplo, "suavitell"), cuando busco, entonces igual encuentro el producto.

**Módulo:** `catalog` · **Rol:** cliente, asesor comercial

### HU-CAT-004: Mostrar el catálogo en tablet sin precios

**Como** asesor comercial o mercaderista, **quiero** mostrarle el catálogo al cliente en una tablet sin que se vean los precios, **para** presentarle los productos en su negocio sin usar presentaciones de PowerPoint.

- [ ] **CA1:** Dado que entro al catálogo para asesores, cuando recorro cualquier producto, entonces nunca se muestra un precio.
- [ ] **CA2:** Dado que estoy en el catálogo para asesores, cuando busco, entonces busco en todos los aliados a la vez.
- [ ] **CA3:** Dado que no soy asesor comercial ni mercaderista, cuando intento entrar al catálogo para asesores, entonces se me niega el acceso.

**Módulo:** `catalog` · **Rol:** asesor comercial, mercaderista

### HU-CAT-005: Descargar el catálogo para verlo sin internet

**Como** asesor comercial o mercaderista, **quiero** descargar el catálogo para asesores y luego actualizarlo, **para** mostrarlo en negocios donde no hay internet.

- [ ] **CA1:** Dado que nunca he descargado el catálogo, cuando elijo "Descargar para ver sin internet", entonces se guardan en el dispositivo los productos y sus imágenes actuales.
- [ ] **CA2:** Dado que ya lo descargué, cuando vuelvo a entrar, entonces el botón dice "Actualizar" y muestra la fecha de la última descarga.
- [ ] **CA3:** Dado que elijo "Actualizar", cuando hay cambios, entonces solo se descargan las imágenes y los datos que cambiaron desde la última vez.
- [ ] **CA4:** Dado que no tengo internet, cuando abro el catálogo descargado, entonces puedo recorrerlo y buscar en él.
- [ ] **CA5:** Dado que se pierde la conexión a mitad de la descarga, cuando vuelve, entonces la descarga sigue donde quedó o se repite sin dejar el catálogo a medias.

**Módulos:** `catalog`, `storage` · **Rol:** asesor comercial, mercaderista

---

## Cotizaciones (`HU-QUO`)

### HU-QUO-001: Agregar productos al carrito

**Como** cliente, **quiero** agregar presentaciones al carrito indicando las cajas, **para** armar lo que voy a cotizar.

- [x] **CA1:** Dado que no he iniciado sesión, cuando intento agregar al carrito, entonces se me pide iniciar sesión.
- [x] **CA2:** Dado que una presentación tiene stock, cuando la agrego con una cantidad de cajas, entonces queda en mi carrito y esas cajas quedan **reservadas** para mí.
- [x] **CA3:** Dado que la presentación ya está en el carrito, cuando la agrego de nuevo, entonces se suman las cajas en la misma línea.
- [x] **CA4:** Dado que escribo una cantidad que no es un número entero mayor que cero, cuando la agrego, entonces se rechaza con un mensaje.
- [x] **CA5:** Dado que pido más cajas de las disponibles, cuando la agrego, entonces **no se permite** y se me dice cuántas hay.
- [x] **CA6:** Dado que tengo cajas reservadas, cuando agrego un producto o cambio una cantidad, entonces la reserva de **todo** el carrito vuelve a 5 minutos.
- [x] **CA7:** Dado que pasan 5 minutos sin cambios en el carrito, cuando vuelvo a él, entonces las cajas se liberaron y se me avisa.
- [x] **CA8:** Dado que pido más cajas de una presentación que el tope por carrito, cuando la agrego, entonces no se permite y se me dice el tope (se propone 50 cajas, por confirmar, [Q-015](../15-project-control/open-questions.md#q-015)).
- [x] **CA9:** Dado que mi cuenta no está vinculada a un negocio o tengo las reservas suspendidas, cuando intento agregar al carrito, entonces no se permite y se me dice por qué.
- [x] **CA10:** Dado que mi negocio tiene varias sucursales, cuando agrego el primer producto, entonces escojo para cuál es, y solo veo y reservo las cajas de la agencia que la atiende. Con una sola sucursal no se me pregunta.
- [x] **CA11:** Dado que tengo productos en el carrito, cuando cambio a una sucursal de otra agencia, entonces se liberan las cajas, se reservan en la nueva y se me dice qué se ajustó.
- [x] **CA12:** Dado que la reserva venció, cuando toco "Volver a reservar", entonces se reserva lo que haya y se me dice, producto por producto, qué se ajustó.

**Módulo:** `quotes` · **Eventos:** `StockReserved`, `StockReservationExpired` · **Rol:** cliente

**Especificación:** [cart.md](../12-ux-ui/cart.md).

**Estado:** hecha y probada en la API y la web, con los avisos en vivo y las pruebas de carga (2026-12-14). Todos los criterios se cumplen. Queda por resolver el arranque en frío, con el despliegue ([resultados](../11-quality/performance-testing.md#cuarta-medición-el-carrito)).

**Nota:** la reserva empieza en el carrito y dura 5 minutos; cada cambio la renueva para todo el carrito. Falta que la gerencia apruebe el plazo ([Q-011](../15-project-control/open-questions.md#q-011)).

### HU-QUO-002: Solicitar una cotización

**Como** cliente, **quiero** enviar mi carrito como solicitud de cotización, **para** que el asesor me dé los precios.

- [x] **CA1:** Dado que mi carrito tiene productos, cuando solicito la cotización, entonces se crea una cotización **en revisión** con un número propio y mi carrito queda vacío.
- [x] **CA2:** Dado que mi carrito está vacío o tiene un producto sin cajas o fuera del catálogo, cuando intento solicitar, entonces no se permite y se me dice por qué.
- [x] **CA3:** Dado que envié la solicitud, cuando reviso mis cotizaciones, entonces aparece como "esperando al asesor".
- [x] **CA4:** Dado que envío la solicitud, cuando se crea la cotización, entonces las cajas siguen reservadas, ahora **en revisión**, y ya no vencen a los 5 minutos.
- [x] **CA5:** Dado que ya tengo 2 cotizaciones abiertas (en revisión o cotizadas), cuando intento solicitar otra, entonces no se permite.
- [x] **CA6:** Dado que mi negocio tiene varias sucursales, cuando solicito la cotización, entonces va para la sucursal que escogí en el carrito y a la agencia que la atiende ([Q-017](../15-project-control/open-questions.md#q-017)).
- [x] **CA7:** Dado que la reserva venció, cuando solicito la cotización, entonces se envía si todavía hay todas las cajas; si falta alguna, no se envía y se me dice qué cambió.
- [x] **CA8:** Dado que ya cancelé 3 solicitudes hoy, cuando intento solicitar otra, entonces no se permite hasta el día siguiente (por confirmar el número, [Q-071](../15-project-control/open-questions.md#q-071)).
- [x] **CA9:** Dado que tengo cajas de una presentación en cotizaciones abiertas, cuando agrego más al carrito, entonces el tope cuenta las dos cosas juntas y se me dice cuántas me quedan.

**Módulo:** `quotes` · **Evento:** `QuoteRequested` · **Rol:** cliente

**Especificación:** [quote-request.md](../12-ux-ui/quote-request.md), con HU-QUO-006 y HU-QUO-007.

**Estado:** hecha, la API y la web (2026-12-15).

### HU-QUO-003: Revisar una solicitud y enviar precios

**Como** asesor comercial, **quiero** revisar las solicitudes y ponerles precio, **para** enviarle la cotización al cliente.

- [x] **CA1:** Dado que hay solicitudes sin tomar de mi agencia, cuando entro a pendientes, entonces las veo con su cliente y sus productos.
- [x] **CA2:** Dado que veo una solicitud sin tomar, cuando presiono "Tomar", entonces queda a mi nombre y desaparece de los pendientes de los demás asesores.
- [x] **CA3:** Dado que otro asesor la tomó un instante antes, cuando presiono "Tomar", entonces se me indica que ya la tomó otro.
- [x] **CA4:** Dado que tomé la solicitud, cuando pongo el precio por caja de cada renglón y la envío, entonces pasa a **cotizada** con su subtotal, IVA y total (por confirmar el porcentaje de IVA, [Q-014](../15-project-control/open-questions.md#q-014)).
- [x] **CA5:** Dado que no soy el asesor que la tomó, cuando intento poner precios, entonces se me niega.

**Módulo:** `quotes` · **Eventos:** `QuoteTaken`, `QuoteReleased`, `QuotePriced` · **Rol:** asesor comercial

**Especificación:** [quote-pricing.md](../12-ux-ui/quote-pricing.md). El IVA, 19 % para todo y configurable (por confirmar).

**Estado:** hecha, la API y la web (2026-12-15). Los pendientes llegan en vivo por la cola personal de cada asesor.

### HU-QUO-004: Confirmar una cotización

**Como** cliente, **quiero** confirmar la cotización con la forma de pago y el lugar de entrega, **para** convertirla en pedido.

- [x] **CA1:** Dado que tengo una cotización **cotizada**, cuando elijo forma de pago y lugar de entrega y confirmo, entonces se crea un pedido con número propio.
- [x] **CA2:** Dado que elijo "otra dirección", cuando confirmo, entonces el pedido queda con la nota de que el asesor confirmará la dirección.
- [x] **CA3:** Dado que la cotización sigue **en revisión**, cuando intento confirmarla, entonces no se permite.
- [x] **CA4:** Dado que falta la forma de pago o la entrega, cuando intento confirmar, entonces no se permite.
- [x] **CA5:** Dado que confirmé con transferencia, cuando la pasarela aprueba el pago, entonces el pedido queda pagado y el asesor recibe el aviso.

**Módulo:** `quotes` · **Evento:** `OrderPlaced`, `OrderPaid` · **Rol:** cliente

**Especificación:** [quote-confirm.md](../12-ux-ui/quote-confirm.md).

**Estado:** hecha, la API y la web (2026-12-16). Contra entrega y transferencia por PSE, con la pasarela de prueba.

### HU-QUO-005: Ajustar las cantidades de una cotización

**Como** cliente, **quiero** devolver una cotización al carrito, **para** cambiar las cantidades antes de pedir de nuevo.

- [x] **CA1:** Dado que tengo una cotización en revisión o cotizada, cuando elijo ajustar, entonces sus productos vuelven a mi carrito y la cotización queda **devuelta al carrito**.
- [x] **CA2:** Dado que la cotización ya es pedido, cuando intento ajustarla, entonces no se permite.

**Módulo:** `quotes` · **Evento:** `QuoteReturnedToCart` · **Rol:** cliente

**Estado:** especificada en [quote-adjust.md](../12-ux-ui/quote-adjust.md) (2026-12-16). Solo con el carrito vacío; las cajas pasan apartadas al carrito con 5 minutos nuevos. Hecha, la API y la web (2026-12-17).

### HU-QUO-006: Cancelar una cotización

**Como** cliente, **quiero** cancelar una cotización, **para** dejarla sin efecto.

- [x] **CA1:** Dado que tengo una cotización en revisión o cotizada, cuando la cancelo, entonces queda **cancelada** y no vuelve a cambiar.
- [x] **CA2:** Dado que la cotización ya es pedido, cuando intento cancelarla, entonces no se permite (por confirmar si un pedido se puede cancelar de otra forma).
- [x] **CA3:** Dado que voy a cancelar, cuando toco "Cancelar solicitud", entonces se me pide confirmar y se me dice que las cajas se liberan; el motivo es opcional.
- [x] **CA4:** Dado que cancelé una cotización, cuando vuelvo al catálogo, entonces puedo armar otro carrito de una vez: cancelar no tiene sanción.

**Módulo:** `quotes` · **Evento:** `QuoteCancelled` · **Rol:** cliente

**Especificación:** [quote-request.md](../12-ux-ui/quote-request.md#s3-cancelar).

**Estado:** hecha, la API y la web (2026-12-16). CA1 se cerró con HU-QUO-003, que trajo las cotizaciones con precio, y CA2 con HU-QUO-004: un pedido ya no se cancela desde la cotización.

### HU-QUO-007: Ver mis cotizaciones

**Como** cliente, **quiero** ver el historial de mis cotizaciones, **para** saber en qué va cada una.

- [x] **CA1:** Dado que tengo cotizaciones, cuando entro a "Mis cotizaciones", entonces veo cada una con su número, fecha, estado y total.
- [x] **CA2:** Dado que una cotización está en revisión, cuando la veo en la lista, entonces en lugar del total dice que espera al asesor.
- [x] **CA3:** Dado que soy cliente, cuando veo el historial, entonces solo aparecen mis cotizaciones.

**Módulo:** `quotes` · **Rol:** cliente

**Especificación:** [quote-request.md](../12-ux-ui/quote-request.md#s2-mis-cotizaciones).

**Estado:** hecha, la API y la web (2026-12-15). Con HU-QUO-003 la lista muestra el total de las cotizadas.

### HU-QUO-008: Conversar con el asesor sobre una cotización

**Como** cliente o asesor comercial, **quiero** un chat dentro de cada cotización, **para** comunicarnos de forma más ágil que por teléfono.

- [x] **CA1:** Dado que abro una cotización, cuando escribo un mensaje, entonces queda en la conversación de esa cotización.
- [x] **CA2:** Dado que la otra persona tiene la cotización abierta, cuando envío un mensaje, entonces lo ve en tiempo real.
- [x] **CA3:** Dado que la otra persona no tiene la cotización abierta, cuando envío un mensaje, entonces le llega una notificación.
- [x] **CA4:** Dado que estoy en el chat, cuando necesito una acción común (confirmar, ajustar, cancelar, preguntar), entonces tengo opciones rápidas además de poder escribir.
- [x] **CA5:** Dado que no soy el cliente de la cotización ni el asesor que la atiende, cuando intento abrir su chat, entonces se me niega.

**Módulos:** `quotes`, `notifications` · **Evento:** `QuoteMessageSent` · **Rol:** cliente, asesor comercial

**Estado:** especificada en [quote-chat.md](../12-ux-ui/quote-chat.md) (2026-12-17). Las opciones rápidas abren las acciones que ya existen; el aviso sale si el mensaje lleva 1 minuto sin leer, uno por conversación. Hecha, la API y la web (2026-12-17).

> Las historias HU-QUO-009 a HU-QUO-012 siguen la **propuesta** del ciclo del pedido (por confirmar con la gerencia).

### HU-QUO-009: Seguir el estado de mi pedido

**Como** cliente, **quiero** ver en qué va mi pedido, **para** saber cuándo me llega.

- [ ] **CA1:** Dado que tengo un pedido, cuando lo abro, entonces veo su estado: confirmado, en alistamiento, despachado, entregado, cancelado o rechazado en la entrega.
- [ ] **CA2:** Dado que el pedido cambia de estado, cuando ocurre el cambio, entonces me llega una notificación.

**Módulos:** `quotes`, `notifications` · **Rol:** cliente

### HU-QUO-010: Pedir la cancelación de un pedido

**Como** cliente, **quiero** pedir que se cancele un pedido que acabo de confirmar, **para** corregir un error antes de que lo preparen.

- [ ] **CA1:** Dado que mi pedido está confirmado, cuando pido la cancelación desde el chat, entonces la solicitud le llega al asesor.
- [ ] **CA2:** Dado que mi pedido ya está en alistamiento o después, cuando intento pedir la cancelación, entonces no se permite y se me explica por qué.

**Módulo:** `quotes` · **Evento:** `OrderCancellationRequested` · **Rol:** cliente

### HU-QUO-011: Aprobar o rechazar una cancelación

**Como** asesor comercial, **quiero** decidir sobre las solicitudes de cancelación, **para** controlar qué pedidos se anulan.

- [ ] **CA1:** Dado que hay una solicitud de cancelación, cuando la apruebo, entonces el pedido queda cancelado y las cajas vuelven al stock.
- [ ] **CA2:** Dado que hay una solicitud de cancelación, cuando la rechazo, entonces el pedido sigue confirmado y el cliente recibe el motivo.

**Módulo:** `quotes` · **Evento:** `OrderCancelled` · **Rol:** asesor comercial

### HU-QUO-012: Registrar un rechazo en la entrega

**Como** responsable de la entrega, **quiero** registrar cuando un cliente no recibe el pedido, **para** que la mercancía vuelva al stock y quede el antecedente.

- [ ] **CA1:** Dado que un pedido está despachado, cuando registro que el cliente no lo recibió, entonces queda rechazado en la entrega.
- [ ] **CA2:** Dado que registro el rechazo, cuando no escribo un motivo, entonces no se permite.
- [ ] **CA3:** Dado que se registra el rechazo, cuando la mercancía vuelve a la bodega, entonces las cajas regresan al stock y al cliente se le suma un rechazo.

**Módulo:** `quotes` · **Evento:** `OrderRejectedAtDelivery` · **Rol:** quién registra la entrega (por confirmar)

### HU-QUO-013: Recordar y liberar las cotizaciones sin atender

**Como** asesor comercial, **quiero** que la plataforma me recuerde las solicitudes sin atender y libere las abandonadas, **para** que el stock no quede bloqueado por un descuido.

- [x] **CA1:** Dado que una solicitud de mi agencia lleva 15 minutos sin que nadie la tome, cuando se cumple el plazo, entonces nos llega un recordatorio a los asesores de la agencia.
- [x] **CA2:** Dado que lleva 1 hora sin que nadie la tome, cuando se cumple el plazo, entonces nos llega un segundo recordatorio y también a los administradores de la agencia.
- [x] **CA3:** Dado que lleva 2 horas sin que nadie la tome, cuando se cumple el plazo, entonces la cotización se cancela, las cajas se liberan y se avisa al cliente.
- [x] **CA4:** Dado que la solicitud llega fuera del horario laboral, cuando se cuentan los plazos, entonces empiezan a correr al abrir el siguiente turno.

**Módulos:** `quotes`, `notifications` · **Eventos:** `QuoteReviewOverdue`, `QuoteReviewExpired` · **Rol:** asesor comercial (los plazos los aplica la plataforma)

**Estado:** especificada en [quote-deadlines.md](../12-ux-ui/quote-deadlines.md) (2026-12-16). Las 2 horas corren hasta que tenga precios, aunque alguien la tome. Hecha, la API y la web (2026-12-16).

### HU-QUO-014: Cancelar una cotización por inactividad del cliente

**Como** asesor comercial, **quiero** cancelar una cotización cuando el cliente deja de responder, **para** liberar las cajas que tiene apartadas.

- [ ] **CA1:** Dado que el cliente lleva 15 minutos sin responder un mensaje mío en el chat, cuando abro la cotización, entonces puedo cancelarla por **inactividad del cliente** o por **posible orden falsa**.
- [ ] **CA2:** Dado que no le he escrito al cliente, ya me respondió o no han pasado 15 minutos desde mi primer mensaje sin contestar, cuando intento cancelarla por cualquiera de los dos motivos, entonces no se permite.
- [ ] **CA3:** Dado que cancelo, cuando no elijo un motivo, entonces no se permite.
- [ ] **CA4:** Dado que cancelo por cualquiera de los dos motivos, cuando se confirma, entonces las cajas se liberan y se avisa al cliente.
- [ ] **CA5:** Dado que el motivo es posible orden falsa, cuando se confirma, entonces se suma al contador de abuso del cliente.

**Módulos:** `quotes`, `customers` · **Evento:** `QuoteCancelled` · **Rol:** asesor comercial

**Estado:** especificada en [quote-advisor-cancel.md](../12-ux-ui/quote-advisor-cancel.md) (2026-12-17). Los 15 minutos cuentan desde el primer mensaje del asesor que el cliente no ha contestado; sin ese mensaje no se puede cancelar.

### HU-QUO-015: Responder una cotización antes de que venza

**Como** cliente, **quiero** que la plataforma me recuerde responder una cotización con precios, **para** no perder las cajas que tengo apartadas.

- [x] **CA1:** Dado que tengo una cotización **cotizada** sin responder, cuando pasa 1 hora en horario laboral, entonces me llega un recordatorio.
- [x] **CA2:** Dado que pasan 2 horas en horario laboral sin que la confirme, cuando se cumple el plazo, entonces la cotización se cancela, las cajas se liberan y se nos avisa al asesor y a mí.
- [x] **CA3:** Dado que confirmo, ajusto o cancelo la cotización antes del plazo, cuando lo hago, entonces se detienen el recordatorio y el vencimiento.

**Módulos:** `quotes`, `notifications` · **Eventos:** `QuoteOfferOverdue`, `QuoteOfferExpired` · **Rol:** cliente (los plazos los aplica la plataforma)

**Estado:** especificada en [quote-deadlines.md](../12-ux-ui/quote-deadlines.md) (2026-12-16). Hecha, la API y la web (2026-12-16). Confirmar, ajustar y cancelar detienen los plazos; CA3 se cerró con HU-QUO-005 (2026-12-17).

---

## Notificaciones (`HU-NOT`)

### HU-NOT-001: Recibir notificaciones

**Como** usuario de la plataforma, **quiero** recibir avisos de lo que me toca, **para** no tener que revisar todo el tiempo.

- [x] **CA1:** Dado que ocurre algo que me concierne, cuando se genera el aviso, entonces me llega dentro de la plataforma.
- [x] **CA2:** Dado que el aviso es importante, cuando se genera, entonces también me llega por correo (por confirmar qué avisos van por correo).
- [x] **CA3:** Dado que tengo avisos sin leer, cuando entro a la plataforma, entonces veo cuántos son y puedo marcarlos como leídos.
- [x] **CA4:** Dado que un aviso no corresponde a mi usuario, cuando reviso mis notificaciones, entonces no aparece.

**Módulo:** `notifications` · **Rol:** cualquier usuario con sesión

**Nota:** los avisos van en español; no hay varios idiomas por ahora. En v0.1 está la campana, con los avisos de Security. En v0.2 llegaron el correo (CA2), por ahora para la cuenta bloqueada y la contraseña cambiada, y el aviso al instante: con la plataforma abierta, el aviso y el número de la campana llegan sin recargar ([realtime.md](../07-api/realtime.md)).

---

## Clientes (`HU-CUS`)

### HU-CUS-001: Consultar los clientes

**Como** coordinador de mercadeo o asesor comercial, **quiero** consultar los clientes con su agencia y su estado, **para** saber a quién atiendo.

- [x] **CA1:** Dado que busco un cliente, cuando escribo su nombre, su código o su documento (con o sin puntos y guion), entonces lo encuentro con su agencia, ciudad, zona y estado.
- [x] **CA2:** Dado que un cliente está inactivo, cuando lo veo en la lista, entonces aparece marcado como inactivo.
- [x] **CA3:** Dado que quiero cambiar un dato del cliente, cuando lo intento, entonces no se permite: los datos vienen del ERP.

**Módulo:** `customers` · **Rol:** coordinador de mercadeo, asesor comercial

### HU-CUS-004: Ver mis clientes

**Como** asesor comercial o mercaderista, **quiero** ver los clientes a mi cargo, **para** no buscarlos entre todos los de la empresa.

- [ ] **CA1:** Dado que soy asesor comercial, cuando abro "Mis clientes", entonces veo los clientes que el ERP tiene conmigo como asesor principal, sin importar su agencia.
- [ ] **CA2:** Dado que soy mercaderista, cuando abro "Mis clientes", entonces veo los clientes de mi ruta en la base de mercadeo (cuando se importe, v0.4).
- [ ] **CA3:** Dado que necesito consultar un cliente que no es mío, cuando lo busco en Clientes, entonces lo encuentro igual, solo para leer: la cartera ordena, no limita.
- [ ] **CA4:** Dado que mi cuenta todavía no está unida a mi código del ERP, cuando abro "Mis clientes", entonces me explica que el administrador debe unirla.

**Módulo:** `customers`, `erp` · **Rol:** asesor comercial, mercaderista · **Depende de:** [Q-070](../15-project-control/open-questions.md#q-070)

### HU-CUS-002: Registrar mi negocio

**Como** cliente, **quiero** registrar mi negocio con mis datos al día y que lo aprueben rápido, **para** cotizar a su nombre.

El cliente se registra desde cero y el personal lo cruza por dentro con el ERP. Una sola cuenta por NIT o cédula, con todas las sucursales del negocio ([Q-017](../15-project-control/open-questions.md#q-017)).

- [x] **CA1:** Dado que mi cuenta está activa, cuando lleno "Mi negocio" con el documento, la razón social, el nombre del negocio, el teléfono, el correo y una o varias sucursales con su dirección y municipio, entonces el registro queda pendiente de revisión.
- [x] **CA2:** Dado que escribo un NIT o una cédula, cuando envío el registro, entonces la plataforma no me muestra ningún dato del ERP ni me dice si ese documento ya existe o ya tiene cuenta.
- [x] **CA3:** Dado que estoy en el negocio con el celular, cuando registro una sucursal, entonces puedo guardar su ubicación con el GPS.
- [x] **CA4:** Dado que mi registro está pendiente, cuando veo el catálogo e intento agregar al carrito, entonces se me ofrece pedir una verificación rápida; si la pido, mi solicitud pasa de primera y a los revisores de mi agencia les llega un aviso al instante.
- [x] **CA5:** Dado que soy asesor comercial o administrador, cuando abro una solicitud, entonces veo los datos del cliente al lado de los clientes del ERP con el mismo documento, con lo que cambió resaltado y la coincidencia ya escogida, y la apruebo con un solo botón.
- [x] **CA6:** Dado que apruebo un cliente que ya existe en el ERP, cuando presiono "Aprobar", entonces cada sucursal queda unida a su código del ERP, los datos que cambiaron pasan a la lista de cambios para el ERP y queda en la auditoría quién lo hizo.
- [x] **CA7:** Dado que el negocio no está en el ERP, cuando lo marco como cliente nuevo, entonces pasa a cartera, que lo crea en el ERP, anota el código y lo aprueba.
- [x] **CA8:** Dado que soy de cartera, cuando descargo la lista de cambios para el ERP, entonces obtengo un Excel con los clientes nuevos y los datos que cambiaron, y al cargarlo en el ERP los marco como cargados.
- [x] **CA9:** Dado que el NIT ya tiene una cuenta aprobada o los datos no corresponden a un negocio, cuando reviso, entonces lo rechazo con un motivo y al cliente le llega el aviso.
- [x] **CA10:** Dado que mi registro fue aprobado, cuando entro, entonces me llega el aviso y ya puedo agregar al carrito.

**Módulos:** `customers`, `security`, `notifications` · **Eventos:** `BusinessRegistrationSubmitted`, `QuickReviewRequested`, `NewCustomerSentToCredit`, `BusinessRegistrationApproved`, `BusinessRegistrationRejected` · **Rol:** cliente; asesor comercial o administrador para aprobar; cartera para los clientes nuevos

### HU-CUS-005: Ver y actualizar mi negocio

**Como** cliente, **quiero** ver los datos de mi negocio, corregirlos y agregar sucursales, **para** que me entreguen y me contacten donde es.

El diseño está en [my-business.md](../12-ux-ui/my-business.md).

- [x] **CA1:** Dado que registré mi negocio, cuando abro "Mi negocio", entonces veo todo lo que registré: la información principal y después las sucursales, con la primera abierta, y ningún dato que solo esté en el ERP.
- [x] **CA2:** Dado que mi negocio está aprobado, cuando cambio el teléfono o el correo, entonces quedan al instante y pasan a la lista de cambios para el ERP.
- [x] **CA3:** Dado que cambio la razón social, el nombre o los datos de una sucursal, cuando lo envío, entonces queda en revisión, me lo avisa, puedo cancelarlo y sigo comprando con los datos anteriores.
- [x] **CA4:** Dado que abrí otra tienda, cuando agrego una sucursal, entonces queda en revisión y puedo pedir desde ella cuando quede unida a su código del ERP; si no está en el ERP, la crea cartera.
- [x] **CA5:** Dado que quiero cambiar el documento, cuando edito la información principal, entonces no se puede y me explica qué hacer.
- [x] **CA6:** Dado que soy asesor comercial o administrador, cuando reviso un cambio, entonces veo el dato de hoy y el nuevo, y lo apruebo o lo rechazo con un motivo. Al cliente le llega el aviso.
- [x] **CA7:** Dado que apruebo un cambio, cuando desmarco "Actualizar también en el ERP", entonces queda solo en la plataforma y la importación no lo vuelve a poner en la lista. Un cambio de municipio siempre va al ERP.

**Módulos:** `customers`, `notifications` · **Eventos:** `BusinessChangeSubmitted`, `BusinessChangeSentToCredit`, `BusinessChangeApproved`, `BusinessChangeRejected` · **Rol:** cliente; asesor comercial o administrador para revisar; cartera para las sucursales que no están en el ERP

### HU-CUS-006: Suspender la cuenta de un cliente desde Clientes

**Como** administrador, **quiero** suspender la cuenta de un cliente desde su ficha, **para** no buscarla en Usuarios.

- [x] **CA1:** Dado que abro un cliente con cuenta, cuando la suspendo con un motivo, entonces se cierran sus sesiones, no puede ingresar y queda en el historial y en la auditoría, igual que desde Usuarios.
- [x] **CA2:** Dado que la cuenta tiene varias sucursales, cuando voy a suspenderla, entonces la confirmación dice a cuántas afecta.
- [x] **CA3:** Dado que la cuenta está suspendida, cuando abro el cliente, entonces la puedo reactivar con un motivo.
- [x] **CA4:** Dado que el cliente no tiene cuenta, cuando lo abro, entonces me lo dice y no hay botón.
- [x] **CA5:** Dado que soy asesor comercial, cuando abro el cliente, entonces no veo la cuenta ni el botón, y la API tampoco me los da.

**Módulos:** `customers`, `security` · **Rol:** administrador

### HU-CUS-007: Deshabilitar una sucursal

**Como** administrador, **quiero** deshabilitar una sucursal que cerró, **para** que nadie pida desde ella y sin que el cliente la pierda por accidente.

- [x] **CA1:** Dado que una tienda cerró, cuando deshabilito su sucursal con un motivo, entonces el cliente no puede pedir desde ella, y su cuenta y sus otras sucursales siguen igual.
- [x] **CA2:** Dado que la deshabilito, cuando dejo marcado "Inactivar también en el ERP", entonces pasa a la lista de cambios que carga cartera.
- [x] **CA3:** Dado que soy el cliente, cuando me deshabilitan una sucursal, entonces me llega el aviso y la veo en Mi negocio con el motivo, sin poder editarla.
- [x] **CA4:** Dado que la tienda volvió a abrir, cuando la habilito con un motivo, entonces el cliente puede pedir otra vez desde ella.
- [x] **CA5:** Dado que no soy administrador, cuando intento deshabilitar o habilitar una sucursal, entonces se me niega. Si lo puede hacer también un encargado está por confirmar.

**Módulos:** `customers`, `notifications` · **Eventos:** `BusinessBranchDisabled`, `BusinessBranchEnabled` · **Rol:** administrador

### HU-CUS-003: Suspender las reservas de un cliente por abuso

**Como** administrador, **quiero** que se suspendan las reservas de un cliente con varias órdenes falsas, **para** que nadie bloquee el stock a propósito.

- [ ] **CA1:** Dado que el contador de abuso de un cliente llega al límite, cuando se suma la última cancelación, entonces sus reservas quedan suspendidas y me llega un aviso (por confirmar el límite).
- [ ] **CA2:** Dado que un cliente tiene las reservas suspendidas, cuando entra al catálogo, entonces puede verlo pero no agregar al carrito.
- [ ] **CA3:** Dado que reviso el caso, cuando levanto la suspensión, entonces el cliente puede reservar otra vez y queda en la auditoría quién lo hizo.
- [ ] **CA4:** Dado que no soy administrador, cuando intento levantar una suspensión, entonces se me niega.

**Módulo:** `customers` · **Eventos:** `CustomerReservationsSuspended`, `CustomerReservationsRestored` · **Rol:** administrador

---

## Mercadeo (`HU-MER`)

### HU-MER-001: Armar la ruta base de un mercaderista

**Como** coordinador de mercadeo, **quiero** armar las visitas de la semana 1 y la semana 2 de cada mercaderista, **para** que su ruta se repita sola cada ciclo.

- [ ] **CA1:** Dado que elijo un mercaderista, cuando agrego, quito o reordeno visitas en un día, entonces la ruta base queda guardada.
- [ ] **CA2:** Dado que armo un día, cuando las visitas superan la jornada, entonces se me avisa.
- [ ] **CA3:** Dado que agrego un cliente inactivo, cuando guardo, entonces se me avisa que está inactivo.
- [ ] **CA4:** Dado que me equivoco, cuando deshago, entonces vuelvo al cambio anterior.

**Módulo:** `merchandising` · **Rol:** coordinador de mercadeo

### HU-MER-002: Ver el calendario del mes

**Como** coordinador de mercadeo, **quiero** ver el mes real con su semana del ciclo y sus festivos, **para** planear las visitas.

- [ ] **CA1:** Dado que abro un mes, cuando lo veo, entonces cada semana indica si es semana 1 o semana 2.
- [ ] **CA2:** Dado que un día es festivo en Colombia, cuando veo el mes, entonces aparece marcado y sus visitas siguen la regla configurada: correrlas, dejarlas o cancelarlas.

**Módulo:** `merchandising` · **Rol:** coordinador de mercadeo

### HU-MER-003: Registrar una ausencia y su cobertura

**Como** coordinador de mercadeo, **quiero** registrar el día en que un mercaderista no trabaja y quién lo cubre, **para** que sus clientes no queden sin visita.

- [ ] **CA1:** Dado que registro una ausencia, cuando elijo quién la cubre, entonces las visitas de ese día pasan a quien cubre, solo en esa semana.
- [ ] **CA2:** Dado que registro una ausencia sin cobertura, cuando guardo, entonces queda un recordatorio pendiente.

**Módulo:** `merchandising` · **Evento:** `AbsenceRegistered` · **Rol:** coordinador de mercadeo

### HU-MER-004: Aprobar e imprimir la planilla de la semana

**Como** coordinador de mercadeo, **quiero** aprobar la planilla de la semana e imprimirla, **para** entregársela al mercaderista.

- [ ] **CA1:** Dado que reviso una semana, cuando la apruebo, entonces queda congelada: los cambios posteriores a la ruta base no la modifican.
- [ ] **CA2:** Dado que la apruebo, cuando imprimo, entonces sale la planilla en blanco para que los clientes firmen.
- [ ] **CA3:** Dado que la planilla se aprueba, cuando ocurre, entonces el mercaderista recibe una notificación.

**Módulo:** `merchandising` · **Evento:** `WeeklySheetApproved` · **Rol:** coordinador de mercadeo

### HU-MER-005: Recibir la planilla firmada

**Como** coordinador de mercadeo, **quiero** registrar el resultado de cada visita cuando vuelve la planilla, **para** saber qué se cumplió.

- [ ] **CA1:** Dado que llega la planilla, cuando marco cada visita como firmada, no compra o sin firma, entonces queda registrada.
- [ ] **CA2:** Dado que una semana pasada no tiene la planilla recibida, cuando entro, entonces aparece como pendiente.

**Módulo:** `merchandising` · **Evento:** `WeeklySheetReceived` · **Rol:** coordinador de mercadeo

### HU-MER-006: Ver mi ruta del día

**Como** mercaderista, **quiero** ver en el celular las visitas de hoy, **para** seguir mi ruta.

- [ ] **CA1:** Dado que entro, cuando abro "Mi ruta", entonces veo las visitas del día en orden, con el cliente y la hora estimada.
- [ ] **CA2:** Dado que soy mercaderista, cuando entro, entonces solo veo mi ruta y mi planilla.

**Módulo:** `merchandising` · **Rol:** mercaderista

### HU-MER-007: Recibir recordatorios de mercadeo

**Como** coordinador de mercadeo, **quiero** que la plataforma me recuerde lo pendiente, **para** no dejar semanas sin planilla.

- [ ] **CA1:** Dado que la semana actual o la próxima no tienen planilla aprobada, cuando entro, entonces veo el recordatorio.
- [ ] **CA2:** Dado que los datos del ERP tienen más de 7 días, cuando entro, entonces se me avisa.

**Módulos:** `merchandising`, `notifications` · **Rol:** coordinador de mercadeo

---

## Compras (`HU-PUR`)

Las órdenes son gastos de la empresa con sus proveedores, no compras de mercancía para revender (por confirmar, [Q-046](../15-project-control/open-questions.md#q-046)).

### HU-PUR-001: Crear una orden de compra

**Como** quien elabora órdenes, **quiero** crear una orden de compra o de servicios a un proveedor, **para** enviarla a firma.

- [ ] **CA1:** Dado que elijo categoría, proveedor e ítems, cuando creo la orden, entonces queda **pendiente de firma** con su código.
- [ ] **CA2:** Dado que quiero repetir una orden, cuando uso otra como modelo, entonces la nueva arranca con sus datos.
- [ ] **CA3:** Dado que falta la categoría o el proveedor, cuando intento crearla, entonces no se permite.
- [ ] **CA4:** Dado que la orden es recurrente, cuando elijo su periodicidad, entonces quedan marcados los meses que le corresponden.

**Módulo:** `purchasing` · **Evento:** `PurchaseOrderCreated` · **Rol:** quien elabora órdenes

### HU-PUR-002: Firmar órdenes

**Como** aprobador, **quiero** firmar una o varias órdenes a la vez, **para** aprobarlas rápido.

- [ ] **CA1:** Dado que elijo varias órdenes pendientes, cuando firmo y confirmo mi contraseña, entonces todas quedan **aprobadas** con mi aprobación electrónica.
- [ ] **CA2:** Dado que escribo mal la contraseña, cuando confirmo, entonces no se firma ninguna.
- [ ] **CA3:** Dado que se firman, cuando se genera el PDF de cada orden, entonces lleva el sello de aprobación con mi nombre, la fecha y su código de verificación, sin imagen de firma.
- [ ] **CA4:** Dado que se firma un lote, cuando termina, entonces sale en el momento un correo a tesorería con los PDF de esas órdenes.
- [ ] **CA5:** Dado que no soy aprobador, cuando intento firmar, entonces se me niega.

**Módulos:** `purchasing`, `notifications`, `storage` · **Evento:** `PurchaseOrderApproved` · **Rol:** aprobador

### HU-PUR-003: Aprobar el mes de las órdenes recurrentes

**Como** aprobador, **quiero** dar el visto bueno del mes a cada orden recurrente, **para** autorizar ese periodo.

- [ ] **CA1:** Dado que una orden recurrente tiene el mes actual, cuando lo apruebo, entonces queda marcado con mi nombre y la fecha.
- [ ] **CA2:** Dado que hay recurrentes sin aprobar en el mes, cuando entro, entonces veo cuántas faltan.

**Módulo:** `purchasing` · **Evento:** `RecurringMonthApproved` · **Rol:** aprobador

### HU-PUR-004: Registrar recibida y pagada

**Como** aprobador, **quiero** marcar cuando una orden llegó bien y cuando se pagó, **para** cerrar su ciclo.

- [ ] **CA1:** Dado que la orden está aprobada, cuando la marco recibida a satisfacción, entonces registro la fecha y el porcentaje de saldo.
- [ ] **CA2:** Dado que la orden está recibida, cuando la marco pagada, entonces queda pagada.
- [ ] **CA3:** Dado que la orden no está aprobada, cuando intento marcarla recibida, entonces no se permite.

**Módulo:** `purchasing` · **Eventos:** `PurchaseOrderReceived`, `PurchaseOrderPaid` · **Rol:** aprobador

### HU-PUR-005: Anular una orden

**Como** aprobador o quien elaboró la orden, **quiero** anularla, **para** dejarla sin efecto.

- [ ] **CA1:** Dado que soy aprobador y la orden no está pagada, cuando la anulo, entonces queda anulada y deja de contar en los totales.
- [ ] **CA2:** Dado que la elaboré y sigue pendiente de firma, cuando la anulo, entonces queda anulada.
- [ ] **CA3:** Dado que la elaboré y ya fue aprobada, cuando intento anularla, entonces no se permite.

**Módulo:** `purchasing` · **Evento:** `PurchaseOrderCancelled` · **Rol:** aprobador, quien elabora órdenes

### HU-PUR-006: Consultar y exportar las órdenes

**Como** usuario de compras, **quiero** filtrar las órdenes y exportarlas, **para** hacer seguimiento.

- [ ] **CA1:** Dado que filtro por estado, proveedor, categoría o recurrente, cuando aplico el filtro, entonces veo solo esas órdenes.
- [ ] **CA2:** Dado que tengo una lista filtrada, cuando la exporto, entonces descargo un CSV con esas órdenes.
- [ ] **CA3:** Dado que abro una orden, cuando veo su detalle, entonces veo su historial de acciones y puedo imprimirla.

**Módulo:** `purchasing` · **Rol:** aprobador, quien elabora órdenes

### HU-PUR-007: Mantener el directorio de proveedores

**Como** usuario de compras, **quiero** registrar proveedores con su contacto y sus categorías, **para** elegirlos al crear órdenes.

- [ ] **CA1:** Dado que registro un proveedor nuevo, cuando lo guardo, entonces aparece en el directorio y en las categorías que le asigné.
- [ ] **CA2:** Dado que elijo una categoría al crear una orden, cuando busco proveedor, entonces aparecen primero los que más le han vendido en esa categoría.

**Módulo:** `purchasing` · **Rol:** aprobador, quien elabora órdenes

### HU-PUR-008: Verificar una orden firmada

**Como** usuario de compras o de tesorería, **quiero** comprobar el código de verificación de una orden, **para** saber que no cambió después de firmarse.

- [ ] **CA1:** Dado que escribo el código de una orden firmada, cuando verifico, entonces veo quién la firmó, cuándo y que su contenido coincide.
- [ ] **CA2:** Dado que el código no existe o el contenido ya no coincide, cuando verifico, entonces se indica que no es válido.
- [ ] **CA3:** Dado que no tengo sesión o no soy de compras o tesorería, cuando intento verificar, entonces se me niega.
- [ ] **CA4:** Dado que soy de tesorería, cuando entro a compras, entonces veo solo las órdenes aprobadas y puedo descargar sus PDF, pero no crear, firmar ni anular.

**Módulos:** `purchasing`, `security` · **Rol:** aprobador, quien elabora órdenes, tesorería (`treasury`)

---

## Atención al cliente (`HU-SER`)

### HU-SER-001: Enviar una PQRSF

**Como** usuario con cuenta, **quiero** enviar una petición, queja, reclamo, sugerencia o felicitación, **para** que la empresa la atienda.

- [ ] **CA1:** Dado que inicié sesión, cuando lleno el tipo y la descripción y envío, entonces queda radicada a mi nombre y se me confirma.
- [ ] **CA2:** Dado que no he iniciado sesión o mi correo no está verificado, cuando intento enviarla, entonces se me pide iniciar sesión o verificar el correo.
- [ ] **CA5:** Dado que superé el límite de PQRSF del periodo, cuando intento enviar otra, entonces no se permite y se me dice cuándo puedo volver a hacerlo.
- [ ] **CA3:** Dado que adjunto un soporte en PDF, JPG o PNG, cuando lo envío, entonces el archivo queda guardado con la PQRSF.
- [ ] **CA4:** Dado que adjunto un ZIP u otro tipo de archivo, cuando intento enviarlo, entonces se rechaza.

**Módulos:** `customer_service`, `storage` · **Evento:** `PqrsfSubmitted` · **Rol:** usuario con cuenta y correo verificado

### HU-SER-002: Postularme a un empleo

**Como** persona interesada con cuenta, **quiero** enviar mi hoja de vida, **para** postularme en la empresa.

- [ ] **CA1:** Dado que inicié sesión, cuando elijo un área, adjunto mi hoja de vida en PDF y envío, entonces la postulación queda registrada a mi nombre.
- [ ] **CA2:** Dado que el archivo no es PDF, cuando intento enviarlo, entonces se rechaza.
- [ ] **CA3:** Dado que no he iniciado sesión o mi correo no está verificado, cuando intento postularme, entonces se me pide iniciar sesión o verificar el correo.
- [ ] **CA4:** Dado que superé el límite de postulaciones del periodo, cuando intento otra, entonces no se permite.
- [ ] **CA5:** Dado que ya me postulé, cuando entro a mi cuenta, entonces veo mis postulaciones y su fecha.

**Módulos:** `customer_service`, `storage` · **Evento:** `JobApplicationSubmitted` · **Rol:** usuario con cuenta y correo verificado

### HU-SER-003: Escribir a la empresa

**Como** cualquier persona, **quiero** enviar un mensaje de contacto, **para** hacer una consulta general.

- [ ] **CA1:** Dado que lleno nombre, correo y mensaje, cuando envío, entonces el mensaje queda registrado.
- [ ] **CA2:** Dado que el correo no es válido, cuando intento enviar, entonces no se permite.
- [ ] **CA3:** Dado que no paso la verificación contra bots, cuando intento enviar, entonces no se permite.
- [ ] **CA4:** Dado que desde la misma IP se superó el límite de mensajes, cuando intento enviar otro, entonces no se permite por un tiempo.

**Módulo:** `customer_service` · **Rol:** cualquiera, sin iniciar sesión

### HU-SER-004: Gestionar las PQRSF

**Como** responsable de recursos humanos o administrador, **quiero** listar y responder las PQRSF, **para** cumplir con los clientes.

- [ ] **CA1:** Dado que hay PQRSF registradas, cuando entro al panel, entonces las veo en una lista con su tipo, su fecha y su estado, y las puedo filtrar.
- [ ] **CA2:** Dado que abro una PQRSF, cuando su soporte tiene menos de 90 días, entonces lo puedo descargar; si tiene más, veo que el archivo ya se borró.
- [ ] **CA3:** Dado que no tengo permiso, cuando intento entrar al panel, entonces se me niega.
- [ ] **CA4:** Estados y plazos de respuesta (por confirmar).

**Módulos:** `customer_service`, `storage` · **Rol:** recursos humanos (`human_resources`), administrador

### HU-SER-005: Consultar las postulaciones

**Como** responsable de recursos humanos o administrador, **quiero** listar las postulaciones, **para** revisar las hojas de vida que llegan.

- [ ] **CA1:** Dado que hay postulaciones, cuando entro al panel, entonces las veo con el área, la fecha y los datos de la persona, y las puedo filtrar por área.
- [ ] **CA2:** Dado que abro una postulación, cuando su hoja de vida tiene menos de 90 días, entonces la puedo descargar; si tiene más, el registro sigue pero el archivo ya se borró.
- [ ] **CA3:** Dado que no tengo permiso, cuando intento entrar, entonces se me niega.

**Módulos:** `customer_service`, `storage` · **Rol:** recursos humanos (`human_resources`), administrador

---

## Seguridad (`HU-SEC`)

Las reglas de detalle están en [security-rules.md](../00-governance/security-rules.md).

### HU-SEC-001: Registrarme

**Como** persona nueva, **quiero** crear mi cuenta, **para** usar la plataforma.

- [x] **CA1:** Dado que lleno mis datos, cuando acepto la política de tratamiento de datos y me registro, entonces mi cuenta queda pendiente de activación y me llega un código por correo.
- [x] **CA2:** Dado que no acepto la política, cuando intento registrarme, entonces no se permite.
- [x] **CA3:** Dado que el correo ya está registrado, cuando intento registrarme, entonces no se permite.

**Módulo:** `security` · **Eventos:** `UserRegistered`, `PolicyAccepted` · **Rol:** cualquiera

### HU-SEC-002: Iniciar sesión

**Como** usuario, **quiero** entrar con mi correo y contraseña o con mi cuenta de Google, **para** usar lo que me corresponde.

- [x] **CA1:** Dado que mis datos son correctos, cuando inicio sesión, entonces entro con mis roles.
- [x] **CA2:** Dado que fallo 5 veces en 15 minutos, cuando intento de nuevo, entonces mi cuenta queda bloqueada 15 minutos.
- [x] **CA3:** Dado que elijo Google, cuando autorizo, entonces entro con la cuenta vinculada a ese correo.

**Módulo:** `security` · **Evento:** `AccountLocked` · **Rol:** usuario registrado

### HU-SEC-003: Recuperar mi contraseña

**Como** usuario, **quiero** recuperar mi contraseña, **para** volver a entrar si la olvido.

- [x] **CA1:** Dado que pido recuperarla, cuando escribo mi correo, entonces me llega un código de 6 dígitos que vence a los 15 minutos.
- [x] **CA2:** Dado que el código es correcto, cuando escribo una contraseña nueva, entonces queda cambiada y se cierran todas mis sesiones.
- [x] **CA3:** Dado que la contraseña nueva es una de mis últimas 5, cuando intento usarla, entonces no se permite.

**Módulo:** `security` · **Rol:** usuario registrado

### HU-SEC-004: Cerrar sesión

**Como** usuario, **quiero** cerrar mi sesión, **para** que nadie más use mi cuenta en ese dispositivo.

- [x] **CA1:** Dado que tengo una sesión abierta, cuando la cierro, entonces queda revocada y debo volver a iniciar sesión.
- [x] **CA2:** Dado que tengo la cuenta abierta en varios dispositivos, cuando entro a mis sesiones, entonces veo cada una con el dispositivo, la IP aproximada y cuándo vence, y la de este dispositivo marcada.
- [x] **CA3:** Dado que no reconozco una sesión, cuando la cierro o cierro todas las demás, entonces quedan revocadas y la de este dispositivo sigue abierta.
- [ ] **CA4:** Dado que cierro una sesión desde otro dispositivo, cuando esa sesión intenta usar la cuenta, entonces el servidor la rechaza al momento y su pantalla abierta lleva a iniciar sesión con el aviso "Tu sesión se cerró", sin esperar a que venza el token.
- [ ] **CA5:** Dado que voy a cerrar otra sesión o todas las demás, cuando confirmo, entonces me pide la contraseña otra vez; si la escribo mal, no se cierra nada y cuenta como intento fallido.
- [ ] **CA6:** Dado que alguien escribe mal la contraseña varias veces al intentar cerrar mis otras sesiones, cuando el intento fallido bloquea la cuenta, entonces se cierra esa sesión (las demás siguen abiertas) y me llega un aviso y un correo "Cerramos una sesión que tal vez no era tuya", distinto del de la cuenta bloqueada al ingresar.

**Módulo:** `security` · **Rol:** usuario registrado · **Pantalla:** `/cuenta/sesiones`

### HU-SEC-005: Asignar roles

**Como** administrador, **quiero** asignar y quitar roles a los usuarios, **para** controlar qué puede hacer cada uno.

- [x] **CA1:** Dado que elijo un usuario, cuando le asigno uno o varios roles, entonces queda con esos permisos.
- [x] **CA2:** Dado que cambio los roles de alguien, cuando guardo, entonces queda en la auditoría quién lo hizo y cuándo.
- [x] **CA3:** Dado que no soy administrador, cuando intento asignar roles, entonces se me niega.
- [ ] **CA4:** Dado que una cuenta está bloqueada por intentos fallidos, cuando la veo en la lista de usuarios o en su detalle, entonces dice "Bloqueada hasta las…" junto a su estado y puedo desbloquearla; al vencer el bloqueo, la etiqueta desaparece sola.
- [ ] **CA5:** Dado que reviso la auditoría, cuando filtro, entonces busco a quien hizo el cambio por su nombre o correo entre las cuentas internas, lo que cambió (un usuario, una agencia o un producto) por su nombre, y un rango de fechas, sin pegar ningún id.

**Módulo:** `security` · **Rol:** administrador · **Pantallas:** `/panel/usuarios` y `/panel/auditoria`

---

## Integración con el ERP (`HU-ERP`)

### HU-ERP-001: Importar un reporte del ERP

**Como** administrador, **quiero** subir los reportes que exporta el ERP, **para** actualizar clientes, ventas y catálogo.

- [x] **CA1:** Dado que subo un reporte, cuando termina la importación, entonces veo un resumen con lo cargado, los errores y los avisos.
- [x] **CA2:** Dado que el reporte tiene un formato que no se reconoce, cuando lo subo, entonces se rechaza sin cambiar los datos actuales.
- [ ] **CA3:** Dado que la importación termina, cuando ocurre, entonces cada módulo actualiza lo suyo. Clientes ya se actualiza con el maestro de clientes ([erp-reports.md](../06-data/erp-reports.md)); el inventario, las ventas y las listas de precios llegan con sus reportes ([Q-035](../15-project-control/open-questions.md#q-035)).

**Módulo:** `erp_integration` · **Eventos:** `ErpImportCompleted`, `ErpImportFailed` · **Rol:** administrador

---

## Archivos (`HU-STO`)

### HU-STO-001: Reemplazar la imagen de un producto

**Como** administrador del catálogo, **quiero** subir o reemplazar la imagen de un producto, **para** que el catálogo se vea al día.

- [x] **CA1:** Dado que reemplazo una imagen, cuando la guardo, entonces queda una versión nueva y la anterior se conserva.
- [x] **CA2:** Dado que se reemplaza la imagen, cuando ocurre, entonces queda en el registro de cambios quién lo hizo y cuándo.
- [x] **CA3:** Dado que se reemplaza la imagen, cuando un asesor actualiza su catálogo sin internet, entonces baja la imagen nueva. La app de campo la baja con `GET /files/changes` al actualizar Descargas; una imagen que no cambió no se baja otra vez.

**Módulos:** `storage`, `catalog` · **Evento:** `FileVersionCreated` · **Rol:** administrador. La imagen se agrega al producto en el panel del catálogo; un rol propio para el catálogo depende de [Q-002](../15-project-control/open-questions.md#q-002).

---

## Ubicaciones (`HU-LOC`)

### HU-LOC-001: Consultar las agencias y sus municipios

**Como** coordinador de mercadeo o asesor comercial, **quiero** consultar las agencias y los municipios que atiende cada una, **para** saber qué agencia le corresponde a un cliente o a una ruta.

- [x] **CA1:** Dado que entro a las agencias, cuando las veo, entonces aparecen con su municipio, si es la sede principal y los municipios que atienden.
- [x] **CA2:** Dado que busco un municipio, cuando escribo su nombre con o sin tildes, entonces veo qué agencia lo atiende.
- [x] **CA3:** Dado que un municipio no lo atiende ninguna agencia, cuando lo busco, entonces se indica que está fuera de cobertura.
- [x] **CA4:** Dado que no soy administrador, cuando intento cambiar la cobertura de una agencia, entonces se me niega.
- [x] **CA5:** Dado que visito Contacto sin sesión, cuando escojo una agencia, entonces veo los municipios que atiende, sacados de la misma cobertura del panel (`GET /locations/coverage`). Las agencias inactivas no aparecen.

**Módulo:** `locations` · **Evento:** `AgencyCoverageChanged` (al cambiar la cobertura) · **Rol:** asesor comercial y mercaderista (el coordinador de mercadeo entra cuando exista su rol, [Q-002](../15-project-control/open-questions.md#q-002)); administrador para cambiarla; cualquiera, sin sesión, para ver la cobertura (CA5) · **Pantallas:** `/panel/ubicaciones`, el detalle de cada agencia y `/contacto`
