# Chat de la cotización — Plataforma Distrialdana

> Especificación de la sexta parte de las cotizaciones: el cliente y el asesor que la atiende conversan dentro de la cotización, en vivo, con avisos cuando la otra persona no está y con atajos a las acciones que ya existen. Se aprueba antes de programar.
>
> **Estado:** borrador (2026-12-17). Lo que sigue abierto va con "(por confirmar)".

---

## Para qué

Que el cliente y el asesor resuelvan las dudas de una cotización sin llamarse: otra marca, cuándo llega, un mejor precio. Hoy el asesor no tiene cómo pedirle al cliente que ajuste algo, y el cliente no tiene cómo preguntar antes de confirmar.

**Historias, en la v0.2** ([user-stories.md](../04-requirements/user-stories.md)):
- HU-QUO-008 "Conversar con el asesor sobre una cotización".
- Prepara HU-QUO-014: el asesor cancela por inactividad contando desde el último mensaje del cliente.

**Lo que sería un fracaso aunque funcione:**
- Que un mensaje se pierda: enviado para quien escribe y sin llegar a la otra persona.
- Que la campana se llene con un aviso por cada mensaje de una conversación que ya están teniendo.
- Que alguien que no es el cliente ni el asesor que la atiende lea la conversación, aunque adivine el id.
- Que una opción rápida haga algo distinto del botón que ya existe, o que el cliente crea que confirmó con un mensaje.
- Que lo escrito se borre porque falló el envío o se cayó la conexión.

## Qué se decidió (2026-12-17)

