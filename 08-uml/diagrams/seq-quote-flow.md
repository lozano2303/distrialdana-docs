# Secuencia: del carrito al pedido

> El flujo principal de la plataforma: el cliente arma el carrito con reserva de stock, lo envía, un asesor lo toma y le pone precios, y el cliente confirma.
>
> **Sale de:** [entities-and-rules.md](../../02-domain/entities-and-rules.md#cotizaciones-quotes), [domain-events.md](../../02-domain/domain-events.md#cotizaciones-quotes), [07-quotes.yaml](../../07-api/contracts/07-quotes.yaml) y [realtime.md](../../07-api/realtime.md).

---

## 1. Carrito y reserva

```mermaid
sequenceDiagram
    autonumber
    actor C as Cliente
    participant API as API (quotes)
    participant CAT as catalog
    participant DB as PostgreSQL
    participant W as Worker
    participant RT as Tiempo real
    actor O as Otro cliente

    C->>API: PUT /carts/me/items/{presentationId} (cajas)
    API->>API: ¿la sucursal del carrito puede pedir?<br/>¿dentro del tope por presentación?
    API->>DB: bloquea el carrito (FOR UPDATE)
    API->>CAT: reservar cajas en la agencia de la sucursal
    CAT->>DB: bloquea la fila de stock de esa agencia (FOR UPDATE)
    alt no hay cajas suficientes
        CAT-->>API: sin stock suficiente
        API-->>C: 409 con las cajas que hay
    else hay cajas
        CAT->>DB: reserva in_cart, vence en 5 min
        Note over CAT,DB: cada cambio del carrito reinicia<br/>los 5 min de TODO el carrito
        API-->>C: 200 carrito con vencimiento y hora del servidor
        API--)RT: NOTIFY si cambiaron las cajas apartadas
        RT->>DB: cajas disponibles, si alguien las mira
        RT--)O: /topic/catalog/agencies/{id}/presentations/{id}/stock
        RT--)C: /user/queue/cart (cart_changed, a sus otras pestañas)
    end

    opt 5 minutos sin cambios
        C->>API: GET /carts/me al vencer, con la hora del servidor
        W->>DB: en máximo 1 min, borra la reserva vencida
        W--)RT: NOTIFY
        RT--)O: cajas liberadas
    end
```

---

## 2. Solicitud, toma y precios

```mermaid
sequenceDiagram
    autonumber
    actor C as Cliente
    participant API as API (quotes)
    participant DB as PostgreSQL
    participant W as Worker
    participant RT as Tiempo real
    actor A1 as Asesor 1
    actor A2 as Asesor 2

    C->>API: POST /carts/me/submit
    API->>API: ¿máximo 2 cotizaciones abiertas?<br/>¿menos de 3 cancelaciones hoy?
    API->>DB: renueva la reserva de todo el carrito<br/>(si algo no alcanza, 409 y queda igual)
    API->>DB: crea la cotización in_review,<br/>la reserva pasa a in_review, vacía el carrito
    API-->>C: 201 COT-2026-000123
    API--)RT: NOTIFY QuoteRequested
    RT--)A1: /topic/agencies/{id}/quote-requests
    RT--)A2: /topic/agencies/{id}/quote-requests

    par los dos presionan "Tomar"
        A1->>API: POST /quotes/{id}/take
    and
        A2->>API: POST /quotes/{id}/take
    end
    API->>DB: UPDATE … WHERE taken_at IS NULL
    API-->>A1: 200 tomada
    API-->>A2: 409 quote_already_taken
    API--)RT: NOTIFY QuoteTaken
    RT--)A2: desaparece de pendientes
    RT--)C: un asesor atiende tu solicitud

    opt nadie la toma (horario laboral)
        W->>W: 15 min y 1 h: recordatorios
        W->>DB: 2 h: cancela (review_expired) y libera las cajas
    end

    C->>API: POST /quotes/{id}/messages
    API--)RT: NOTIFY
    RT--)A1: /topic/quotes/{id}

    A1->>API: POST /quotes/{id}/price (precio por caja)
    API->>DB: calcula subtotal, IVA y total → priced
    API--)RT: NOTIFY QuotePriced
    RT--)C: tu cotización tiene precios
```

---

## 3. Confirmación

```mermaid
sequenceDiagram
    autonumber
    actor C as Cliente
    participant API as API (quotes)
    participant CAT as catalog
    participant DB as PostgreSQL
    participant W as Worker
    actor A1 as Asesor

    alt confirma
        C->>API: POST /quotes/{id}/confirm<br/>(forma de pago, entrega, If-Match)
        API->>DB: estado ordered y crea el pedido PED-2026-000045
        API->>CAT: descontar las cajas reservadas
        API->>DB: guarda OrderPlaced en el Outbox (misma transacción)
        API-->>C: 201 pedido
        W->>DB: entrega OrderPlaced: avisos y ERP (por confirmar)
    else ajusta cantidades
        C->>API: POST /quotes/{id}/return-to-cart
        API->>DB: returned_to_cart, reserva nueva de 5 min en el carrito
    else no responde (horario laboral)
        W->>W: 1 h: recordatorio al cliente
        W->>DB: 2 h: cancela (customer_no_response) y libera las cajas
        W--)A1: aviso de cotización vencida
    end
```

---

| Pieza | Nota |
|-------|------|
| Escrituras | Siempre por REST. El tiempo real solo avisa |
| `NOTIFY` | Sale después de confirmar la transacción ([ADR-016](../../05-architecture/decisions/ADR-016-realtime-event-delivery.md)) |
| Dos asesores a la vez | Solo uno gana: la actualización condicionada deja la toma en uno solo |
| Confirmar dos veces | `If-Match` y el estado lo impiden: un pedido por cotización |
| Cancelación por el asesor | Si el cliente lleva 15 min sin responder en el chat; no se dibuja para no repetir el [diagrama de estados](./state-quote.md) |
