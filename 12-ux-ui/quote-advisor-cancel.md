# Cancelar una cotización por inactividad del cliente — Plataforma Distrialdana

> Especificación de la última parte de las cotizaciones de la v0.2: el asesor que tomó una cotización la cancela cuando el cliente deja de responder en el chat, o cuando sospecha que es una orden falsa. Se aprueba antes de programar.
>
> **Estado:** borrador (2026-12-17). Lo que sigue abierto va con "(por confirmar)".

---

## Para qué

Que las cajas no se queden apartadas por un cliente que pidió y no volvió a contestar. Hoy el asesor solo puede esperar los plazos: 2 horas en horario laboral sin precios, o 2 horas cotizada sin respuesta ([quote-deadlines.md](./quote-deadlines.md)). Con esto, si el asesor le pregunta algo al cliente y este no contesta en 15 minutos, la cancela y las cajas vuelven a quedar libres.

También es la puerta del contador de abuso: cancelar por **posible orden falsa** suma una incidencia al cliente, que después usa la suspensión de reservas (HU-CUS-003).

**Historias, en la v0.2** ([user-stories.md](../04-requirements/user-stories.md)):
- HU-QUO-014 "Cancelar una cotización por inactividad del cliente".

**Lo que sería un fracaso aunque funcione:**
- Cancelarle a un cliente que está esperando al asesor, o que acaba de contestar.
- Que el cliente se entere de que lo marcaron como posible orden falsa.
- Que una cancelación del asesor le cuente al cliente como suya para el límite de 3 al día.
- Que la incidencia se sume dos veces, o que no se sume, si algo falla a medio camino.

## Qué se decidió (2026-12-17)

- **Los 15 minutos cuentan desde que el asesor escribió.** Desde el primer mensaje del asesor que el cliente no ha contestado. Si el asesor no ha escrito nada, no se puede cancelar: primero le pregunta algo al cliente por el chat. Así nunca se cancela a un cliente que está esperando respuesta.
- **No es automático.** El asesor decide; la plataforma solo dice desde cuándo puede.

## V1. Cuándo puede cancelar

Solo **el asesor que la tomó**, con la cotización **en revisión o cotizada**.

