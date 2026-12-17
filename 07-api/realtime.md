# Tiempo real — Plataforma Distrialdana

> Cómo se conecta la web o la app al proceso de tiempo real, a qué se puede suscribir cada usuario y qué mensajes llegan.
>
> **Estado:** borrador. Sale del [ADR-010](../05-architecture/decisions/ADR-010-realtime-websocket-stomp.md) y de los [eventos del dominio](../02-domain/domain-events.md).
>
> **Ya implementado en el monorepo:** la conexión, la autenticación en el `CONNECT`, el cierre al vencer el token, `/user/queue/notifications`, `/user/queue/errors`, y el stock y `/user/queue/cart` del [carrito](../12-ux-ui/cart.md#en-vivo). Los demás `/topic/…` llegan con las cotizaciones: mientras tanto, el servidor niega esas suscripciones.

---

## Idea general

- **El tiempo real solo avisa.** Lo que llega por WebSocket ya está guardado en la base. Si la conexión se cae, no se pierde nada: al volver, la web o la app piden por REST lo que pasó mientras tanto.
- **Se escribe por REST y se recibe por WebSocket.** Un mensaje del chat se envía con `POST /api/v1/quotes/quotes/{quoteId}/messages`, que valida, guarda y aplica los límites. El tiempo real lo entrega a la otra persona.
- **Una conexión por usuario.** Por ella llegan el chat, el stock, los avisos y los pendientes.
- Solo se conecta quien inició sesión. Un visitante del catálogo público ve el stock al cargar la página, sin conexión en tiempo real.

---

## Conexión

| Pieza | Valor |
|-------|-------|
| Dirección | `wss://[dominio]/ws` (dominio por confirmar). Caddy la manda al proceso de tiempo real |
| Protocolo | STOMP sobre WebSocket, sin SockJS ([ADR-010](../05-architecture/decisions/ADR-010-realtime-websocket-stomp.md)) |
| Autenticación | El token de acceso en el encabezado `Authorization: Bearer …` del `CONNECT` de STOMP. **Nunca** en la URL |
| Latidos | Cada 10 segundos en los dos sentidos. Mantienen viva la conexión a través de Cloudflare y avisan si se cayó |
| Token vencido | El servidor revisa cada 30 segundos y cierra la conexión con el código `4001` ("El token de acceso venció"). La web o la app renuevan el token ([authentication.md](./authentication.md)) y se vuelven a conectar |
| Sesión cerrada | Al cerrar la sesión (desde otro dispositivo, por cambio de contraseña o por el administrador), el servidor cierra su conexión con el código `4003` ("La sesión se cerró"). Antes de salir, la web intenta renovar su token: si no puede, no se reconecta, borra sus tokens y lleva a iniciar sesión con el aviso. Si puede, la sesión cerrada era una anterior de la misma pestaña (ingresó otra vez sin recargar) y solo se reconecta con el token nuevo. El `CONNECT` con el token de una sesión cerrada recibe `ERROR` |
| Cuenta suspendida o desactivada | Si la sesión se cerró porque el administrador suspendió o desactivó la cuenta, el código es `4004` ("La cuenta se suspendió o se desactivó"). La web hace lo mismo que con `4003`, pero el aviso dice que la cuenta fue suspendida o desactivada y que se comunique con la empresa |
| Aviso desde cualquier página | Con `4003` o `4004` la web lleva a iniciar sesión con el aviso, aunque la persona esté en una página pública como el catálogo |
| Sin token o con uno inválido | El servidor responde `ERROR` al `CONNECT` y cierra la conexión |
| Origen | Solo se aceptan los de `DISTRIALDANA_REALTIME_ALLOWED_ORIGINS` ([environments.md](../10-devops/environments.md)) |
| Reconexión | Con espera creciente: 1, 2, 4, 8… hasta 30 segundos. Al reconectarse, se vuelve a suscribir y pide por REST lo perdido |

Como la autenticación viaja en el `CONNECT` y no en una cookie, otro sitio no puede abrir una conexión a nombre de la persona. Por eso no se usa `@EnableWebSocketSecurity`, que pide un token CSRF en el `CONNECT`: un interceptor propio valida el token de acceso, igual que la API. El handshake HTTP de `/ws` queda abierto en Spring Security, porque la autenticación ocurre dentro de STOMP.

---

## Destinos

| Destino | Qué llega | Quién se puede suscribir |
|---------|-----------|--------------------------|
| `/topic/quotes/{quoteId}` | Mensajes del chat y cambios de la cotización (tomada, devuelta, con precios, cancelada, confirmada, pagada, con la dirección confirmada) | El cliente de la cotización y el asesor que la tomó |
| `/topic/catalog/agencies/{agencyId}/presentations/{presentationId}/stock` | Cajas disponibles de una presentación en una agencia | El cliente, solo en las agencias de sus sucursales; el personal interno, en cualquiera. Se suscribe mientras ve el producto, o en el carrito si no tiene cajas apartadas de él |
| `/user/queue/notifications` | Avisos nuevos de la campana y su número sin leer | Solo el propio usuario |
| `/user/queue/cart` | El carrito cambió en otra pestaña o equipo | Solo el propio usuario |
| `/user/queue/quote-requests` | Solicitudes nuevas sin tomar, tomadas, devueltas a pendientes, canceladas o vencidas | Solo el propio usuario. El servidor se lo manda a los asesores de la agencia de la solicitud, a los que no tienen agencia y al administrador |
| `/user/queue/errors` | Errores de la conexión, como una suscripción negada | Solo el propio usuario |

- **Los destinos `/user/…`** son personales: Spring los entrega a la sesión del usuario que inició sesión, y nadie más los recibe.
- **Lo que el cliente envía:** ningún `SEND` llega a la aplicación, porque se escribe por REST. Si llega uno, se descarta y se avisa por `/user/queue/errors` con `send_not_allowed`.
- **Destinos que no existen:** una suscripción a un destino que todavía no existe se niega y se avisa por `/user/queue/errors` con `subscription_denied`. La conexión sigue abierta.
- **Permisos por recurso:** no basta con el rol. Al suscribirse a `/topic/quotes/{quoteId}`, el servidor revisa que el usuario sea el cliente de esa cotización o el asesor que la tomó. Si no, niega la suscripción y avisa por `/user/queue/errors`.
- **Permiso para ver el stock:** la misma regla de `agencyId` en el catálogo REST. Se revisa al suscribirse; si después le deshabilitan la sucursal, la suscripción dura como mucho hasta que venza el token. Solo vería cuántas cajas hay, y la API ya no le deja apartar.
- **Tope de suscripciones:** 120 por conexión (por confirmar). La que se pasa se niega con `subscription_denied`.
- **Cada módulo registra sus destinos** y decide quién se puede suscribir; `realtime` no conoce las reglas de ninguno.
- Cuando otro asesor toma una cotización, deja de ser visible para los demás: les llega `quote_request_taken` y la quitan de pendientes. Los de `quote-requests` traen el `quoteId` y el `agencyId`: la web vuelve a pedir la lista. Van por una cola personal y no por un destino de la agencia porque la web no sabe la agencia del asesor, y el que no tiene agencia tendría que escuchar todas.

---

## Formato de los mensajes

Todos los mensajes tienen la misma forma, en JSON con las reglas de [guidelines.md](./guidelines.md#formato):

```json
{
  "type": "quote_message_created",
  "occurredAt": "2026-11-20T14:42:00Z",
  "data": {
    "quoteId": "0193a2f4-7c1e-7b3a-9f10-2b4c6d8e0a12",
    "messageId": "0193a2f5-1d2e-7c3b-8a90-1b2c3d4e5f60",
    "senderType": "advisor",
    "body": "Hola, ya te envío los precios.",
    "createdAt": "2026-11-20T14:42:00Z"
  }
}
```

| `type` | Destino | Sale de |
|--------|---------|---------|
| `quote_message_created` | `/topic/quotes/{quoteId}` | `QuoteMessageSent`, y los mensajes del sistema al cambiar de estado. Trae el mensaje completo, con la forma de `Message` |
| `quote_messages_read` | `/topic/quotes/{quoteId}` | La otra persona marcó como leídos los mensajes. Trae `quoteId`, `readerType` (`customer` o `advisor`) y `readAt`: los mensajes de la otra parte hasta esa hora quedan "Visto" |
| `quote_status_changed` | `/topic/quotes/{quoteId}` | `QuoteTaken`, `QuoteReleased`, `QuotePriced`, `QuoteCancelled`, `QuoteReturnedToCart`, `OrderPlaced`, `OrderPaid`, `OrderDeliveryConfirmed`, `QuoteReviewExpired`, `QuoteOfferExpired`… Trae `quoteId` y `version`: la web vuelve a pedir la cotización si la suya es más vieja |
| `quote_request_created` | `/user/queue/quote-requests` | `QuoteRequested` y `QuoteReleased` (vuelve a pendientes) |
| `quote_request_taken` | `/user/queue/quote-requests` | `QuoteTaken` |
| `quote_request_cancelled` | `/user/queue/quote-requests` | `QuoteCancelled`, `QuoteReviewExpired` o `QuoteReturnedToCart` mientras estaba sin tomar |
| `quote_request_expired` | `/user/queue/quote-requests` | `QuoteReviewExpired` |
| `stock_changed` | `/topic/catalog/agencies/{agencyId}/presentations/{presentationId}/stock` | Cambian las cajas apartadas (`StockReserved`), el worker borra las vencidas (`StockReservationExpired`) o cambia el stock (`StockUpdated`) |
| `notification_created` | `/user/queue/notifications` | Cada aviso nuevo de `notifications` |
| `cart_changed` | `/user/queue/cart` | Cada cambio guardado del carrito. No lleva el carrito, solo su `version`: la web lo vuelve a pedir si la suya es más vieja |
| `subscription_denied` | `/user/queue/errors` | Una suscripción negada. `data` trae el `destination` y un `detail` |
| `send_not_allowed` | `/user/queue/errors` | Un `SEND` del cliente, que se descarta |

`notification_created` trae en `data` el aviso con la misma forma que la lista REST (`contracts/03-notifications.yaml`) y el número de la campana:

```json
{
  "type": "notification_created",
  "occurredAt": "2026-11-27T15:38:20Z",
  "data": {
    "notification": {
      "notificationId": "0193a2f4-7c1e-7b3a-9f10-2b4c6d8e0a12",
      "type": "password_changed",
      "title": "Tu contraseña cambió",
      "body": "Tu contraseña se cambió el 27 de noviembre, 10:38 a. m. …",
      "linkPath": "/cuenta/seguridad",
      "read": false,
      "createdAt": "2026-11-27T15:38:20Z"
    },
    "unreadCount": 2
  }
}
```

`stock_changed` y `cart_changed`:

```json
{
  "type": "stock_changed",
  "occurredAt": "2026-12-14T15:38:20Z",
  "data": { "agencyId": 1, "presentationId": "0193a2f4-7c1e-7b3a-9f10-2b4c6d8e0a12", "availableBoxes": 7 }
}
```

```json
{
  "type": "cart_changed",
  "occurredAt": "2026-12-14T15:38:20Z",
  "data": { "version": 12 }
}
```

- **`availableBoxes`** es el mismo número del catálogo con `agencyId`: las cajas de la agencia menos todo lo apartado y vigente, también lo de quien lo recibe. Cero es agotado.
- **`version`** es la del `ETag` de `GET /carts/me`. Quien hizo el cambio ya la tiene por la respuesta, así que no pide nada.
- Los mensajes llevan lo mínimo para actualizar la pantalla. Si hace falta más, la web o la app lo piden por REST.
- `stock_changed` solo dice las cajas disponibles, nunca quién reservó.
- **El último minuto de la reserva no lo avisa el servidor:** lo calcula la web con `reservationExpiresAt` y `serverTime`. El worker pasa cada minuto y no llegaría a tiempo.
- Ningún mensaje lleva tokens ni datos personales que la persona no deba ver.

---

## Cómo llega un evento al proceso de tiempo real

La API, el worker y el tiempo real son procesos distintos ([deployment.md](../05-architecture/deployment.md)), y el intermediario de STOMP vive en memoria del proceso de tiempo real. Hace falta un camino para que, por ejemplo, un mensaje guardado por la API llegue a la conexión del asesor.

Se usa `LISTEN` / `NOTIFY` de PostgreSQL ([ADR-016](../05-architecture/decisions/ADR-016-realtime-event-delivery.md)):

1. Dentro de la transacción del cambio, la API o el worker hacen `pg_notify('realtime', …)` con un mensaje corto: el `type` y los identificadores, por ejemplo `{"type":"notification_created","userId":"…","notificationId":"…"}`. PostgreSQL solo lo entrega si la transacción se confirma; si se deshace, no sale nada.
2. El proceso de tiempo real escucha ese canal (`LISTEN`) en una conexión propia. Cada tipo tiene su ruta: la del módulo que lo publica busca lo que falta por su interfaz, arma el mensaje y lo envía al destino STOMP que corresponde. Si la conexión a la base se cae, vuelve a escuchar con una espera creciente, hasta 30 segundos.
   - **Para el stock,** el aviso lleva la agencia y la lista de presentaciones que cambiaron, hasta 100; si son más, sale otro. El proceso de tiempo real consulta las cajas al recibirlo, y solo de las que alguien está mirando. Como siempre lee lo último, dos avisos seguidos no dejan un número viejo en pantalla.
3. Si el tiempo real está caído, el aviso se pierde, pero el dato está guardado: al reconectarse, la web o la app lo piden por REST.

---

## Patrones

Es Observer de punta a punta, en tres saltos, con un repartidor por tipo para que crezca sin tocar lo que ya está:

| Salto | Patrón | Garantía |
|-------|--------|----------|
| Módulo → módulo | Observer con Outbox ([ADR-002](../05-architecture/decisions/ADR-002-module-events-observer-outbox.md)) | Si falla, el worker lo reenvía: perderlo sería perder trabajo, como un aviso o un correo |
| Proceso → proceso | Publish/Subscribe con `NOTIFY` y `LISTEN` | Sin garantía: si el tiempo real está caído, el aviso en vivo se pierde, pero el dato ya está guardado |
| Servidor → navegador | Publish/Subscribe con STOMP | Sin garantía: al reconectarse, la web o la app piden por REST lo que pasó |
| Al recibir un `NOTIFY` | Un repartidor por tipo: cada módulo registra su ruta | — |
| Al entrar un mensaje | Interceptor (cadena de responsabilidad) que valida el `CONNECT` y las suscripciones | — |

El `NOTIFY` va dentro de la transacción, así que solo sale si el cambio se guardó. Cumple la misma idea que el Outbox, pero sin tabla, porque perder un aviso en vivo no pierde datos.

---

## Por confirmar

- El tope de 120 suscripciones por conexión.
- El dominio de la conexión y, con él, el valor de `DISTRIALDANA_REALTIME_ALLOWED_ORIGINS` en producción.
