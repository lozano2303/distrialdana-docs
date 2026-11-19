# Historias de usuario — Plataforma Distrialdana

> Lo que cada usuario necesita hacer en la plataforma, con criterios de aceptación verificables.
>
> **Estado:** borrador. Por ahora cubre los contextos principales, Catálogo y Cotizaciones, y las Notificaciones que estos usan.
> Las historias salen del prototipo de la fase 1 y del [alcance](../01-context/scope.md); ninguna está aprobada todavía.

---

## Catálogo (`HU-CAT`)

### HU-CAT-001: Ver el catálogo por línea y aliado

**Como** cliente, **quiero** recorrer el catálogo por línea y por aliado, **para** encontrar los productos que vende la distribuidora.

- [ ] **CA1:** Dado que entro al catálogo, cuando elijo una línea (confitería, comida o aseo), entonces veo los aliados de esa línea.
- [ ] **CA2:** Dado que estoy en un aliado, cuando elijo una categoría, entonces veo solo los productos de esa categoría.
- [ ] **CA3:** Dado que un producto está inactivo, cuando recorro el catálogo, entonces no aparece.

**Módulo:** `catalog` · **Rol:** cualquiera, sin iniciar sesión

### HU-CAT-002: Ver el detalle de un producto

**Como** cliente, **quiero** ver el detalle de un producto con sus presentaciones, **para** elegir la que necesito.

- [ ] **CA1:** Dado que abro un producto, cuando cargo su detalle, entonces veo su nombre comercial, su marca y cada presentación con su referencia y su empaque.
- [ ] **CA2:** Dado que una presentación tiene stock, cuando veo el detalle, entonces se muestra cuántas cajas hay disponibles.
- [ ] **CA3:** Dado que una presentación no tiene stock, cuando veo el detalle, entonces aparece como **agotada** y no se puede agregar al carrito.

**Módulo:** `catalog` · **Rol:** cualquiera

### HU-CAT-003: Buscar en el catálogo

**Como** cliente o asesor, **quiero** buscar en todo el catálogo, **para** llegar rápido a un producto.

- [ ] **CA1:** Dado que escribo un texto, cuando busco, entonces encuentro coincidencias por nombre, referencia, marca, aliado, categoría o presentación.
- [ ] **CA2:** Dado que escribo con o sin tildes y en mayúsculas o minúsculas, cuando busco, entonces obtengo los mismos resultados.
- [ ] **CA3:** Dado que no hay coincidencias, cuando busco, entonces veo un mensaje claro de que no se encontró nada.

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

- [ ] **CA1:** Dado que no he iniciado sesión, cuando intento agregar al carrito, entonces se me pide iniciar sesión.
- [ ] **CA2:** Dado que una presentación tiene stock, cuando la agrego con una cantidad de cajas, entonces queda en mi carrito y esas cajas quedan **reservadas** para mí.
- [ ] **CA3:** Dado que la presentación ya está en el carrito, cuando la agrego de nuevo, entonces se suman las cajas en la misma línea.
- [ ] **CA4:** Dado que escribo una cantidad que no es un número entero mayor que cero, cuando la agrego, entonces se rechaza con un mensaje.
- [ ] **CA5:** Dado que pido más cajas de las disponibles, cuando la agrego, entonces **no se permite** y se me dice cuántas hay.
- [ ] **CA6:** Dado que tengo cajas reservadas, cuando veo mi carrito, entonces veo cuánto tiempo me queda para solicitar la cotización.
- [ ] **CA7:** Dado que se acaba el tiempo de la reserva sin que solicite la cotización, cuando vuelvo al carrito, entonces las cajas se liberaron y se me avisa.

**Módulo:** `quotes` · **Eventos:** `StockReserved`, `StockReservationExpired` · **Rol:** cliente

**Nota:** la reserva dura entre 5 y 10 minutos (por confirmar con la gerencia el tiempo exacto, y si el stock se reserva desde el carrito o solo al confirmar).

### HU-QUO-002: Solicitar una cotización

**Como** cliente, **quiero** enviar mi carrito como solicitud de cotización, **para** que el asesor me dé los precios.

- [ ] **CA1:** Dado que mi carrito tiene productos, cuando solicito la cotización, entonces se crea una cotización **en revisión** con un número propio y mi carrito queda vacío.
- [ ] **CA2:** Dado que mi carrito está vacío, cuando intento solicitar, entonces no se permite.
- [ ] **CA3:** Dado que envié la solicitud, cuando reviso mis cotizaciones, entonces aparece como "esperando al asesor".

**Módulo:** `quotes` · **Evento:** `QuoteRequested` · **Rol:** cliente

### HU-QUO-003: Revisar una solicitud y enviar precios

**Como** asesor comercial, **quiero** revisar las solicitudes y ponerles precio, **para** enviarle la cotización al cliente.

- [ ] **CA1:** Dado que hay solicitudes en revisión, cuando entro a mis pendientes, entonces las veo con su cliente y sus productos.
- [ ] **CA2:** Dado que reviso una solicitud, cuando pongo los precios por caja y la envío, entonces pasa a **cotizada**.
- [ ] **CA3:** Dado que el cliente tiene lista de precios, cuando abro la solicitud, entonces los precios se proponen desde esa lista (por confirmar cómo se define la lista).
- [ ] **CA4:** Dado que no soy asesor, cuando intento poner precios, entonces se me niega.

