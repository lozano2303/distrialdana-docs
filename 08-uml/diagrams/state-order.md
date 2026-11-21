# Estados del pedido

> Desde que el cliente confirma la cotización hasta que recibe la mercancía, se cancela o la rechaza en la entrega.
>
> **Propuesta de diseño (por confirmar con la gerencia).** El estado del pedido lo maneja la plataforma; el ERP es la fuente de verdad solo de lo que ya tiene.
>
> **Sale de:** [entities-and-rules.md](../../02-domain/entities-and-rules.md#ciclo-de-vida-del-pedido), [07-quotes.dbml](../../06-data/models/07-quotes.dbml) y [07-quotes.yaml](../../07-api/contracts/07-quotes.yaml).

---

```mermaid
stateDiagram-v2
    direction LR

    [*] --> confirmed: el cliente confirma una cotización cotizada

    state confirmed {
        direction LR
        [*] --> sin_solicitud
        sin_solicitud --> solicitud_pendiente: el cliente pide cancelar<br/>desde el chat
        solicitud_pendiente --> sin_solicitud: el asesor la rechaza
    }

    confirmed --> cancelled: el asesor aprueba la cancelación
    confirmed --> preparing: la bodega empieza a separar
    preparing --> dispatched: sale a ruta
    dispatched --> delivered: el cliente recibe
    dispatched --> rejected_at_delivery: el cliente no recibe<br/>(motivo obligatorio)

    delivered --> [*]
    cancelled --> [*]
    rejected_at_delivery --> [*]
```

---

| Estado | Código | Qué pasa con las cajas y el cliente |
|--------|--------|-------------------------------------|
| Confirmado | `confirmed` | Las cajas ya se descontaron. Es el único estado en que el cliente puede pedir la cancelación |
| En alistamiento | `preparing` | Desde aquí ya no se cancela. Se publica `OrderPreparationStarted` y se avisa al cliente |
| Despachado | `dispatched` | Se publica `OrderDispatched` y se avisa al cliente |
| Entregado | `delivered` | Se actualiza el historial del cliente |
| Cancelado | `cancelled` | Las cajas vuelven al stock. Si se pagó en línea, se devuelve el dinero (por confirmar) |
| Rechazado en la entrega | `rejected_at_delivery` | Suma al contador de rechazos del cliente. Las cajas vuelven al stock cuando la mercancía regresa a la bodega |

| Pendiente | Estado |
|-----------|--------|
| Quién registra el alistamiento, el despacho y la entrega | Por confirmar |
| Qué pasa al superar el límite de rechazos (pago anticipado, confirmación por teléfono) | Por confirmar con la gerencia |