Debajo del chat, en el detalle del panel ([quote-chat.md](./quote-chat.md#c3-lo-que-ve-el-asesor)):

- **Si el asesor no ha escrito, o el cliente ya contestó todo:** "Si el cliente deja de responder, escríbele. Podrás cancelarla 15 minutos después."
- **Si el asesor escribió y el cliente no ha contestado:** "Si el cliente no responde, podrás cancelarla desde las 3:42 p. m."
- **Pasados los 15 minutos:** aparece el botón **Cancelar cotización**. La hora se revisa sola cada minuto, sin recargar.

```
Chat con el cliente
  ...
  Tú, 3:27 p. m.
  ¿Te sirve otra marca de canela?
[ Escribe un mensaje ]
[ Enviar ]

Si el cliente no responde, podrás cancelarla desde las 3:42 p. m.
```

- **Cuenta el primer mensaje sin contestar:** si el asesor escribe otra vez, el reloj no vuelve a empezar.
- **Si el cliente contesta**, el reloj se apaga hasta que el asesor vuelva a escribir.
- **Solo cuentan los mensajes de quien la tiene:** si otro asesor la devolvió, el nuevo primero le escribe al cliente.
- **Los mensajes del sistema no cuentan** para nadie.
- **Son 15 minutos corridos,** no en horario laboral, porque el asesor está ahí cuando cancela (por confirmar).

## V2. Cancelar

Al tocar **Cancelar cotización** se abre:

```
¿Cancelar COT-2026-000124?
Las cajas quedan libres y le avisamos al cliente. No se puede deshacer.

¿Por qué? (obligatorio)
( ) El cliente no respondió
( ) Posible orden falsa

[ Volver ]   [ Cancelar cotización ]
```

- **Con "Posible orden falsa"** aparece:
  - El aviso "Suma al contador de abuso del cliente. El cliente no ve este motivo."
  - El campo opcional **¿Qué viste?**, de hasta 250 caracteres, que lee el administrador al revisar el caso.
- **Sin motivo** no cancela: "Escoge un motivo." junto a las opciones, con el foco ahí.
- **Al cancelar** se queda en el detalle, que pasa a **Cancelada** con "La cancelaste: el cliente no respondió." o "La cancelaste: posible orden falsa.". El chat queda de solo lectura.
- **Si el cliente contestó en el camino,** no cancela: "El cliente respondió. Revisa el chat." (`customer_not_asked`).
- **Si la cotización terminó en el camino** (el cliente la confirmó, la ajustó o la canceló, o venció), muestra en qué quedó, como hoy (`quote_closed`).

## V3. Lo que ve el cliente

- **El estado** pasa a **Cancelada**. En el detalle, con los dos motivos: "Tu asesor la canceló porque no recibió respuesta. Tus cajas quedaron libres; puedes volver a pedirla."
- **El chat** muestra el mensaje del sistema "Se canceló: el cliente no respondió." con los dos motivos. Hoy el de posible orden falsa dice "posible orden falsa" y se cambia.
- **La API tampoco le dice el motivo real:** con posible orden falsa, al cliente le responde `cancelReason: customer_inactive`. El personal sí ve el real.
- **Le llega el aviso** en la campana y por correo (ver Avisos).
- **No cuenta para su límite** de 3 cancelaciones al día ni para el bloqueo del carrito.

## Reglas

- Solo el asesor que la tomó, y solo en revisión o cotizada. Ni el administrador ni otro asesor de la agencia.
- El motivo es obligatorio para el asesor. El cliente no puede mandar `reason`, ni el asesor `motive`.
- La nota solo va con `possible_false_order`.
- Las cajas se liberan y se apagan los plazos, como cuando cancela el cliente ([quote-deadlines.md](./quote-deadlines.md#los-plazos)).
- `possible_false_order` suma una incidencia `false_order` al cliente (`customers.customer_incident`). `customer_inactive` no suma nada.
- La suspensión al llegar al límite es HU-CUS-003; aquí solo se suma.

## Avisos

| Para | Cuándo | Por dónde | Texto |
|------|--------|-----------|-------|
| Cliente | El asesor la cancela, con cualquiera de los dos motivos | Campana y correo | "Tu asesor canceló la cotización {{quoteNumber}} porque no recibió respuesta. Tus cajas quedaron libres." |

Tipo nuevo: `quote_cancelled_by_advisor`. Sale por el Outbox con `QuoteCancelled`, como los demás avisos de cotizaciones.

## Datos

- **Sin columnas nuevas en `quotes.quote`.** Se usan `cancel_reason`, `cancelled_by` (el asesor) y `cancelled_at`, que ya existen.
- **Se quitan del modelo** `last_customer_message_at` y `cancel_note`, que nunca llegaron a la base. Los 15 minutos salen de `quote_message`, y la nota va a la incidencia.
- **`customers.customer_incident`**, que ya existe: `incident_type = false_order`, `source_module = quotes`, `source_id` es la cotización, `source_event_id` es el del evento, `reason` es la nota y `created_by` el asesor.

## Cómo se sabe que el cliente no respondió

Con la cotización bloqueada (`lockAny`, como al cancelar):

1. Se busca el último mensaje del cliente.
2. Se busca el primer mensaje del asesor que la tiene (`sender_app_user_id`) después de ese. Si el cliente nunca escribió, el primero de ese asesor.
3. Si no hay, `409 customer_not_asked`. Si no han pasado 15 minutos desde ese mensaje, `409 customer_not_inactive` con `cancellableAt`, que es ese mensaje más 15 minutos.

El índice `(quote_id, created_at)` de `quote_message` ya sirve para las dos búsquedas.

## API

En `07-quotes.yaml`, la ruta que ya existe, completa:

| Dónde | Cambio |
|-------|--------|
| `POST /quotes/{quoteId}/cancel` | El asesor manda `reason` (obligatorio) y, solo con `possible_false_order`, `note`. Responde `200` con la `Quote` |
| Errores del asesor | `400 validation_failed` sin `reason`, con `motive` o con `note` y `customer_inactive`; `403 forbidden` si no la tomó; `404 quote_not_found`; `409 quote_closed` (con `quoteStatus`); `409 customer_not_asked`: no le ha escrito al cliente; `409 customer_not_inactive`: no han pasado 15 minutos, con `cancellableAt` |
| Errores del cliente | Los de hoy, más `400 validation_failed` si manda `reason` o `note` |

- **El cliente que contestó en el camino** cae en `customer_not_asked`: ya no hay mensaje del asesor sin contestar. La web lo muestra como "El cliente respondió. Revisa el chat."
- **La web no pregunta la hora:** la calcula con los mensajes del chat que ya tiene. El servidor decide.
- **Sin `If-Match`,** como cancelar el cliente.

## En vivo

- **`/topic/quotes/{quoteId}`** dice que cambió, como al cancelar el cliente: su detalle pasa a Cancelada.
- **El mensaje del sistema** llega por `quote_message_created`, como los demás.
- **La cola `/user/queue/quote-requests`** no cambia: una cotización tomada ya no está en Pendientes.

## Accesibilidad

- El diálogo empieza en **Volver**, y Escape lo cierra, como el de cancelar del cliente.
- Las opciones son un grupo de radios con su leyenda; el error se anuncia y queda ligado al grupo.
- La hora desde la que puede cancelar es texto, y el cambio a botón se anuncia con `role="status"`.

## Cómo se prueba

- **La API:**
  - Cancelar en revisión y cotizada, con los dos motivos. Queda `cancelled` con el motivo, el asesor y la hora; las cajas libres; los plazos en null; el mensaje del sistema; el aviso al cliente, una vez.
  - Los 15 minutos, con el reloj de prueba:
    - sin mensajes del asesor no se puede;
    - a los 14:59 no se puede y a los 15:00 sí;
    - si el asesor escribe otra vez, no reinicia;
    - si el cliente contesta, ya no se puede;
    - el mensaje sin contestar de un asesor que la devolvió no le sirve al siguiente.
  - No cancela: otro asesor, el administrador, una sin tomar, una terminada. Tampoco el cliente con `reason`, ni el asesor sin `reason` o con `motive`. En todos, nada cambia.
  - `possible_false_order` crea una incidencia `false_order` con la nota y el asesor; `customer_inactive` no. Si el evento se entrega dos veces, queda una sola.
  - No cuenta para el límite de cancelaciones del cliente.
  - Con posible orden falsa, el cliente recibe `customer_inactive` y el asesor `possible_false_order`.
  - El cliente contesta mientras el asesor cancela, y el cliente confirma mientras el asesor cancela: solo pasa uno.
- **Web:** el texto con la hora y el botón al cumplirse, sin recargar; el diálogo con el motivo obligatorio, la nota solo con orden falsa, `customer_not_asked` y `quote_closed`; lo que ve el cliente. En el navegador, con el cliente y el asesor.

## Orden de entrega

Cada una con su PR, docs antes que código:

1. **Contrato y modelo:** los errores de cancelar, el tipo de aviso, quitar las dos columnas que no se usan y la consecuencia nueva de `QuoteCancelled`.
2. **La API:** cancelar por el asesor, la incidencia en `customers`, el aviso y el mensaje del sistema.
3. **La web:** la hora y el botón en el panel, el diálogo y lo que ve el cliente.

## Fuera de esta entrega

- La suspensión de reservas al llegar al límite de incidencias, y levantarla (HU-CUS-003).
- Cancelar automáticamente cuando el cliente no responde.
- Que el administrador cancele en nombre del asesor.
- Ver la lista de incidencias de un cliente: hoy ya se ve el contador en su ficha.

## Para confirmar

| Qué | Propuesta | Pregunta |
|-----|-----------|----------|
| Los 15 minutos | Corridos, no en horario laboral | ¿Y si el asesor escribe a las 11:25 a. m., justo antes del almuerzo del cliente? |
| Lo que ve el cliente | El mismo texto con los dos motivos: "no recibió respuesta" | ¿Se le dice algo distinto al cliente de una posible orden falsa? |
| La nota | Solo con posible orden falsa | — |

Ninguna frena la construcción.
