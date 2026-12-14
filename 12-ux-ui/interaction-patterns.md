# Patrones de interacción — Plataforma Distrialdana

> Cómo se muestra lo que cambia solo: reservas que vencen, solicitudes que toma otro asesor, mensajes que llegan, conexión que se cae, sesión que vence y errores de la API. Es la parte más delicada de esta plataforma.
>
> **Estado:** borrador. Sale de las reglas de [entities-and-rules.md](../02-domain/entities-and-rules.md), de [realtime.md](../07-api/realtime.md) y de los errores de [guidelines.md](../07-api/guidelines.md#errores).

---

## Principios

1. **La pantalla nunca miente.** Si una reserva venció u otro asesor tomó la solicitud, se dice al momento, en lugar de dejar que la persona actúe sobre algo que ya cambió.
2. **El tiempo real avisa; el servidor decide.** Un mensaje del tiempo real solo dice "algo cambió": la pantalla vuelve a pedir el dato por REST ([realtime.md](../07-api/realtime.md)). Si el aviso no llega, la acción igual se valida en el servidor.
3. **Nada se pierde por un problema técnico.** Lo escrito en un formulario o en el chat se conserva si se cae la conexión o vence la sesión.
4. **Cada aviso dice qué pasó y qué hacer.** Nunca un código ni un "Error inesperado" solo.

---

## Reserva del carrito

El detalle está en [cart.md](./cart.md).

| Momento | Qué ve el cliente |
|---------|-------------------|
| Agrega la primera caja | "Agregado al carrito" (notificación breve) y el contador del carrito sube |
| En el carrito | Banner "Tus cajas están reservadas por 4:32", con el tiempo bajando |
| Cualquier cambio | El contador vuelve a 5:00 para **todo** el carrito |
| Último minuto | El banner pasa a `warning`: "La reserva vence en 0:45. Cualquier cambio la renueva" |
| Vence | "Pasaron 5 minutos sin cambios y liberamos las cajas. Tus productos siguen aquí", con el botón "Volver a reservar". Al tocarlo, las cantidades se revisan contra lo disponible |
| Envía la solicitud | La reserva pasa a "en revisión" y el contador desaparece: ya no vence por inactividad |

- El contador se calcula con el vencimiento y la hora que manda el servidor, no con el reloj del equipo.
- Si al volver a reservar ya no alcanzan las cajas: "De Galletas de avena ahora hay 1 caja disponible. Ajustamos tu carrito a 1".

## Stock que cambia mientras se mira

- La página suscrita a `/topic/catalog/agencies/{id}/presentations/{id}/stock` actualiza "18 cajas disponibles" sin recargar y **sin mover la página**.
- Si alguien se lleva las últimas mientras otra persona las tiene en el selector, el botón cambia a "Ya no hay cajas disponibles" antes de que lo presione. Si igual lo presiona (el aviso no llegó), el servidor responde `409` y se muestra el mismo texto.
- "Agotado" en rojo solo para lo que ya estaba agotado al entrar. Si se acaba porque la persona se llevó todo: "Ya llevas todas las cajas disponibles", en tono neutro.

## Enviar la solicitud

- Estado de espera honesto: "Recibimos tu solicitud COT-2026-000123. Tu asesor te responde en horario hábil". El detalle está en [quote-request.md](./quote-request.md). Nada de respuestas instantáneas simuladas, como en el prototipo.
- Fuera del horario: "Tu solicitud empieza a atenderse a las 7:30 a. m.". Llega con los plazos (HU-QUO-013), cuando se confirme el horario.
- Cuando un asesor la toma, el cliente recibe: "Asesor 1 está revisando tu solicitud".

## Tomar una solicitud

| Caso | Qué ve el asesor |
|------|------------------|
| Llega una nueva | Aparece arriba en "Pendientes", con un aviso y sonido opcional |
| Otro asesor la toma | Desaparece de su lista con una animación corta (o sin animación, si pidió reducir movimiento) |
| La toman dos a la vez | Al que pierde: "Otro asesor ya tomó esta solicitud" (`409 quote_already_taken`) y la lista se actualiza |
| A los 15 min y a la hora sin tomar | La tarjeta muestra "⚠ Por recordar" y llega el recordatorio |
| A las 2 horas | Sale de la lista: "Se canceló por tiempo; liberamos las cajas" |

## Plazos de la cotización

- El asesor ve siempre cuándo vence: "Vence a las 3:00 p. m.". El cliente, en una cotizada: "Responde antes de las 3:00 p. m.".
- Las horas se muestran **en hora de Colombia** y ya contando el horario laboral y los festivos; nadie tiene que hacer la cuenta.
- Cuando vence: la insignia pasa a "Cancelada", con el motivo en palabras ("Venció sin respuesta"), y las acciones desaparecen.

## Chat de la cotización

| Situación | Comportamiento |
|-----------|----------------|
| Enviar | El mensaje aparece al instante como "Enviando…" y pasa a enviado cuando responde el servidor |
| Falla el envío | Queda en la lista con "No se envió · Reintentar"; no se borra lo escrito |
| La otra persona no está conectada | El mensaje se guarda y le llega un aviso (`RNF-TRE-02`) |
| Leído | "Visto" cuando la otra persona lo abre (`/messages/read`) |
| Mensajes del sistema | Centrados y en otro estilo: "La cotización tiene precios", "Se canceló por inactividad" |
| Escribiendo… | Indicador sin animación infinita si se pidió reducir movimiento |

## Conexión de tiempo real perdida

| Situación | Qué se ve |
|-----------|-----------|
| Se corta | Tras unos segundos sin reconectar, un banner discreto: "Reconectando…". Lo demás sigue funcionando por REST |
| Vuelve | El banner se va y la pantalla **vuelve a pedir el estado** por REST, porque pudo perderse algún aviso mientras tanto |
| No vuelve en un minuto | "Sin actualizaciones en vivo. [Recargar]" |

## Sin internet (app de campo)

- Banner fijo: "Sin conexión · Catálogo guardado el 20 nov, 6:10 a. m.".
- Funciona: recorrer, buscar y ver el detalle del catálogo descargado (`RNF-OFF-01`).
- No funciona, y se dice: descargar cambios, avisos. Los botones que necesitan red se deshabilitan con la razón, no fallan al presionarlos.
- Descarga cortada: "La actualización se interrumpió. Sigue usando el catálogo del 20 nov. [Reintentar]" (`RNF-OFF-03`).
- Abrir la app sin internet: entra con la sesión y el perfil guardados; no pide ingresar de nuevo. Si nunca se descargó el catálogo, lo dice y lleva a Descargas para cuando haya red.

## Sesión vencida

- La web renueva el token sola antes de que venza; la persona no se entera.
- Si no se puede renovar (pasaron 7 días o la sesión se cerró en otro lado): "Tu sesión terminó. Ingresa de nuevo para continuar". Después de ingresar, vuelve **a la misma pantalla**, con lo que había escrito.
- El carrito no se pierde: vive en el servidor.

## Firmar con la contraseña

- El diálogo de firma pide la contraseña y dice qué se va a aprobar: "2 órdenes por $0.000.000".
- La confirmación dura 2 minutos. Si la persona tarda más en firmar: "Por seguridad, confirma tu contraseña otra vez".
- Una contraseña equivocada cuenta como intento fallido, igual que al ingresar; se avisa cuántos quedan antes del bloqueo.

## Dos personas editando lo mismo

Cuando el servidor responde `412` (alguien cambió el registro antes, [guidelines.md](../07-api/guidelines.md#concurrencia)):

"Alguien actualizó esta orden mientras la editabas. [Ver los cambios] [Descartar lo mío]". Lo escrito no se pierde hasta que la persona decide.

## Acciones que no se repiten

- El botón queda en "cargando" desde el primer clic hasta la respuesta; no se puede presionar dos veces.
- Si igual llega una segunda (por ejemplo, la red reenvió), el servidor la rechaza y la pantalla muestra el resultado de la primera, no un error.

---

## Errores de la API

La API responde con Problem Details: `title` y `detail` ya vienen en español para mostrarse ([guidelines.md](../07-api/guidelines.md#errores)). La pantalla usa el `code` para decidir **dónde** y **cómo** mostrarlo.

| Respuesta | Dónde se muestra | Ejemplo de texto |
|-----------|------------------|------------------|
| `400` / `422` con `errors` | Debajo de cada campo | "La cantidad debe ser al menos 1 caja" |
| `401` | Lleva a ingresar ([Sesión vencida](#sesión-vencida)) | "Tu sesión terminó. Ingresa de nuevo" |
| `403` | En la pantalla, sin borrar lo demás | "No tiene permiso para esta acción" |
| `404` | Pantalla de "no existe" con el buscador | "No encontramos esta cotización" |
| `409` | Junto a la acción, con el `detail` | "Otro asesor ya tomó esta solicitud", "De esta presentación quedan 3 cajas" |
| `412` | Diálogo de conflicto | [Dos personas editando lo mismo](#dos-personas-editando-lo-mismo) |
| `423` | En el formulario de ingreso | "Tu cuenta está bloqueada por intentos fallidos. Intenta de nuevo en 12 minutos" |
| `429` | Junto a la acción, con el tiempo de `Retry-After` | "Hiciste muchos intentos seguidos. Espera un minuto" |
| `500` o sin respuesta | Notificación con reintentar | "No pudimos completar la acción. Intenta de nuevo" |
| Sin red | Banner | "Sin conexión. Revisa tu internet" |

- El `traceId` no se muestra, salvo en un "Detalles para soporte" plegado en el panel interno.
- Si el `code` es desconocido para la pantalla, se muestra el `title` y el `detail` tal como vienen.

---

## Avisos de la campana

- El número de no leídos se actualiza por `/user/queue/notifications`.
- Un aviso nuevo se anuncia a los lectores de pantalla de forma educada (`aria-live="polite"`), sin interrumpir.
- Cada aviso lleva a su pantalla: "Tu cotización tiene precios" abre la cotización.
- Se pueden marcar leídos y borrar ([03-notifications.yaml](../07-api/contracts/03-notifications.yaml)).
