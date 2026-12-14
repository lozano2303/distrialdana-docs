# Estados de la cotización

> Desde que el cliente envía el carrito hasta que la cotización termina como pedido, cancelada o devuelta al carrito.
>
> **Sale de:** [entities-and-rules.md](../../02-domain/entities-and-rules.md#ciclo-de-vida-de-la-cotización), [07-quotes.dbml](../../06-data/models/07-quotes.dbml) y [07-quotes.yaml](../../07-api/contracts/07-quotes.yaml).

---

```mermaid
stateDiagram-v2
    direction LR

    [*] --> in_review: el cliente envía el carrito<br/>(la reserva pasa a en revisión)

    state in_review {
        direction LR
        [*] --> sin_tomar
        sin_tomar --> tomada: un asesor de la agencia la toma<br/>(el primero gana)
    }

    in_review --> priced: el asesor que la tomó<br/>pone los precios
    priced --> ordered: el cliente confirma<br/>con forma de pago y entrega

    in_review --> cancelled: el cliente cancela ·<br/>el asesor (15 min sin respuesta) ·<br/>la plataforma (2 h sin tomar)
    priced --> cancelled: el cliente cancela ·<br/>el asesor (15 min sin respuesta) ·<br/>la plataforma (2 h sin respuesta)

    in_review --> returned_to_cart: el cliente ajusta cantidades
    priced --> returned_to_cart: el cliente ajusta cantidades

    ordered --> [*]
    cancelled --> [*]
    returned_to_cart --> [*]
```

---

| Estado | Código | Las cajas |
|--------|--------|-----------|
| En revisión | `in_review` | Apartadas. Adentro tiene dos momentos: sin tomar y tomada (`taken_at`), que no son estados aparte |
| Cotizada | `priced` | Apartadas |
| Pedido | `ordered` | Se descuentan del stock y nace el pedido |
| Cancelada | `cancelled` | Se liberan |
| Devuelta al carrito | `returned_to_cart` | Vuelven al carrito con una reserva nueva de 5 minutos |

## Plazos

Se cuentan solo en horario laboral (de referencia, 7:30–11:30 y 13:30–17:00, por confirmar). Los dispara el worker.

| Mientras está | A los 15 min | A 1 hora | A las 2 horas |
|---------------|--------------|----------|---------------|
| En revisión, sin tomar | Recordatorio a los asesores de la agencia | Segundo recordatorio, también al coordinador o supervisor (por confirmar) | Se cancela sola (`QuoteReviewExpired`) |
| Cotizada | — | Recordatorio al cliente | Se cancela sola (`QuoteOfferExpired`) |

## Motivos de cancelación

| Quién | Motivo | Cuándo puede |
|-------|--------|--------------|
| Cliente | `customer_request` | En revisión o cotizada, cuando quiera. Sin sanción; tras 3 en un día espera al siguiente para enviar otra (por confirmar) |
| Asesor que la tomó | `customer_inactive` o `possible_false_order` | Si el cliente lleva 15 minutos sin responder en el chat. El segundo suma al contador de abuso |
| Plataforma | `review_expired` (2 h sin tomar) o `customer_no_response` (2 h cotizada sin respuesta) | Al cumplirse los plazos |

Pedido, cancelada y devuelta al carrito son finales: la cotización no vuelve a cambiar.
