# Ajustar las cantidades de una cotización — Plataforma Distrialdana

> Especificación de la quinta parte de las cotizaciones: el cliente devuelve una cotización abierta a su carrito para cambiar las cajas y enviarla de nuevo, sin perder lo que tenía apartado. Se aprueba antes de programar.
>
> **Estado:** borrador (2026-12-16). Lo que sigue abierto va con "(por confirmar)".

---

## Para qué

Que el cliente que pidió mal una cantidad la corrija sin cancelar y armar el carrito desde cero. Hoy tiene que hacerlo así ([quote-request.md](./quote-request.md#reglas)), y mientras tanto otro cliente se puede quedar con sus cajas.

**Historias, en la v0.2** ([user-stories.md](../04-requirements/user-stories.md)):
- HU-QUO-005 "Ajustar las cantidades de una cotización".
- Cierra HU-QUO-015 CA3: ajustar detiene los plazos del cliente ([quote-deadlines.md](./quote-deadlines.md#los-plazos)).

**Lo que sería un fracaso aunque funcione:**
- Que al ajustar el cliente pierda cajas que tenía apartadas porque otro las tomó en el camino.
- Que se mezclen los productos de la cotización con otros que ya estaban en el carrito sin que el cliente lo note.
- Que una cotización devuelta siga venciendo, mandando recordatorios o apareciendo en Pendientes.
- Que quede a medias: la cotización cerrada y el carrito vacío, o el carrito lleno y la cotización abierta.
- Que ajustar cuente como cancelación para el límite del día.

## Qué se decidió (2026-12-16)

- **Solo con el carrito vacío.** Si el carrito tiene productos, no se ajusta: el cliente lo envía o lo vacía primero. Así lo que ve en el carrito es exactamente lo que tenía la cotización.
- **Las cajas pasan apartadas de la cotización al carrito,** con 5 minutos nuevos de reserva. No se liberan y se vuelven a reservar, porque en ese momento otro cliente se las podría llevar.
- **Todo en una sola operación** de la API: la web no arma el carrito producto por producto.

## A1. Ajustar

En el detalle de una cotización **en revisión o cotizada**, junto a **Cancelar solicitud**:

```
[ Confirmar como pedido ]   [ Ajustar cantidades ]   [ Cancelar solicitud ]
```

(**Confirmar como pedido** solo aparece si está cotizada, como hoy.)

Al tocar **Ajustar cantidades** se abre una confirmación corta:

```
¿Ajustar las cantidades?
Esta solicitud se cierra y sus productos vuelven a tu carrito,
con las cajas apartadas por 5 minutos. Para seguir, la envías de nuevo.
[ Ajustar ]   [ Volver ]
```

- **Si está cotizada,** agrega: "Los precios de esta cotización se pierden: el asesor la cotiza de nuevo".
- **Si el carrito tiene productos,** en vez de la confirmación dice: "Tu carrito tiene productos. Envíalo o vacíalo para ajustar esta cotización." con el enlace **Ver mi carrito**. La API lo revisa igual (`cart_not_empty`).
- **Al ajustar** lleva a `/carrito`, que anuncia: "Los productos de COT-2026-000124 volvieron a tu carrito. Cambia las cajas y envíala de nuevo."
- **Si en el camino la cotización cambió** (el asesor puso precios, venció o se confirmó en otra pestaña), ve en qué quedó, como hoy al cancelar (`quote_closed`). Si el asesor solo puso precios, puede ajustarla igual.

## A2. Después de ajustar

- **El carrito** queda para la sucursal de la cotización, con sus productos y cajas, y el reloj de 5 minutos como cuando arma uno nuevo ([cart.md](./cart.md)). Desde ahí cambia las cajas, quita o agrega, y la envía como siempre: sale una cotización nueva con otro número.
- **Un producto que salió del catálogo** mientras tanto vuelve como "No disponible", como ya lo muestra el carrito, y lo tiene que quitar para enviar.
- **La cotización devuelta** sigue en Mis cotizaciones con el estado **Devuelta al carrito**. En el detalle dice: "La devolviste a tu carrito el 16 dic, 10:05 a. m." y ya no tiene acciones.
- **Si el carrito vence** sin que la envíe, pasa lo de siempre: las cajas se liberan y los productos siguen ahí.

## A3. Lo que ve el asesor

- **Si nadie la había tomado,** desaparece de Pendientes para toda la agencia, como cuando el cliente la cancela.
- **Si la había tomado,** le llega el aviso y en Mías y en el detalle aparece **Devuelta al carrito**: "El cliente la devolvió a su carrito para ajustar las cantidades". Si estaba poniendo precios, al enviar ve que la cotización ya terminó (`quote_closed`), como hoy.
- **La nueva solicitud** llega a Pendientes como cualquier otra (por confirmar si se le asigna de una vez al asesor que tenía la anterior).

## Reglas

- **Solo el cliente dueño** ajusta, y solo si la cotización está **en revisión o cotizada**. Pedido, Cancelada y Devuelta al carrito no se ajustan (HU-QUO-005 CA2).
- **El carrito debe estar vacío.** Si tiene algo, no cambia nada.
- **La sucursal debe poder reservar:** si la cuenta está suspendida, el registro ya no está aprobado o la sucursal se deshabilitó, no se ajusta. El cliente puede cancelarla.
- **Devuelta al carrito es un estado final.** La cotización no vuelve a cambiar.
- **Ajustar no cuenta como cancelación** para el límite del día ([quote-request.md](./quote-request.md#reglas)). Sí libera su cupo de cotizaciones abiertas, así que la nueva se puede enviar.
- **Detiene los plazos:** los recordatorios y el vencimiento de la cotización quedan en null.

## Avisos

| A quién | Cuándo | Qué dice |
|---------|--------|----------|
| El asesor que la tomó | El cliente la devolvió al carrito | "COT-2026-000124 de Tienda Ficticia volvió al carrito: el cliente va a ajustar las cantidades." |

- **Va en la campana** con el enlace a `/panel/cotizaciones/{quoteId}`, por el Outbox con el evento `QuoteReturnedToCart` ([domain-events.md](../02-domain/domain-events.md)). Tipo nuevo: `quote_returned_to_cart`.
- **Al cliente no le llega aviso:** la acción es suya y la ve en pantalla.
- **Si nadie la había tomado,** no hay aviso: solo sale de Pendientes.

## Datos

- **`quotes.quote`:** el estado `returned_to_cart`, que ya existe en el modelo ([07-quotes.dbml](../06-data/models/07-quotes.dbml)), y una columna nueva **`returned_at timestamptz`** para la hora del detalle. Al devolverla se ponen en null `next_reminder_at`, `review_expires_at`, `offer_reminder_at` y `offer_expires_at`, sube la `version` y se anota en `quote_status_history` con `changed_by` del cliente.
- **`quotes.cart`:** queda con la sucursal (`customer_id`) de la cotización y los renglones de `quote_item` (presentación y cajas), con la reserva que vence en 5 minutos. Sube su `version`.
- **`catalog.stock_reservation`:** las filas de la cotización pasan al carrito: `status` de `in_review` a `in_cart`, `cart_id` del carrito, `quote_id` en null, `expires_at` en 5 minutos y `in_review_since` en null. Es lo contrario de enviar.
- **`notifications`:** el tipo `quote_returned_to_cart` con su plantilla en la campana.

## Cómo se devuelve sin equivocarse

En una sola transacción:

1. **Se bloquea el carrito y después la cotización,** en ese orden, el mismo que usa enviar. Así ajustar y enviar a la vez no se cruzan.
2. **Se revisa** que la cotización sea del cliente y siga abierta, que el carrito esté vacío y que la sucursal pueda reservar.
3. **Se pasa la cotización a `returned_to_cart`** con sus plazos en null.
4. **Se llenan el carrito y su sucursal,** y las reservas pasan de la cotización al carrito con 5 minutos nuevos.
5. **Se publica `QuoteReturnedToCart`** en el Outbox.

**Contra la carrera con el asesor o el worker:** ajustar usa el mismo bloqueo de la cotización que poner precios, confirmar, cancelar y vencer. Gana el primero; el otro ve en qué quedó.

**Módulos:** la operación vive en `quotes`. El paso de las reservas va por el puerto `Stock`, con un método nuevo (`moveToCart`, lo contrario de `moveToReview`) que implementa `catalog` (ADR-012).

## API

En `07-quotes.yaml`, la ruta que ya existe, completa:

| Dónde | Cambio |
|-------|--------|
| `POST /quotes/{quoteId}/return-to-cart` | Responde `200` con el `Cart` y su `ETag`. Errores: `404 quote_not_found`; `409 quote_closed` (con `quoteStatus`); `409 cart_not_empty`; `409` de la sucursal: `registration_not_approved` y `branch_cannot_reserve` |
| `Quote` | `returnedAt`, null salvo en `returned_to_cart` |

- **Sin `If-Match`,** como cancelar: la cotización se revisa bloqueada.
- **El carrito** que responde es el mismo de `GET /cart`, con su reserva y sus renglones.

## En vivo

- **`/topic/quotes/{quoteId}`** dice que cambió, como al cancelar: otra pestaña del cliente o el detalle del asesor pasan a Devuelta al carrito.
- **Si estaba sin tomar,** la cola `/user/queue/quote-requests` de la agencia la quita de Pendientes con el mismo mensaje que al cancelarla.
- **El carrito** avisa a sus pestañas abiertas que cambió, como cuando el cliente agrega desde otra.

## Accesibilidad

- La confirmación es un diálogo con el foco en **Volver**, y Escape lo cierra, como el de cancelar.
- Al llegar al carrito el aviso se anuncia con `role="status"` y el foco va al título del carrito.
- **Devuelta al carrito** se dice en texto, no solo con un color.

## Cómo se prueba

- **La API:**
  - Ajustar una en revisión y una cotizada: el carrito queda con la sucursal, los productos y las cajas; la cotización en `returned_to_cart` con `returnedAt`; las reservas en el carrito con 5 minutos; los plazos en null.
  - Las cajas no se liberan en ningún momento: el disponible de la agencia no cambia.
  - No se ajusta: un pedido, una cancelada, una devuelta, la de otro cliente (404), con el carrito con productos, con la cuenta suspendida o la sucursal deshabilitada. En todos, nada cambia.
  - Ajustar no cuenta para el límite de cancelaciones y libera el cupo de abiertas.
  - El aviso al asesor que la tomó, una vez; sin aviso si nadie la había tomado.
  - Ajustar y poner precios a la vez, ajustar y vencer a la vez, ajustar y enviar el carrito a la vez: solo pasa uno.
  - Un producto que salió del catálogo vuelve al carrito como no disponible.
- **Web:** el botón en las dos, la confirmación con y sin precios, el aviso de carrito con productos, la llegada al carrito con el anuncio y el foco, el estado en Mis cotizaciones y el detalle, y lo que ve el asesor. En el navegador, en escritorio y celular.

## Orden de entrega

Cada una con su PR, docs antes que código:

1. **Contrato y modelo:** la ruta completa, `returnedAt`, la columna `returned_at`, el tipo de aviso y el evento con su nueva consecuencia.
2. **La API:** ajustar, el paso de las reservas, el aviso y el tiempo real. Hecha el 2026-12-17.
3. **La web:** el botón, la confirmación, el carrito y lo que ve el asesor. Hecha el 2026-12-17.

## Fuera de esta entrega

- Ajustar sin pasar por el carrito, cambiando las cajas en la misma cotización.
- Juntar la cotización con un carrito que ya tiene productos.
- Que la nueva solicitud le llegue directo al asesor de la anterior.
- El chat (HU-QUO-008), donde el asesor le puede pedir al cliente que la ajuste.

## Para confirmar

| Qué | Propuesta | Pregunta |
|-----|-----------|----------|
| La nueva solicitud y el asesor de la anterior | Llega a Pendientes como cualquier otra | — |
| Aviso al cliente | Ninguno: la acción es suya | — |

Ninguna frena la construcción.
