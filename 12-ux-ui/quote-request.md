# Solicitar, ver y cancelar una cotización — Plataforma Distrialdana

> Especificación de la primera parte de las cotizaciones: el cliente envía su carrito, ve en qué va y puede cancelar. Se aprueba antes de programar.
>
> **Estado:** aprobado (2026-12-14). Lo que sigue abierto va con "(por confirmar)".

---

## Para qué

Que el cliente mande lo que armó y sepa que llegó, sin perder sus cajas mientras el asesor le responde, y que siempre pueda soltarlas si cambia de opinión.

**Historias, en la v0.2** ([user-stories.md](../04-requirements/user-stories.md)): HU-QUO-002 "Solicitar una cotización", HU-QUO-006 "Cancelar una cotización" y HU-QUO-007 "Ver mis cotizaciones".

**Lo que sería un fracaso aunque funcione:**
- Que se envíe algo distinto de lo que el cliente tenía en la pantalla.
- Que queden cajas apartadas sin que nadie las pueda soltar.
- Que el cliente crea que envió y no llegó, o que quede enviada dos veces.
- Que alguien use las solicitudes para acaparar cajas.

## Qué se decidió (2026-12-14)

- **Las tres historias van juntas.** En revisión las cajas no vencen: con solo enviar, quedarían apartadas sin salida.
- **Cancelar no tiene sanción.** El cliente puede armar otro pedido de una vez. El abuso se frena con un límite por día, no con un castigo a la primera.
- **El tope de 50 cajas por presentación cuenta todo junto:** el carrito y las cotizaciones abiertas.