**Módulo:** `quotes` · **Evento:** `QuotePriced` · **Rol:** asesor comercial

### HU-QUO-004: Confirmar una cotización

**Como** cliente, **quiero** confirmar la cotización con la forma de pago y el lugar de entrega, **para** convertirla en pedido.

- [ ] **CA1:** Dado que tengo una cotización **cotizada**, cuando elijo forma de pago y lugar de entrega y confirmo, entonces se crea un pedido con número propio.
- [ ] **CA2:** Dado que elijo "otra dirección", cuando confirmo, entonces el pedido queda con la nota de que el asesor confirmará la dirección.
- [ ] **CA3:** Dado que la cotización sigue **en revisión**, cuando intento confirmarla, entonces no se permite.
- [ ] **CA4:** Dado que falta la forma de pago o la entrega, cuando intento confirmar, entonces no se permite.

**Módulo:** `quotes` · **Evento:** `OrderPlaced` · **Rol:** cliente

### HU-QUO-005: Ajustar las cantidades de una cotización

**Como** cliente, **quiero** devolver una cotización al carrito, **para** cambiar las cantidades antes de pedir de nuevo.

- [ ] **CA1:** Dado que tengo una cotización en revisión o cotizada, cuando elijo ajustar, entonces sus productos vuelven a mi carrito y la cotización queda **devuelta al carrito**.
- [ ] **CA2:** Dado que la cotización ya es pedido, cuando intento ajustarla, entonces no se permite.

**Módulo:** `quotes` · **Evento:** `QuoteReturnedToCart` · **Rol:** cliente

### HU-QUO-006: Cancelar una cotización

**Como** cliente, **quiero** cancelar una cotización, **para** dejarla sin efecto.

- [ ] **CA1:** Dado que tengo una cotización en revisión o cotizada, cuando la cancelo, entonces queda **cancelada** y no vuelve a cambiar.
- [ ] **CA2:** Dado que la cotización ya es pedido, cuando intento cancelarla, entonces no se permite (por confirmar si un pedido se puede cancelar de otra forma).

**Módulo:** `quotes` · **Evento:** `QuoteCancelled` · **Rol:** cliente

### HU-QUO-007: Ver mis cotizaciones

**Como** cliente, **quiero** ver el historial de mis cotizaciones, **para** saber en qué va cada una.

- [ ] **CA1:** Dado que tengo cotizaciones, cuando entro a "Mis cotizaciones", entonces veo cada una con su número, fecha, estado y total.
- [ ] **CA2:** Dado que una cotización está en revisión, cuando la veo en la lista, entonces en lugar del total dice que espera al asesor.
- [ ] **CA3:** Dado que soy cliente, cuando veo el historial, entonces solo aparecen mis cotizaciones.

**Módulo:** `quotes` · **Rol:** cliente

### HU-QUO-008: Conversar con el asesor sobre una cotización

**Como** cliente o asesor comercial, **quiero** un chat dentro de cada cotización, **para** comunicarnos de forma más ágil que por teléfono.

- [ ] **CA1:** Dado que abro una cotización, cuando escribo un mensaje, entonces queda en la conversación de esa cotización.
- [ ] **CA2:** Dado que la otra persona tiene la cotización abierta, cuando envío un mensaje, entonces lo ve en tiempo real.
- [ ] **CA3:** Dado que la otra persona no tiene la cotización abierta, cuando envío un mensaje, entonces le llega una notificación.
- [ ] **CA4:** Dado que estoy en el chat, cuando necesito una acción común (confirmar, ajustar, cancelar, preguntar), entonces tengo opciones rápidas además de poder escribir.
- [ ] **CA5:** Dado que no soy el cliente de la cotización ni el asesor que la atiende, cuando intento abrir su chat, entonces se me niega.

**Módulos:** `quotes`, `notifications` · **Evento:** `QuoteMessageSent` · **Rol:** cliente, asesor comercial

---

## Notificaciones (`HU-NOT`)

### HU-NOT-001: Recibir notificaciones

**Como** usuario de la plataforma, **quiero** recibir avisos de lo que me toca, **para** no tener que revisar todo el tiempo.

- [ ] **CA1:** Dado que ocurre algo que me concierne, cuando se genera el aviso, entonces me llega dentro de la plataforma.
- [ ] **CA2:** Dado que el aviso es importante, cuando se genera, entonces también me llega por correo (por confirmar qué avisos van por correo).
- [ ] **CA3:** Dado que tengo avisos sin leer, cuando entro a la plataforma, entonces veo cuántos son y puedo marcarlos como leídos.
- [ ] **CA4:** Dado que un aviso no corresponde a mi usuario, cuando reviso mis notificaciones, entonces no aparece.

**Módulo:** `notifications` · **Rol:** cualquier usuario con sesión

**Nota:** los avisos van en español; no hay varios idiomas por ahora.

---

## Pendientes en este documento

Las historias de los demás contextos se agregan después: Clientes, Mercadeo, Compras, Atención al cliente, Seguridad e Integración con el ERP.
