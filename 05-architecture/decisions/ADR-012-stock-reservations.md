# ADR-012 — Reservas de stock en PostgreSQL con bloqueo pesimista

- **Fecha:** 2026-11-20
- **Estado:** Aceptada
- **Autor:** Cristofer Lozano

---

## Contexto

Al agregar al carrito, las cajas quedan reservadas para el cliente unos minutos (`HU-QUO-001`). Nunca se pueden reservar más cajas de las que hay, ni siquiera si dos clientes piden la última caja al mismo tiempo (`RNF-CON-01`). Las reservas deben vencer solas (`RNF-CON-02`).

---

## Decisión

**Decidimos:** guardar las reservas en una **tabla de PostgreSQL** con su hora de vencimiento y protegerlas con **bloqueo pesimista**:

| Pieza | Cómo |
|-------|------|
| Disponible | Stock menos las reservas **vigentes**. Las consultas ignoran las vencidas, así que la precisión no depende del worker |
| Reservar | En una transacción corta: se bloquea la fila del stock de la presentación con `SELECT … FOR UPDATE`, se revisan las cajas disponibles, se crea la reserva y se confirma la transacción |
| Varias presentaciones a la vez | Se bloquean **siempre en el mismo orden** (por su identificador), para que dos transacciones no se queden esperándose |
| Vencer | El worker pasa cada minuto, borra las reservas vencidas y avisa al tiempo real las cajas que quedaron libres (`StockReservationExpired`) |
| Duración | Configurable. Valor decidido: 5 minutos en el carrito, renovados con cada cambio; en revisión, hasta que la cotización termina ([entities-and-rules.md](../../02-domain/entities-and-rules.md#reglas-1)) |

**Por qué:** la reserva y el carrito se guardan en la misma transacción, sin otro sistema. El bloqueo pesimista hace que el segundo cliente espere un instante y vea el stock ya descontado, en lugar de fallar después.

---

## Alternativas evaluadas

| Alternativa | A favor | En contra | Por qué no |
|-------------|---------|-----------|------------|
| Tabla en PostgreSQL + bloqueo pesimista | Sin infraestructura extra; consistente con el carrito | Hay que mantener las transacciones cortas y el orden de bloqueo | — (elegida) |
| Tabla en PostgreSQL + bloqueo optimista | Sin esperas | Bajo competencia por la última caja, fallos y reintentos | Peor experiencia justo en el caso que importa |
| Redis con vencimiento automático | Vence solo | Otro sistema; la reserva y el carrito en lugares distintos | Más piezas para lo mismo |
| Sin reserva, validar al confirmar | Simple | El cliente arma el carrito y al final no hay | Contradice lo decidido |

---

## Consecuencias

**Positivas:**
- Dos clientes nunca apartan la misma caja.

**Negativas o costos:**
- Mientras dura el bloqueo, otro cliente que reserva la misma presentación espera unos milisegundos.
- La reserva empieza en el carrito y sigue apartada mientras el asesor revisa, hasta que la cotización termina. Los plazos los aprueba la gerencia ([Q-011](../../15-project-control/open-questions.md#q-011)).

**Documentos afectados:**
- [entities-and-rules.md](../../02-domain/entities-and-rules.md), reglas de Cotizaciones.
- Modelo de datos de `catalog` y `quotes` (`06-data`).

---

## Actualización (2026-12-12): el stock es por agencia

Cada agencia despacha solo lo que tiene en su bodega ([cart.md](../../12-ux-ui/cart.md)). La decisión no cambia; cambia qué fila se bloquea:

- **Stock y reservas llevan la agencia.** La fila que se bloquea es la de la presentación en esa agencia, así que dos clientes de agencias distintas ya no se esperan.
- **El orden de bloqueo** es: primero el carrito de la cuenta y después las filas de stock, por agencia y presentación. Al cambiar de agencia solo se bloquean las de la nueva: soltar cajas nunca deja a nadie con más de las que hay, así que las de la anterior no hace falta bloquearlas.
- **La hora se mira después de bloquear,** para que una reserva que venció durante la espera ya no cuente.
- **Cada cambio renueva todas las reservas del carrito** con una sola hora de vencimiento. Si ya habían vencido, se aparta otra vez todo el carrito con lo que haya.
- **Con la reserva vigente solo se bloquea lo que cambió,** y lo demás se renueva sin revisarlo. Si le quedan 10 segundos o menos se trata como vencida: podría vencer mientras se renueva, y otro cliente tomaría las mismas cajas.
- **La espera tiene un límite:** 5 segundos por cada bloqueo (`lock_timeout`). Si se pasa, la API responde `409` y no cambia nada.
- **Si la importación baja el stock por debajo de lo reservado,** las reservas se respetan y lo disponible queda en cero. El cliente conserva las suyas y puede rebajarlas.
- **El worker salta lo que otra transacción está cambiando** (`SKIP LOCKED`): no espera a nadie y lo revisa en la siguiente vuelta. `StockReserved` y `StockReservationExpired` solo le interesan al tiempo real, así que salen como avisos de [ADR-016](./ADR-016-realtime-event-delivery.md), sin evento entre módulos ni Outbox: si uno se pierde, el dato ya está guardado.

---

## Actualización (2026-12-14): lo agotado no hace fila

La decisión no cambia. Antes de bloquear se mira, sin bloquear, si quedan cajas:

- **Si está agotado, se responde de una vez.** Con 500 clientes detrás de la última caja, cada uno en la fila ocupaba una de las 10 conexiones a la base ([cuarta medición](../../11-quality/performance-testing.md#la-última-caja)).
- **Si hay cajas, se bloquea y se revisa otra vez.** Solo se aparta con el stock bloqueado, así que nunca se aparta de más.
- **El costo:** una consulta más por cambio. Y si alguien suelta cajas justo en ese instante, el que las pidió antes recibe "agotado" y tiene que repetir.
