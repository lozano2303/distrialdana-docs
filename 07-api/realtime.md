# Tiempo real — Plataforma Distrialdana

> Cómo se conecta la web o la app al proceso de tiempo real, a qué se puede suscribir cada usuario y qué mensajes llegan.
>
> **Estado:** borrador. Sale del [ADR-010](../05-architecture/decisions/ADR-010-realtime-websocket-stomp.md) y de los [eventos del dominio](../02-domain/domain-events.md).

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
| Token vencido | El servidor cierra la conexión. La web o la app renuevan el token ([authentication.md](./authentication.md)) y se vuelven a conectar |
| Reconexión | Con espera creciente: 1, 2, 4, 8… hasta 30 segundos. Al reconectarse, se vuelve a suscribir y pide por REST lo perdido |

Como la autenticación viaja en el `CONNECT` y no en una cookie, la conexión no depende de la protección CSRF que Spring Security exige por defecto para cookies; cómo se configura eso exactamente se ve con la versión de Spring Security que se use (por confirmar).

---

## Destinos

| Destino | Qué llega | Quién se puede suscribir |
|---------|-----------|--------------------------|
| `/topic/quotes/{quoteId}` | Mensajes del chat y cambios de la cotización (tomada, con precios, cancelada, confirmada) | El cliente de la cotización y el asesor que la tomó |
| `/topic/agencies/{agencyId}/quote-requests` | Solicitudes nuevas sin tomar, tomadas por otro o vencidas | Asesores de esa agencia |
| `/topic/catalog/presentations/{presentationId}/stock` | Cajas disponibles de una presentación | Cualquier usuario con sesión. Se suscribe mientras ve el producto o lo tiene en el carrito |
| `/user/queue/notifications` | Avisos nuevos de la campana y su número sin leer | Solo el propio usuario |
| `/user/queue/cart` | La reserva del carrito está por vencer o venció | Solo el propio usuario |
| `/user/queue/errors` | Errores de la conexión, como una suscripción negada | Solo el propio usuario |

- **Los destinos `/user/…`** son personales: Spring los entrega a la sesión del usuario que inició sesión, y nadie más los recibe.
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
| `stock_changed` | `/topic/catalog/presentations/{presentationId}/stock` | `StockReserved`, `StockReservationExpired`, `StockUpdated` |
| `notification_created` | `/user/queue/notifications` | Cada aviso nuevo de `notifications` |
| `cart_reservation_expiring` | `/user/queue/cart` | Falta un minuto para que venza la reserva |
| `cart_reservation_expired` | `/user/queue/cart` | `StockReservationExpired` |

- Los mensajes llevan lo mínimo para actualizar la pantalla. Si hace falta más, la web o la app lo piden por REST.
- `stock_changed` solo dice las cajas disponibles, nunca quién reservó.
- Ningún mensaje lleva tokens ni datos personales que la persona no deba ver.

---

## Cómo llega un evento al proceso de tiempo real

La API, el worker y el tiempo real son procesos distintos ([deployment.md](../05-architecture/deployment.md)), y el intermediario de STOMP vive en memoria del proceso de tiempo real. Hace falta un camino para que, por ejemplo, un mensaje guardado por la API llegue a la conexión del asesor.

Se usa `LISTEN` / `NOTIFY` de PostgreSQL ([ADR-016](../05-architecture/decisions/ADR-016-realtime-event-delivery.md)):

1. Después de confirmar la transacción, la API o el worker hacen `NOTIFY` en el canal `realtime` con un mensaje corto: el `type` y los identificadores.
2. El proceso de tiempo real escucha ese canal (`LISTEN`), arma el mensaje y lo envía al destino STOMP que corresponde.
3. Si el tiempo real está caído, el aviso se pierde, pero el dato está guardado: al reconectarse, la web o la app lo piden por REST.

---

## Por confirmar

- El dominio de la conexión.
- La configuración de CSRF en el `CONNECT` según la versión de Spring Security.
