# Tiempo real — Plataforma Distrialdana

> Cómo se conecta la web o la app al proceso de tiempo real, a qué se puede suscribir cada usuario y qué mensajes llegan.
>
> **Estado:** borrador. Sale del [ADR-010](../05-architecture/decisions/ADR-010-realtime-websocket-stomp.md) y de los [eventos del dominio](../02-domain/domain-events.md).
>
> **Ya implementado en el monorepo:** la conexión, la autenticación en el `CONNECT`, el cierre al vencer el token, `/user/queue/notifications` y `/user/queue/errors`. Los destinos `/topic/…` y `/user/queue/cart` llegan con cotizaciones y stock: mientras tanto, el servidor niega esas suscripciones.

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
| `/topic/quotes/{quoteId}` | Mensajes del chat y cambios de la cotización (tomada, con precios, cancelada, confirmada) | El cliente de la cotización y el asesor que la tomó |
| `/topic/agencies/{agencyId}/quote-requests` | Solicitudes nuevas sin tomar, tomadas por otro o vencidas | Asesores de esa agencia |
| `/topic/catalog/agencies/{agencyId}/presentations/{presentationId}/stock` | Cajas disponibles de una presentación en una agencia | El cliente, solo en las agencias de sus sucursales; el personal interno, en cualquiera. Se suscribe mientras ve el producto o lo tiene en el carrito |
| `/user/queue/notifications` | Avisos nuevos de la campana y su número sin leer | Solo el propio usuario |
| `/user/queue/cart` | El carrito cambió en otra pestaña o su reserva venció | Solo el propio usuario |
| `/user/queue/errors` | Errores de la conexión, como una suscripción negada | Solo el propio usuario |

- **Los destinos `/user/…`** son personales: Spring los entrega a la sesión del usuario que inició sesión, y nadie más los recibe.
- **Lo que el cliente envía:** ningún `SEND` llega a la aplicación, porque se escribe por REST. Si llega uno, se descarta y se avisa por `/user/queue/errors` con `send_not_allowed`.
- **Destinos que no existen:** una suscripción a un destino que todavía no existe se niega y se avisa por `/user/queue/errors` con `subscription_denied`. La conexión sigue abierta.
- **Permisos por recurso:** no basta con el rol. Al suscribirse a `/topic/quotes/{quoteId}`, el servidor revisa que el usuario sea el cliente de esa cotización o el asesor que la tomó. Si no, niega la suscripción y avisa por `/user/queue/errors`.
- Cuando otro asesor toma una cotización, deja de ser visible para los demás: les llega `quote_request_taken` y la quitan de pendientes.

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
| `quote_message_created` | `/topic/quotes/{quoteId}` | `QuoteMessageSent` |
| `quote_status_changed` | `/topic/quotes/{quoteId}` | `QuoteTaken`, `QuotePriced`, `QuoteCancelled`, `OrderPlaced`… |
| `quote_request_created` | `/topic/agencies/{agencyId}/quote-requests` | `QuoteRequested` |
| `quote_request_taken` | `/topic/agencies/{agencyId}/quote-requests` | `QuoteTaken` |
| `quote_request_expired` | `/topic/agencies/{agencyId}/quote-requests` | `QuoteReviewExpired` |
| `stock_changed` | `/topic/catalog/agencies/{agencyId}/presentations/{presentationId}/stock` | `StockReserved`, `StockReservationExpired`, `StockUpdated` |
| `notification_created` | `/user/queue/notifications` | Cada aviso nuevo de `notifications` |
| `cart_changed` | `/user/queue/cart` | Cada cambio del carrito y `StockReservationExpired`. No lleva el carrito: la web lo vuelve a pedir |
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

- El dominio de la conexión y, con él, el valor de `DISTRIALDANA_REALTIME_ALLOWED_ORIGINS` en producción.
