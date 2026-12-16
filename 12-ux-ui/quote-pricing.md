# Tomar una solicitud y poner precios — Plataforma Distrialdana

> Especificación de la segunda parte de las cotizaciones: el asesor toma la solicitud, le pone precios y el cliente los ve. Se aprueba antes de programar.
>
> **Estado:** borrador (2026-12-15). Lo que sigue abierto va con "(por confirmar)".

---

## Para qué

Que cada solicitud tenga un asesor que responda y que el cliente reciba los precios en la misma cotización, sin llamadas de por medio.

**Historia, en la v0.2** ([user-stories.md](../04-requirements/user-stories.md)): HU-QUO-003 "Revisar una solicitud y enviar precios". Cierra también lo que quedó a medias de [quote-request.md](./quote-request.md#orden-de-entrega): el total en Mis cotizaciones (HU-QUO-007 CA1) y cancelar una cotizada (HU-QUO-006 CA1).

**Lo que sería un fracaso aunque funcione:**
- Que dos asesores atiendan la misma solicitud, o que nadie se entere de que otro ya la tomó.
- Que el cliente vea un total distinto de la suma de los renglones con su IVA.
- Que un precio quede mal escrito y salga al cliente sin que el asesor lo haya visto completo.
- Que una solicitud quede tomada y olvidada, con las cajas apartadas.

## Qué se decidió (2026-12-15)

- **Se arranca con las reglas de hoy:** el asesor escribe el precio por caja de cada renglón; no hay lista de precios ([Q-063](../15-project-control/open-questions.md#q-063)). El inventario del ERP trae el costo, no el precio de venta.
- **El IVA es un solo porcentaje para todo, configurable,** hasta que se sepa si cambia por producto ([Q-014](../15-project-control/open-questions.md#q-014)). Se propone 19 %.

| Enfoque | A favor | En contra |
|---------|---------|-----------|
| **Precio a mano e IVA configurable (escogido)** | No depende de nadie; se puede construir ya | Escribir cada precio es trabajo para el asesor |
| Sugerir precios desde una lista del ERP | Menos digitación | No hay lista: el reporte trae el costo, no el precio de venta |
| Esperar a que se defina el IVA | Sin cambios después | Frena todo el flujo por un número que se configura |

---

## P1. Pendientes

En el panel, nueva sección **Cotizaciones** (`/panel/cotizaciones`), para el asesor comercial. Dos pestañas:

```
Cotizaciones
[ Pendientes (3) ]  [ Mías (2) ]

COT-2026-000124 · Tienda Ficticia · 3 cajas · 2 productos
Calle 1 # 2-3 · Neiva · hace 12 min                    [ Tomar ]

COT-2026-000123 · Minimercado Ejemplo · 14 cajas · 5 productos
Carrera 4 # 5-6 · Neiva · hace 40 min                  [ Tomar ]
```

- **Pendientes** son las en revisión sin tomar de su agencia, la más vieja primero: es la que lleva más tiempo esperando. Quien no tiene agencia asignada ve las de todas, con la agencia en cada una.
- **Se actualiza sola:** llegan las nuevas y desaparecen las que tomó otro o canceló el cliente.
- **Mías** son las que él tomó: primero las que le falta cotizar, después las que esperan al cliente. Las terminadas quedan más abajo, de a 20.
- El aviso de solicitud nueva en la campana ahora lleva a la solicitud.
- **El inicio del panel** muestra al asesor cuántas tiene pendientes ([navigation-map.md](./navigation-map.md)).

## P2. Tomar

En la lista o en el detalle (`/panel/cotizaciones/{quoteId}`), que antes de tomarla ya muestra el cliente, la sucursal y los productos:

- **Al tomarla** queda a su nombre, desaparece de las pendientes de los demás y se abre el formulario de precios.
- **Si otro la tomó un instante antes:** "Laura ya tomó esta solicitud". Se quita de la lista; no se pierde nada.
- **Si el cliente la canceló:** "El cliente canceló esta solicitud".
- **Soltarla:** quien la tomó puede devolverla a pendientes mientras no le haya puesto precios ("Devolver a pendientes"). Sirve si la tomó por error o no la puede atender. Así una solicitud tomada no queda trancada. Se avisa otra vez a los asesores de la agencia.

## P3. Poner precios

```
COT-2026-000124 · Tienda Ficticia                    Tomada por ti
Para: Calle 1 # 2-3 · Neiva · enviada hace 12 min

Galletas de avena · Caja × 12 · Ref. 4220100
2 cajas × $ [   45.000 ] por caja                       $ 90.000

Jabón de barra · Caja × 50 · Ref. 5510300
1 caja  × $ [          ] por caja                             —

Subtotal                                                $ 90.000
IVA 19 %                                                $ 17.100
Total                                                  $ 107.100

[ Enviar cotización ]          Devolver a pendientes
```

- **El precio es por caja, en pesos enteros y sin IVA.** El renglón, el subtotal, el IVA y el total se calculan mientras escribe.
- **Todos los renglones llevan precio, mayor que cero.** Si falta uno, "Enviar cotización" dice cuál.
- **No cambia cantidades ni quita productos.** Si no puede atender algo, lo habla con el cliente (chat, HU-QUO-008) y el cliente la ajusta (HU-QUO-005) o la cancela.
- **Antes de enviar** se confirma con el total a la vista: "¿Enviar la cotización a Tienda Ficticia por $ 107.100? El cliente la verá enseguida y ya no podrás cambiar los precios".
- **Después de enviarla no se cambian los precios** (por confirmar, [Q-072](../15-project-control/open-questions.md#q-072)). Si se equivocó, el cliente la devuelve al carrito o la cancela, y envía otra.
- **Los precios no se guardan a medias:** viven en el formulario hasta enviarla. Si sale con precios escritos, la web le pregunta antes.
- **Si el cliente la cancela mientras escribe,** al enviar se le dice: "El cliente canceló esta solicitud". Lo que escribió no sirve para nada más.

## P4. Lo que ve el cliente

En su cotización ([quote-request.md](./quote-request.md#s2-mis-cotizaciones)):

| Cuándo | Qué ve |
|--------|--------|
| La tomaron | "Laura está revisando tu solicitud". Sigue en revisión; solo cambia el texto |
| Tiene precios | Estado **Cotizada**, el precio por caja y el total de cada renglón, el subtotal, el IVA con su porcentaje y el total |
| En Mis cotizaciones | El total donde decía "Esperando al asesor" |

```
COT-2026-000124                                        Cotizada
Te atiende Laura · cotizada el 15 dic 2026, 3:32 p. m.

Galletas de avena · Caja × 12      2 × $ 45.000      $ 90.000
Jabón de barra · Caja × 50         1 × $ 38.000      $ 38.000
───────────────────────────────────────────────────────────────
Subtotal                                            $ 128.000
IVA 19 %                                             $ 24.320
Total                                               $ 152.320

Cancelar solicitud
```

- **Del asesor solo se muestra el nombre,** sin apellido ni datos de contacto.
- **Puede cancelarla** como cuando estaba en revisión, con el mismo diálogo.
- **Confirmarla como pedido** llega con HU-QUO-004 ([quote-confirm.md](./quote-confirm.md)); mientras tanto, la cotización dice "Pronto podrás confirmarla aquí. Si la necesitas ya, escríbele a tu asesor".

---

## Reglas

- **Solo un asesor comercial toma,** y solo solicitudes de su agencia. El que no tiene agencia asignada toma de cualquiera. El administrador ve las cotizaciones, pero no las toma ni les pone precio.
- **Tomar es de quien llegue primero.** La plataforma deja tomarla solo si sigue en revisión y sin asesor; el segundo recibe en qué quedó.
- **Solo el asesor que la tomó** pone los precios o la devuelve a pendientes.
- **El cálculo lo hace el servidor,** con lo que guarda: el renglón es cajas × precio; el subtotal, la suma; el IVA, el subtotal por el porcentaje, redondeado al peso; el total, subtotal más IVA. La web calcula lo mismo para mostrarlo, pero no lo manda.
- **El porcentaje de IVA queda guardado en la cotización** al ponerle precios: si después cambia la configuración, las ya cotizadas no cambian.
- **Las cajas siguen apartadas** mientras está tomada o cotizada, como en revisión. Ni tomarla ni ponerle precio cambian el stock.
- **Una cuenta suspendida** con una cotización abierta no puede entrar a cancelarla. La cancela el asesor con sus motivos, que llegan con HU-QUO-014; hasta entonces la resuelve el administrador a mano (por confirmar).
- **Si la cancela el cliente** después de que la tomaron, se le avisa al asesor.

## Avisos

| A quién | Cuándo | Qué dice |
|---------|--------|----------|
| Asesores de la agencia | Llega una solicitud o la devuelven a pendientes | "Hay una solicitud nueva: COT-2026-000124 de Tienda Ficticia, 3 cajas", con el enlace |
| Cliente | Tiene precios | "Tu cotización COT-2026-000124 ya tiene precios: $ 152.320", con el enlace. En la campana; el correo llega con los recordatorios (HU-QUO-015) |
| Asesor que la tomó | El cliente la canceló | "Tienda Ficticia canceló la cotización COT-2026-000124" |

- **Tomarla no avisa a nadie:** a los demás les desaparece de la lista, y el cliente lo ve en su cotización.
- **Todos van por el Outbox** ([ADR-002](../05-architecture/decisions/ADR-002-module-events-observer-outbox.md)) con los eventos `QuoteTaken`, `QuoteReleased`, `QuotePriced` y `QuoteCancelled`; si se repiten, llegan una vez.

## Datos

**En `quotes` (`07-quotes.dbml`)** se crean las columnas que se dejaron para esta historia:

| Tabla | Cambio |
|-------|--------|
| `quote` | `advisor_id`, `taken_at`, `priced_at`, `subtotal_amount`, `tax_amount` y `total_amount`, que ya estaban en el modelo. Agrega `tax_rate numeric(5,2)`, el porcentaje usado, junto con los montos. Las pendientes se buscan con el índice por `agency_id` que ya existe |
| `quote_item` | `price_per_box` y `line_total`, que ya estaban en el modelo |

- **Los plazos** (`next_reminder_at`, `review_expires_at`, `offer_*`) siguen por fuera: llegan con HU-QUO-013 y HU-QUO-015.
- **Devolver a pendientes** deja `advisor_id` y `taken_at` en null otra vez. Queda en el historial con la nota "devuelta a pendientes", sin cambiar de estado, para saber quién la tuvo.
- **El porcentaje de IVA** es una configuración de la aplicación, como los demás números de las cotizaciones.

## Cómo se toma y se cotiza sin equivocarse

1. **Tomar:** un solo `UPDATE` que pone el asesor solo si `advisor_id` sigue en null, el estado es en revisión y la agencia es la suya. Si no cambia ninguna fila, se lee en qué quedó y se responde con eso.
2. **Poner precios:**
   1. Se bloquea la cotización y se revisa la versión que mandó la web (`If-Match`).
   2. Se revisa que siga en revisión y que la haya tomado él.
   3. Se revisa que vengan **todos** los renglones, una vez cada uno, con precio mayor que cero.
   4. Se guardan los precios y los montos, pasa a **cotizada** y se anota en el historial, en una sola transacción.
   5. El aviso al cliente sale después de guardar.
3. **Cancelar y cotizar a la vez:** las dos bloquean la cotización, así que gana la primera y la otra ve en qué quedó.

**Módulos:** todo vive en `quotes`. El nombre del asesor y la agencia asignada se piden a `security` y `locations` por sus interfaces, como hoy los avisos.

## API

En `07-quotes.yaml`, que ya tiene estas rutas:

| Ruta | Para | Cambia en el contrato |
|------|------|-----------------------|
| `GET /quotes?view=pending` | Pendientes | Para el asesor. Cada una trae el cliente, la sucursal, la agencia, las cajas y los productos |
| `GET /quotes?view=mine` | Mías | Las que tomó, en el orden de P1 |
| `GET /quotes/{quoteId}` | El detalle | Para el asesor: la de su agencia, aunque no la haya tomado. Trae el nombre del asesor, `taxRate`, los montos y el precio de cada renglón |
| `POST /quotes/{quoteId}/take` | Tomar | Responde la cotización |
| `POST /quotes/{quoteId}/release` | Devolver a pendientes | Nueva. Solo quien la tomó, sin precios |
| `POST /quotes/{quoteId}/price` | Poner precios | Pide `If-Match`. `pricePerBox` en pesos enteros |

- **El cliente** recibe lo mismo en `GET /quotes` y `GET /quotes/{quoteId}`: el total, los montos, el porcentaje, los precios y el nombre del asesor.
- **Errores nuevos:**

| Código | Cuándo |
|--------|--------|
| `409 quote_already_taken` | Otro la tomó antes. Trae su nombre |
| `409 quote_closed` | Ya terminó (la canceló el cliente). Trae el estado |
| `409 quote_not_in_review` | Quiso tomarla, soltarla o cotizarla cuando ya está cotizada |
| `400 view_required` | El personal pidió la lista sin decir cuál |
| `403` | No es asesor |
| `403 quote_other_agency` | Quiso tomar una de otra agencia |
| `403 quote_not_yours` | Quiso soltar o cotizar una que no tomó él |
| `422 invalid_prices` | Falta un renglón, sobra uno, se repite o un precio no es mayor que cero o trae centavos; dice cuál |
| `412` | La versión ya no es la última |
| `428` | Cotizó sin `If-Match` |

## En vivo

- **`/user/queue/quote-requests`:** llega una solicitud nueva, la tomaron, la devolvieron o la cancelaron. El servidor se lo manda a los asesores de esa agencia, a los que no tienen agencia y al administrador; así la web no necesita saber la agencia del asesor. Trae el identificador, la agencia y qué pasó; la web vuelve a pedir la lista.
- **`/topic/quotes/{quoteId}`:** la tomaron, tiene precios o la cancelaron. Lo escuchan el cliente de la cuenta y el asesor que la tomó.
- La autorización es la del tiempo real de hoy: se revisa al suscribirse, con la sesión del `CONNECT`.

## Accesibilidad

- Cada precio tiene su etiqueta con el producto: "Precio por caja de Galletas de avena".
- El total se anuncia al cambiar sin interrumpir (`aria-live="polite"`).
- Si falta un precio, el foco va a ese campo y el error dice cuál.
- Al tomar, el foco va al primer precio. Al enviar, al nuevo estado.
- Cuando otro la toma, la lista lo anuncia sin mover el foco.

## Cómo se prueba

- **Tomar:** queda a su nombre y sale de las pendientes de los demás. Uno de otra agencia no puede.
- **A la vez:** dos asesores toman la misma y solo uno queda; el otro recibe el nombre. El cliente cancela mientras el asesor cotiza y solo pasa una de las dos.
- **Precios:** todos los renglones o ninguno; precio cero, negativo, con decimales o de un renglón ajeno, no. El total es la suma con el IVA redondeado al peso, y no cambia si después cambia el porcentaje.
- **Devolver a pendientes:** vuelve a la lista de todos y se avisa otra vez; ya cotizada, no se puede.
- **Permisos:** el administrador ve y no toma; el cliente no ve las de otro; el asesor no ve las de otra agencia.
- **Cliente:** ve los precios, el total en la lista y puede cancelar una cotizada; las cajas se liberan.
- **Avisos:** el del cliente al cotizar y el del asesor cuando el cliente cancela; una vez cada uno.
- **Web:** tomar con la lista viva, el formulario con su cálculo y los errores, el foco y salir con precios escritos. En el navegador, con dos asesores y un cliente, en escritorio y celular.

## Orden de entrega

Cada una con su PR, docs antes que código:

1. **La API:** tomar, soltar, poner precios, las listas del asesor, los avisos y el tiempo real. Hecha el 2026-12-15.
2. **La web:** la sección del panel, el formulario de precios y lo que ve el cliente. Hecha el 2026-12-15.

**La web sigue sin salir a los clientes.** Con esto el asesor responde, pero el cliente todavía no puede confirmar (HU-QUO-004) y nada vence solo (HU-QUO-013 y HU-QUO-015). Las tres van antes del piloto.

## Fuera de esta entrega

- El chat con el cliente (HU-QUO-008).
- Que el asesor cancele por inactividad o posible orden falsa (HU-QUO-014).
- Reasignar una solicitud tomada a otro asesor: la puede soltar quien la tiene; el administrador, más adelante.
- Sugerir precios desde una lista del ERP ([Q-063](../15-project-control/open-questions.md#q-063)).
- IVA distinto por producto ([Q-014](../15-project-control/open-questions.md#q-014)).
- Avisar primero al asesor del cliente ([Q-070](../15-project-control/open-questions.md#q-070)).
- La cotización en la app de campo.

## Para confirmar

| Qué | Propuesta | Pregunta |
|-----|-----------|----------|
| Porcentaje de IVA y si cambia por producto | 19 % para todo, configurable | [Q-014](../15-project-control/open-questions.md#q-014) |
| Precios sugeridos | A mano en cada cotización | [Q-063](../15-project-control/open-questions.md#q-063) |
| Corregir precios ya enviados | No: el cliente la devuelve o la cancela | [Q-072](../15-project-control/open-questions.md#q-072) |
| A quién se avisa | A los asesores de la agencia | [Q-012](../15-project-control/open-questions.md#q-012), [Q-070](../15-project-control/open-questions.md#q-070) |

Ninguna frena la construcción: son números que se configuran o reglas que se cambian después.
