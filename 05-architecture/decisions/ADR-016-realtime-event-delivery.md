# ADR-016 — Entrega de eventos al tiempo real con LISTEN / NOTIFY de PostgreSQL

- **Fecha:** 2026-11-20 (actualizada el 2026-11-27: cómo quedó)
- **Estado:** Aceptada
- **Autor:** Cristofer Lozano

---

## Contexto

La plataforma corre como tres procesos: API, tiempo real y worker ([deployment.md](../deployment.md)). El intermediario de STOMP vive en la memoria del proceso de tiempo real ([ADR-010](./ADR-010-realtime-websocket-stomp.md)).

Casi todo lo que hay que avisar ocurre en otro proceso: la API guarda un mensaje del chat o toma una cotización, y el worker vence reservas o crea avisos. Hace falta un camino para que esos hechos lleguen al proceso de tiempo real y de ahí a las conexiones abiertas ([realtime.md](../../07-api/realtime.md)).

---

## Decisión

**Decidimos:** usar **`LISTEN` / `NOTIFY` de PostgreSQL** entre los procesos.

| Pieza | Cómo |
|-------|------|
| Quién avisa | La API o el worker, con `NOTIFY` en el canal `realtime`, **después** de confirmar la transacción. Si la transacción falla, no sale ningún aviso |
| Qué viaja | Un JSON corto: el `type` del mensaje y los identificadores (cotización, presentación, usuario, agencia). Nunca datos personales ni tokens |
| Quién escucha | El proceso de tiempo real, con una conexión propia a la base en `LISTEN realtime` |
| Qué hace al recibirlo | Arma el mensaje y lo envía al destino STOMP que corresponde. Si le falta un dato, lo busca por la interfaz pública del módulo |
| Si el tiempo real está caído | El aviso se pierde, pero el dato está guardado: al reconectarse, la web o la app lo piden por REST |

**Por qué:** PostgreSQL ya está en la plataforma, así que no se agrega ninguna pieza. Para el volumen de una distribuidora regional, `NOTIFY` alcanza de sobra. Y como el tiempo real solo avisa, perder un aviso no pierde datos.

---

## Alternativas evaluadas

| Alternativa | A favor | En contra | Por qué no |
|-------------|---------|-----------|------------|
| `LISTEN` / `NOTIFY` de PostgreSQL | Sin infraestructura extra; ya existe la base; simple | Mensajes cortos (límite de tamaño de `NOTIFY`); sin reintento si el tiempo real está caído | — (elegida) |
| Llamada HTTP interna de la API al tiempo real | Directo | Acopla los procesos; si el tiempo real está caído, la API falla o tiene que reintentar | Más frágil |
| Intermediario externo (RabbitMQ o Redis) | Permite varias copias del tiempo real; reintentos | Otra pieza que desplegar, respaldar y vigilar en el VPS | Sobra para un solo proceso de tiempo real |
| El worker lee el Outbox y empuja | Reusa el Outbox ([ADR-002](./ADR-002-module-events-observer-outbox.md)) | Agrega la demora del worker a un chat que debe ser instantáneo | No cumple `RNF-TRE-01` |
| Consultar la base cada segundo desde el tiempo real | Lo más simple | Carga constante y demora | Peor en todo |

---

## Consecuencias

**Positivas:**
- Un mensaje del chat llega a la otra persona en lo que tarda la transacción, sin pasar por el worker.
- La API y el worker no saben nada de STOMP ni de las conexiones: solo avisan.

**Negativas o costos:**
- Los mensajes de `NOTIFY` deben ser cortos: llevan identificadores, no el contenido completo.
- El proceso de tiempo real necesita una conexión a la base dedicada a `LISTEN`, que se reabre si se cae.
- Si algún día hacen falta varias copias del tiempo real, cada una escucharía el mismo canal y reenviaría a sus propias conexiones. El intermediario en memoria sí habría que cambiarlo ([ADR-010](./ADR-010-realtime-websocket-stomp.md)); eso se decide con las pruebas de carga.

**Documentos afectados:**
- [realtime.md](../../07-api/realtime.md)
- [overview.md](../overview.md)

---

## Cómo quedó

- **Fecha:** 2026-11-27

| Pieza | Cómo |
|-------|------|
| Quién avisa | `RealtimeSignals.notify(type, ids)`, del módulo `realtime`. Hace `pg_notify` **dentro** de la transacción del cambio: PostgreSQL lo entrega al confirmar y lo descarta si se deshace. Así se cumple el "después de confirmar" sin código aparte |
| Qué viaja | `{"type": …}` y los identificadores, hasta 7900 bytes. Ningún texto, nombre ni token |
| Quién escucha | `RealtimeListener`, solo en el proceso `realtime`: una conexión del pool dedicada a `LISTEN realtime`, en un hilo virtual. Si se cae, vuelve a escuchar a 1, 2, 4… hasta 30 segundos |
| Qué hace al recibirlo | Lo pasa a la `RealtimeRoute` de su tipo, que registra el módulo dueño. Un tipo sin ruta, un JSON que no se entiende o una ruta que falla se ignoran sin detener el listener |
| Primer tipo | `notification_created`: `notifications` busca el aviso y el número de sin leer y los envía a `/user/queue/notifications` ([realtime.md](../../07-api/realtime.md)) |

### Actualización (2026-12-14): el stock y el carrito

Con la tercera entrega del carrito ([cart.md](../../12-ux-ui/cart.md#en-vivo)) llegan los primeros avisos que no son de una sola persona:

- **Quién avisa:** `catalog`, cuando cambian las cajas apartadas o el worker borra las vencidas; `quotes`, con cada carrito guardado.
- **Un aviso por agencia y por cambio,** no uno por presentación: un carrito de 100 productos que cambia de agencia manda 2, no 200.
- **Cada módulo registra sus destinos** con su regla de permiso, igual que registra sus rutas. `realtime` sigue sin depender de ellos: `catalog` y `quotes` dependen de `realtime`, y no hay ciclos.
- **El costo que hay que medir:** PostgreSQL confirma de a una las transacciones que llevan `NOTIFY`, en toda la base. Por eso solo se avisa cuando las cajas cambiaron de verdad. `K6-06` y `K6-07` dicen si alcanza; si no, el plan es juntar los avisos de stock en el proceso de la API y mandarlos cada medio segundo.

El módulo `realtime` depende de `security` (para validar el token en el `CONNECT`), y `notifications` depende de `realtime`. No hay ciclos.