| Enfoque | A favor | En contra |
|---------|---------|-----------|
| **Enviar, ver y cancelar (escogido)** | El cliente tiene el ciclo completo de su lado | Tres historias en una especificación |
| Solo enviar | La más corta | Cajas trancadas, y "Mis cotizaciones" a medias |
| Además, los plazos (HU-QUO-013) | Se cancela sola si nadie la toma | Depende del horario y los plazos que faltan por aprobar ([Q-010](../15-project-control/open-questions.md#q-010), [Q-011](../15-project-control/open-questions.md#q-011)) |

---

## S1. Enviar la solicitud

En el carrito, debajo del total:

```
3 cajas · 2 productos
Se envía para: Calle 1 # 2-3 · Neiva

[          Solicitar cotización          ]
Tu asesor te responde con los precios. Todavía no es un pedido.
```

- **No pide otra confirmación:** todo lo que se envía está a la vista, y se puede cancelar.
- **Al enviarla** pasa a la cotización, con "Recibimos tu solicitud COT-2026-000123. Tu asesor te responde en horario hábil". El carrito queda vacío y conserva la sucursal.
- **Las cajas siguen apartadas** y el contador desaparece: ya no vencen a los 5 minutos.
- **La hora exacta en que la atienden** no se promete todavía. Llega con los plazos (HU-QUO-013), cuando se confirme el horario.

**Se envía solo lo que el cliente está viendo:**

| Cómo está el carrito | Qué pasa |
|----------------------|----------|
| Todo con cajas apartadas | Se envía |
| La reserva venció, pero todavía hay de todo | Se vuelve a apartar y se envía en un solo paso: es lo mismo que veía |
| La reserva venció y ya no alcanza algo | No se envía y el servidor deja el carrito igual. Enseguida la web vuelve a reservar lo que haya, con los avisos de siempre, y el cliente decide: "Algunas cajas ya no están. Revisa tu carrito y vuelve a enviarlo" |
| Un producto sin cajas o que salió del catálogo | El botón no deja enviar: "Quita los productos sin cajas para enviar tu solicitud" |
| Cambió en otra pestaña | No se envía. Se recarga y se le dice |
| Vacío | No hay botón |

**Cuándo no puede enviar aunque el carrito esté bien.** El botón se ve deshabilitado, con la razón al lado:

| Razón | Qué dice |
|-------|----------|
| Ya tiene 2 abiertas | "Ya tienes 2 cotizaciones abiertas. Cuando una termine, puedes enviar otra", con el enlace a Mis cotizaciones |
| Llegó al límite de cancelaciones del día | "Hoy llegaste al límite de cancelaciones. Mañana puedes enviar otra solicitud. Si es urgente, escríbele a tu asesor". No dice el número, porque se configura |
| Su negocio o su sucursal no puede pedir | El carrito ya lo dice ([cart.md](./cart.md#c2-agregar-desde-el-catálogo)); debajo del botón: "No puedes enviar la solicitud desde esta sucursal" |

**Si se cae la conexión al enviar,** la web no sabe si llegó. Al volver, recarga el carrito: si quedó vacío, lleva a Mis cotizaciones; si no, lo deja enviar otra vez. Nunca quedan dos.

## S2. Mis cotizaciones

En `/cotizaciones`, con enlace en el encabezado y en el carrito vacío.

```
Mis cotizaciones

COT-2026-000124    14 dic 2026    Esperando al asesor
3 cajas · Calle 1 # 2-3 · Neiva

COT-2026-000119    12 dic 2026    Cancelada
8 cajas · Carrera 4 # 5-6 · Neiva
```

- **La más nueva primero,** de a 20.
- **En revisión dice "Esperando al asesor"** donde después irá el total.
- **Sin ninguna:** "Todavía no has pedido cotizaciones. Arma tu carrito y envíalo", con el enlace al catálogo.
- Solo salen las de su cuenta. Son de todas sus sucursales, y cada una dice cuál.

**El detalle,** en `/cotizaciones/{quoteId}`:

```
COT-2026-000124                         Esperando al asesor
Enviada el 14 dic 2026, 3:20 p. m.
Para: Calle 1 # 2-3 · Neiva

Galletas de avena · Caja × 12                       2 cajas
Jabón de barra · Caja × 50                          1 caja
───────────────────────────────────────────────────────────
3 cajas · 2 productos
Tus cajas están apartadas mientras te respondemos.

Cancelar solicitud
```

- **Los productos quedan como se pidieron:** si después cambia el nombre o el empaque en el catálogo, aquí no cambia.
- La ruta usa el identificador y no el número, como las del panel. Una ajena o que no existe se ve igual: "No encontramos esa cotización".

## S3. Cancelar

Al tocar "Cancelar solicitud":

```
¿Cancelar la solicitud COT-2026-000124?
Vamos a liberar tus 3 cajas y otros clientes podrán pedirlas.
No se puede deshacer.

¿Por qué la cancelas? (opcional)
( ) Me equivoqué en el pedido
( ) Ya no lo necesito
( ) Se demoró la respuesta
( ) Otro motivo

[ Volver ]                        [ Cancelar solicitud ]
```

- **Queda "Cancelada"** y no vuelve a cambiar. Las cajas quedan libres en ese momento, y a quien las mira le suben solas.
- **No hay sanción ni espera:** puede armar otro carrito de una vez.
- **Límite por día:** hasta **3 cancelaciones al día** por cuenta (por confirmar). Al llegar a 3, no puede **enviar** más hasta el día siguiente. El carrito le sigue funcionando y puede cancelar las que tenga abiertas.
- **En la que completa el límite** se le avisa antes de cancelar: "Es tu última cancelación de hoy. Podrás enviar otra solicitud mañana".
- **Para corregir una cantidad** hoy tiene que cancelar y armar el carrito otra vez. Lo resuelve "Ajustar las cantidades" (HU-QUO-005), que va después; devolverla al carrito no contará como cancelación.

---

## Reglas

- **Enviar es renovar todo el carrito y pasarlo a revisión,** en una sola transacción. Si algo no alcanza completo, no se crea la cotización y el carrito queda igual.
- **Abierta** es en revisión o cotizada. Máximo 2 por **cuenta**, no por sucursal.
- **Tope por presentación:** lo que tiene en el carrito más lo de sus cotizaciones abiertas no pasa de 50 cajas (por confirmar, [Q-015](../15-project-control/open-questions.md#q-015)). Sin esto, una cuenta podría apartar 150. El máximo que ofrece el selector de cajas también lo descuenta, y el mensaje lo explica: "Puedes tener hasta 50 cajas de este producto y ya tienes 30 en tus cotizaciones. Te quedan 20".
- **El día del límite** es el del calendario de Colombia. Solo cuentan las que canceló el cliente: si la cancela la plataforma o el asesor, no suman.
- **El cliente cancela cuando quiera** mientras esté abierta. Si ya terminó, se le dice en qué quedó.
- **Las órdenes falsas son otra cosa:** las marca el asesor y pueden suspender las reservas ([HU-CUS-003](../04-requirements/user-stories.md)). Cancelar por cuenta propia no suma ahí.
- **Si deshabilitan la sucursal o suspenden la cuenta** con una cotización abierta, sigue su curso y las cajas siguen apartadas. Con la cuenta suspendida el cliente no puede entrar a cancelarla, así que la resuelve el asesor (por confirmar, llega con HU-QUO-014; ver [quote-pricing.md](./quote-pricing.md#reglas)).
- **Si el ERP le cambia la agencia a la sucursal,** la cotización se queda en la agencia que tenía al enviarla: de ahí están apartadas las cajas.
- **Los dos números** (2 abiertas y 3 cancelaciones) se configuran sin tocar el código, como el tope de cajas.

## Avisos

- **A los asesores de la agencia,** en la campana: "Hay una solicitud nueva: COT-2026-000124 de Tienda Ficticia, 3 cajas". Quien no tiene agencia asignada recibe los de todas, como en los demás avisos. El administrador no lo recibe. Va sin enlace hasta que exista la pantalla para tomarla (HU-QUO-003).
- **Por ahora a todos los de la agencia.** Cada cliente tiene su asesor, pero ese dato todavía no está unido a una cuenta ([Q-070](../15-project-control/open-questions.md#q-070)). Cuando lo esté, se le avisa primero a ese.
- **Al cliente no se le manda aviso ni correo** por lo que él mismo hace: lo ve en la pantalla.
- **Al cancelar una que ya tomó un asesor,** se le avisa. Llega con HU-QUO-003, porque hoy nadie la puede tomar.

## Datos

**En `quotes` (`07-quotes.dbml`)** se crean `quote_status`, `quote`, `quote_item` y `quote_status_history`, que ya están en el modelo. Cambia esto:

| Tabla | Cambio |
|-------|--------|
| `quote` | Se crea sin las columnas de plazos, precios y chat: llegan con sus historias. Agrega `customer_cancel_motive`, opcional: `wrong_order`, `not_needed`, `slow_response` u `other`. Índice por `requested_by` y fecha, para listar las de la cuenta y contar las abiertas y las canceladas del día |
| `quote_item` | Agrega `units_per_box`, copiada al enviar |

**El número** queda como ya estaba definido ([modeling-conventions.md](../06-data/modeling-conventions.md#números-visibles)): `COT-2026-000123`, con una secuencia de PostgreSQL por año y con huecos permitidos. El año es el de Colombia. La migración crea las secuencias de los próximos 10 años, para que el 1 de enero no dependa de nadie.

**En `catalog`** no cambia la tabla: `stock_reservation` ya admite `in_review` con su `quote_id`.

## Cómo se envía sin equivocarse

1. Se bloquea el carrito de la cuenta, como en cualquier cambio. Así dos envíos a la vez van uno después del otro: el segundo encuentra otra versión y no hace nada.
2. Se revisan la sucursal, las 2 abiertas y las cancelaciones del día.
3. `catalog` renueva la reserva de todo el carrito con las reglas de siempre ([cart.md](./cart.md#cómo-se-aparta-sin-equivocarse)). Después se revisa que **cada** producto del carrito haya quedado con todas sus cajas; si no, se deshace todo. Hace falta esa revisión porque la reserva, por sí sola, deja por fuera sin avisar lo que salió del catálogo y lo que ya estaba agotado.
4. Se crea la cotización con sus renglones, las reservas pasan a `in_review` y el carrito queda vacío.
5. El aviso a los asesores sale después de guardar, por el Outbox ([ADR-002](../05-architecture/decisions/ADR-002-module-events-observer-outbox.md)).

**Al cancelar** se bloquea la cotización, se revisa que siga abierta, se sueltan las cajas y se anota en el historial. Si dos personas la cambian a la vez, gana la primera y la otra ve en qué quedó.

**Módulos:** todo vive en `quotes`. Le pide a `catalog` pasar la reserva a revisión o soltarla, por la misma interfaz del carrito.

## API

En `07-quotes.yaml`. Todas son del cliente con sesión:

| Ruta | Para | Cambia en el contrato |
|------|------|-----------------------|
| `POST /carts/me/submit` | Enviar. Responde `201` con la cotización | Pide `If-Match` y trae sus errores |
| `GET /quotes` | Mis cotizaciones | Cada una trae su sucursal y el total de cajas |
| `GET /quotes/{quoteId}` | El detalle | Trae la sucursal, las unidades por caja y cuándo se canceló |
| `POST /quotes/{quoteId}/cancel` | Cancelar | El cliente manda solo `motive`, opcional. Responde la cotización |
| `GET /carts/me` | El carrito | Agrega `submitBlockedBy`: `open_quotes_limit`, `daily_cancellations_limit` o nada. Y `cancellationsLeftToday`, para avisar antes de la última |

- **Los motivos del asesor** para cancelar llegan con HU-QUO-014.
- **Errores nuevos:**

| Código | Cuándo |
|--------|--------|
| `409 cart_empty` | No hay nada que enviar |
| `409 cart_not_available` | Algo ya no alcanza, se agotó o salió del catálogo. El carrito queda igual |
| `409 open_quotes_limit` | Ya tiene 2 abiertas |
| `409 daily_cancellations_limit` | Llegó al límite del día |
| `409 quote_closed` | Quiso cancelar una que ya terminó. Trae el estado |
| `404` | La cotización no existe o no es de la cuenta |

Los de la sucursal, el `412` por versión vieja y el `429` son los del carrito. `box_limit_exceeded` ahora cuenta también las cotizaciones y trae cuántas cajas hay en ellas.

## En vivo

- **El carrito vacío** llega a las otras pestañas con el `cart_changed` de siempre.
- **Las cajas disponibles** no cambian al enviar si ya estaban apartadas; si la reserva había vencido, bajan al volver a apartarlas. Al cancelar suben, y salen con `stock_changed`.
- **La cotización** no cambia sola en esta entrega: solo la mueve el mismo cliente. `/topic/quotes/{quoteId}` llega cuando el asesor la pueda tomar.

## Accesibilidad

- El botón deshabilitado se puede enfocar y el lector dice la razón.
- Al enviar, el foco pasa al mensaje de recibido. Al cancelar, al nuevo estado.
- El diálogo de cancelar atrapa el foco, se cierra con Escape y empieza en "Volver".
- El estado siempre va en texto, no solo en color.

## Cómo se prueba

- **Enviar:** crea una sola cotización con lo que había, vacía el carrito y las cajas quedan en revisión. Pasados 5 minutos siguen apartadas, y el worker no las borra.
- **Reserva vencida:** si hay de todo, se envía; si falta una sola caja, no se crea nada, no se gasta nada del límite y el carrito queda igual.
- **Productos que se pierden en silencio:** con la reserva vigente, un producto agotado o que salió del catálogo impide el envío; nunca se crea la cotización sin él.
- **A la vez:**
  - Dos envíos del mismo carrito dejan una cotización.
  - Con una abierta, dos envíos no dejan tres.
  - Enviar con la reserva vencida mientras otro pide la última caja: solo uno la tiene.
  - Cancelar dos veces libera las cajas una sola vez.
- **Límites:** la tercera abierta, la cuarta solicitud tras 3 cancelaciones, el cambio de día en Colombia y el tope sumando carrito y cotizaciones.
- **Permisos:** nadie ve ni cancela la de otro, y responde `404`. El personal no usa estas rutas.
- **Avisos:** le llega a los asesores de esa agencia y a los que no tienen agencia, y no a los de otra; si el evento se repite, llega una vez.
- **Web:** cada razón del botón, la conexión que se cae al enviar, el foco y la lista vacía. En el navegador, el recorrido completo en escritorio y celular.

## Orden de entrega

Cada una con su PR, docs antes que código:

1. **La API:** las tablas, enviar, ver, cancelar y los límites. Hecha el 2026-12-15.
2. **La web:** el botón, Mis cotizaciones, el detalle y cancelar. Hecha el 2026-12-15.

**La web no sale a los clientes todavía.** Hasta que existan tomar la solicitud (HU-QUO-003) y los plazos (HU-QUO-013), una solicitud sin respuesta solo la suelta el cliente. Las dos van antes del piloto.

**Criterios que quedan a medias,** porque todavía no hay quien ponga precios: el total en la lista (HU-QUO-007 CA1), cancelar una cotizada (HU-QUO-006 CA1) y no poder cancelar un pedido (HU-QUO-006 CA2). Se marcan cumplidos cuando lleguen HU-QUO-003 y HU-QUO-004.

## Fuera de esta entrega

- Tomar la solicitud y poner precios (HU-QUO-003, [quote-pricing.md](./quote-pricing.md)) y el chat (HU-QUO-008).
- Los recordatorios y la cancelación automática (HU-QUO-013 y 015).
- Devolverla al carrito para ajustar (HU-QUO-005) y confirmarla como pedido (HU-QUO-004).
- Pedido mínimo y vigencia ([Q-015](../15-project-control/open-questions.md#q-015)).
- La cotización en la app de campo.

## Para confirmar

| Qué | Propuesta | Pregunta |
|-----|-----------|----------|
| Cancelaciones por día | 3 por cuenta, configurable | [Q-071](../15-project-control/open-questions.md#q-071) |
| Tope de cajas por presentación, contando todo | 50, configurable | [Q-015](../15-project-control/open-questions.md#q-015) |
| A quién se avisa | A los asesores de la agencia | [Q-012](../15-project-control/open-questions.md#q-012), [Q-070](../15-project-control/open-questions.md#q-070) |
| Formato del número | `COT-[año]-[6 dígitos]` | Ya está por confirmar en [modeling-conventions.md](../06-data/modeling-conventions.md#números-visibles) |

Ninguna frena la construcción: son números que se configuran o textos que se cambian.