- **Las opciones rápidas son atajos a lo que ya existe.** Confirmar, Ajustar y Cancelar abren los mismos diálogos de [quote-confirm.md](./quote-confirm.md), [quote-adjust.md](./quote-adjust.md) y [quote-request.md](./quote-request.md#reglas); no envían mensajes. "Preguntar" ofrece preguntas listas que se envían como un mensaje normal.
- **El aviso sale con espera.** La pantalla que tiene el chat abierto marca como leído lo que le llega. El worker busca los mensajes que siguen sin leer después de **1 minuto** y manda **un aviso por cotización**, no uno por mensaje. Así no hace falta saber quién está conectado.

| Opción para el aviso | A favor | En contra |
|----------------------|---------|-----------|
| **Con espera (escogida)** | No cruza procesos; con el chat abierto no sale aviso; un aviso por conversación | Si no está, el aviso tarda hasta unos 2 minutos |
| Presencia en el tiempo real | Al instante | La API tendría que preguntarle al tiempo real; falla con varias pestañas o una conexión que se cayó sin cerrarse |
| Avisar siempre | La más simple | Llena la campana en una conversación de diez mensajes |

## C1. Cuándo hay chat

| Estado de la cotización | El chat |
|-------------------------|---------|
| En revisión, sin tomar | No se muestra: todavía no hay con quién hablar. En su lugar: "Cuando un asesor tome tu solicitud, podrás escribirle aquí." |
| En revisión, tomada | Abierto |
| Cotizada | Abierto |
| Pedido, Cancelada, Devuelta al carrito | Solo de lectura: se ve la conversación, sin caja para escribir ni opciones rápidas. "Esta cotización terminó. Si necesitas algo, escríbele a tu asesor por WhatsApp." |

- **Si el asesor la devuelve a pendientes y la toma otro,** el nuevo ve la conversación completa y el anterior deja de verla. La conversación es de la cotización, no del asesor.
- **Pedir la cancelación de un pedido desde el chat** (HU-QUO-010) llega con esa historia; por ahora un pedido tiene el chat solo de lectura.

## C2. Lo que ve el cliente

En `/cotizaciones/{id}`, como en el [wireframe](./wireframes.md#4-cotización-y-chat): en el celular el chat va **arriba**, antes de los productos; en escritorio, a la derecha.

```
┌──────────────────────────────────────┐
│ Chat con tu asesor                    │
│        Hola, ¿te sirve otra marca?  ◀ │  asesor, con la hora
│ ▶ Sí, la que tengan                   │  cliente · Visto
│     ── La cotización tiene precios ── │  sistema
│ [Escribir un mensaje…]       [Enviar] │
│ [Confirmar] [Ajustar] [Cancelar] [Preguntar ▾] │
└──────────────────────────────────────┘
```

- **Opciones rápidas según el estado:** cotizada, las cuatro; en revisión tomada, Ajustar, Cancelar y Preguntar. Son las mismas reglas de los botones de la página.
- **Preguntar** abre una lista corta (por confirmar con comercial):
  - "¿Tienen otra marca?"
  - "¿Cuándo me llega?"
  - "¿Me pueden dar un mejor precio?"

  Al escoger una, se envía tal cual, con `quickAction: ask`.
- **Mensajes más viejos:** se muestran los últimos 30; "Ver mensajes anteriores" trae los siguientes 30.
- **Enter envía y Shift+Enter hace salto de línea** en escritorio; en el celular, solo el botón.
- **Contador** cuando faltan 200 caracteres para el máximo de 2.000.

## C3. Lo que ve el asesor

En `/panel/cotizaciones/{número}`, al lado de los productos y los precios, como en el [wireframe 6](./wireframes.md#6-poner-precios). La misma caja de mensajes, sin opciones rápidas por ahora: sus acciones (poner precios, devolver a pendientes) ya están en la página.

- Solo el asesor que la tomó ve el chat. Otro asesor o el administrador ven la cotización sin el chat (por confirmar si el administrador debe poder leerlo).

## C4. Mensajes del sistema

Cuando la cotización cambia de estado, queda un mensaje del sistema en la conversación, en la misma transacción del cambio. Los ven las dos personas, con el mismo texto, centrados y en otro estilo ([interaction-patterns.md](./interaction-patterns.md#chat-de-la-cotización)):

| Cambio | Mensaje |
|--------|---------|
| La toma un asesor | "Un asesor tomó la solicitud." |
| La devuelve a pendientes | "El asesor la devolvió a pendientes. Otro asesor la va a atender." |
| Tiene precios | "La cotización tiene precios." |
| Confirmada | "Se confirmó como el pedido PED-2026-000045." |
| Cancelada | "Se canceló: {motivo en palabras}." Con posible orden falsa dice lo mismo que por inactividad: "el cliente no respondió" ([quote-advisor-cancel.md](./quote-advisor-cancel.md#v3-lo-que-ve-el-cliente)) |
| Vencida | "Venció sin respuesta." |
| Devuelta al carrito | "Volvió al carrito para ajustar las cantidades." |

- **No generan aviso:** cada cambio ya tiene el suyo.
- **Las cotizaciones de antes** de esta entrega no tienen esos mensajes, y no se rellenan.

## Reglas

- **Quién escribe y lee:** el cliente de la cotización (la misma regla del detalle) y el asesor que la tomó. Cualquier otro recibe `404`, como si no existiera (CA5).
- **Un mensaje** tiene de 1 a 2.000 caracteres, sin espacios al inicio ni al final. No se edita ni se borra.
- **Límite:** 20 mensajes por minuto por persona (por confirmar). El que se pasa recibe `429` con "Estás enviando muchos mensajes. Espera un momento.".
- **Leído:** al abrir el chat, y cada vez que llega un mensaje con la página visible, la pantalla marca como leído todo lo de la otra persona. Con la pestaña en segundo plano no se marca.
- **El texto es del usuario:** se muestra como texto, nunca como HTML, y los enlaces no se vuelven clicables (por confirmar).

## Avisos

| A quién | Cuándo | Qué dice |
|---------|--------|----------|
| El asesor que la tomó | Un mensaje del cliente lleva 1 minuto sin leer | "Tienda Ficticia te escribió en COT-2026-000124." |
| El cliente | Un mensaje del asesor lleva 1 minuto sin leer | "Tu asesor te escribió en COT-2026-000124." |

- **Va en la campana** con el enlace a la cotización (`/cotizaciones/{quoteId}` o `/panel/cotizaciones/{quoteId}`), por el Outbox con el evento `QuoteMessagesUnread` ([domain-events.md](../02-domain/domain-events.md)). Tipo nuevo: `quote_message_received`. No va por correo ([03-notifications.dbml](../06-data/models/03-notifications.dbml)).
- **Uno por conversación:** si ya se avisó por un mensaje que sigue sin leer, los que llegan después no generan otro. Cuando la persona lee, el siguiente mensaje sin leer sí vuelve a avisar.
- **El texto del mensaje no va en el aviso:** solo quién escribió y en qué cotización.

## Datos

- **`quotes.quote_message`**, que ya está en el modelo ([07-quotes.dbml](../06-data/models/07-quotes.dbml)), con una columna nueva **`notified_at timestamptz`**: cuándo el worker avisó por este mensaje. Un índice parcial para el worker sobre los que no tienen `read_at` ni `notified_at`.
- **`notifications`:** el tipo `quote_message_received` con su plantilla en la campana.

## Cómo se avisa sin repetir

El worker, cada minuto (el mismo job de los plazos u otro al lado, decisión de quien construye):

1. Toma de a una tanda, con `for update skip locked`, los mensajes de cliente o asesor sin `read_at`, sin `notified_at` y con más de 1 minuto.
2. Los agrupa por cotización y por quien los debe leer.
3. Si en esa conversación ya hay un mensaje avisado y todavía sin leer, solo les pone `notified_at`. Si no, publica `QuoteMessagesUnread` en el Outbox y les pone `notified_at`.

Si el asesor ya no es el que la atiende, o la cotización terminó, se les pone `notified_at` sin avisar.

**Módulos:** todo vive en `quotes`. El aviso lo arma `notifications` al escuchar el evento, como los demás.

## API

En `07-quotes.yaml`, las rutas que ya existen, completas:

| Dónde | Cambio |
|-------|--------|
| `GET /quotes/{quoteId}/messages` | Los más nuevos primero; la web pide `limit=30`, y `after` trae los anteriores. `404 quote_not_found` para quien no puede verla. Una cotización sin tomar responde la lista vacía |
| `POST /quotes/{quoteId}/messages` | `201` con el `Message`. Errores: `404 quote_not_found`; `409 chat_closed` (con `quoteStatus`) si terminó o nadie la ha tomado; `400 validation_failed` si el texto queda vacío o pasa de 2.000; `429` |
| `POST /quotes/{quoteId}/messages/read` | `204`. Marca leídos los de la otra persona; si no hay ninguno, igual `204` |
| `Message` | `quickAction` solo acepta `ask` por ahora; `confirm`, `adjust` y `cancel` quedan fuera porque no envían mensajes, y `cancel_order` llega con HU-QUO-010 |

- **Sin `If-Match`:** un mensaje no compite con otro.
- **El mensaje propio** se muestra con la respuesta del `POST`; el que llega por el tiempo real con el mismo `messageId` no se repite.

## En vivo

- **`quote_message_created`** por `/topic/quotes/{quoteId}`, que ya existe y ya revisa quién se puede suscribir ([realtime.md](../07-api/realtime.md#formato-de-los-mensajes)). Lleva el mensaje completo, porque es corto.
- **Los mensajes del sistema** también salen por ahí, además del `quote_status_changed` que ya sale.
- **Leído** sale como `quote_messages_read` con la hora, para que quien escribió vea "Visto" sin recargar.
- **Si se cae la conexión,** al volver la pantalla pide los mensajes por REST y junta los que faltaban ([interaction-patterns.md](./interaction-patterns.md#conexión-de-tiempo-real-perdida)).

## Accesibilidad

- La lista de mensajes es una región con `aria-live="polite"`: anuncia los nuevos de la otra persona, no los propios ni los viejos al cargar.
- Cada mensaje dice quién lo escribió y a qué hora en texto ("Tu asesor, 10:42 a. m."), no solo con el lado o el color.
- La caja de texto tiene su etiqueta; el contador se anuncia solo al llegar al máximo.
- El menú de Preguntar se maneja con el teclado y Escape lo cierra.

## Cómo se prueba

- **La API:**
  - Escribir y listar como cliente y como asesor; el orden y la paginación con `after`.
  - No se escribe: sin tomar, terminada, de otro cliente u otro asesor (404), texto vacío o de 2.001 caracteres, más de 20 en un minuto.
  - Marcar leído solo toca los de la otra persona.
  - Los mensajes del sistema en cada cambio de estado, en la misma transacción.
  - El worker: avisa a 1 minuto, una vez por conversación, no avisa lo leído, no avisa si cambió el asesor o terminó; dos workers a la vez no avisan dos veces.
  - Tiempo real: llega `quote_message_created` a la otra persona; un tercero no se puede suscribir.
- **Web:** el chat en cada estado, enviar, "Enviando…", fallo con Reintentar sin perder el texto, recibir en vivo sin duplicar, Visto, mensajes anteriores, las opciones rápidas abren los diálogos que ya existen, Preguntar envía, y lo que ve el asesor. En el navegador, en escritorio y celular, con dos sesiones a la vez.

## Orden de entrega

Cada una con su PR, docs antes que código:

1. **Contrato y modelo:** las rutas completas, `chat_closed`, `quote_messages_read`, la columna `notified_at`, el tipo de aviso y el evento `QuoteMessagesUnread`.
2. **La API:** escribir, listar, leer, los mensajes del sistema, el tiempo real y el aviso del worker. Hecha el 2026-12-17.
3. **La web:** el chat del cliente con las opciones rápidas y el del asesor. Hecha el 2026-12-17.

## Fuera de esta entrega

- "Escribiendo…": el tiempo real no recibe nada del cliente, y agregarlo abriría ese camino.
- Adjuntar fotos o archivos.
- Opciones rápidas o respuestas guardadas del asesor.
- Pedir la cancelación de un pedido desde el chat (HU-QUO-010).
- Cancelar por inactividad del cliente (HU-QUO-014), que cuenta desde el último mensaje del cliente.
- El chat en la app del asesor ([Q-019](../15-project-control/open-questions.md#q-019)).

## Para confirmar

| Qué | Propuesta | Pregunta |
|-----|-----------|----------|
| Preguntas listas del cliente | Las tres de C2 | Comercial: ¿cuáles hacen más los tenderos? |
| Límite de mensajes | 20 por minuto por persona | — |
| El administrador lee el chat | No | ¿Hace falta para revisar quejas? |
| Enlaces en los mensajes | Como texto, sin volverlos clicables | — |

Ninguna frena la construcción.
