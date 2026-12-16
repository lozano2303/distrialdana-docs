# Plazos de las cotizaciones — Plataforma Distrialdana

> Especificación de la cuarta parte de las cotizaciones: la plataforma recuerda y vence las cotizaciones que nadie atiende, en horario laboral, para que ninguna deje cajas apartadas para siempre. Se aprueba antes de programar.
>
> **Estado:** borrador (2026-12-16). Lo que sigue abierto va con "(por confirmar)".

---

## Para qué

Que el stock apartado vuelva a estar disponible cuando una cotización se queda quieta, sin que nadie tenga que acordarse de soltarla. Y que el asesor y el cliente se enteren antes de que venza, con tiempo para actuar.

**Historias, en la v0.2** ([user-stories.md](../04-requirements/user-stories.md)):
- HU-QUO-013 "Recordar y liberar las cotizaciones sin atender".
- HU-QUO-015 "Responder una cotización antes de que venza".

Con estas dos la web de cotizaciones puede salir a los clientes del piloto ([quote-confirm.md](./quote-confirm.md#orden-de-entrega)).

**Lo que sería un fracaso aunque funcione:**
- Que una cotización quede en revisión o cotizada para siempre, con las cajas apartadas.
- Que una cotización se cancele sola en la noche, un domingo o un festivo, cuando nadie pudo atenderla.
- Que el cliente pierda las cajas sin que nadie le haya avisado antes.
- Que un recordatorio llegue dos veces, o que llegue después de que la cotización ya venció.
- Que se cancele una cotización que el cliente acaba de confirmar, o que el asesor acaba de cotizar.

## Qué se decidió (2026-12-16)

- **Las 2 horas del asesor corren desde que se envía la solicitud hasta que tenga precios,** aunque alguien la tome. Tomarla solo cambia a quién le llegan los recordatorios: antes, a los asesores de la agencia; después, a quien la tomó. El modelo decía que tomarla detenía los plazos; se cambia porque así un asesor podía dejar cajas apartadas sin límite.
- **El segundo recordatorio (1 hora) también les llega a los administradores de la agencia,** con la regla de los demás avisos: quien no tiene agencia asignada lo recibe de todas. No se crea un rol de coordinador.
- **Cada plazo se guarda como una hora exacta en la cotización** y el worker revisa cada minuto cuáles ya pasaron.

| Enfoque | A favor | En contra |
|---------|---------|-----------|
| **Guardar la hora de cada plazo (escogido)** | Es lo que ya tiene el modelo; la búsqueda es barata con los índices previstos; la pantalla puede decir "antes de las 3:40 p. m." | Si cambia el horario, las cotizaciones abiertas conservan el plazo calculado |
| Recalcular cada minuto el tiempo hábil de cada abierta | Un cambio de horario se aplica al instante | Recorre todas las abiertas cada minuto; la pantalla no sabe la hora del plazo sin calcularla |
| Una alarma por cotización en memoria | Exacta al segundo | Se pierde al reiniciar y se duplica con dos workers |

---

## Los plazos

Todos se cuentan en **minutos de horario laboral** ([abajo](#el-horario-laboral)).

**Del asesor (HU-QUO-013),** desde que el cliente envía la solicitud y mientras está **en revisión**:

| Cuándo | Qué pasa | A quién le llega |
|--------|----------|------------------|
| 15 minutos | Primer recordatorio | Sin tomar: a los asesores de la agencia. Tomada: a quien la tomó |
| 1 hora | Segundo recordatorio | Lo mismo, y además a los administradores de la agencia |
| 2 horas | Se cancela (`review_expired`), las cajas se liberan | Al cliente; si estaba tomada, también a quien la tomó |

**Del cliente (HU-QUO-015),** desde que el asesor le pone precios y mientras está **cotizada**:

| Cuándo | Qué pasa | A quién le llega |
|--------|----------|------------------|
| 1 hora | Recordatorio | Al cliente |
| 2 horas | Se cancela (`customer_no_response`), las cajas se liberan | Al cliente y al asesor que la cotizó |

- **Ponerle precios** detiene los plazos del asesor y arranca los del cliente.
- **Confirmar, ajustar o cancelar** detiene los del cliente (HU-QUO-015 CA3). Ajustar llega con HU-QUO-005.
- **Soltar la solicitud** (devolverla a pendientes) no cambia nada: el reloj sigue.
- **Una vencida no cuenta** para el límite de 3 cancelaciones al día del cliente ni para el contador de abuso: no la canceló él (por confirmar).

### Un ejemplo

Con el horario propuesto, una solicitud enviada el lunes a las 11:20 a. m.:

| Plazo | Minutos hábiles | Hora |
|-------|-----------------|------|
| Primer recordatorio | 15 | 1:35 p. m. (10 minutos antes del almuerzo y 5 después) |
| Segundo recordatorio | 60 | 2:20 p. m. |
| Vence | 120 | 3:20 p. m. |

Y una enviada el viernes a las 6:00 p. m. empieza a contar el sábado a las 7:30 a. m.: recuerda a las 7:45 y a las 8:30, y vence a las 9:30.

## El horario laboral

**Propuesta para todas las agencias (por confirmar, [Q-010](../15-project-control/open-questions.md#q-010)):**

| Días | Turnos |
|------|--------|
| Lunes a viernes | 7:30 a. m. – 11:30 a. m. y 1:30 p. m. – 5:00 p. m. |
| Sábado | 7:30 a. m. – 11:30 a. m. |
| Domingo y festivos | Sin atención |

- **Son datos, no código:** van en `business_hours`. Una fila sin agencia aplica a todas; si una agencia tiene filas propias, mandan las suyas. Esta entrega carga solo las de todas.
- **Los festivos de Colombia los calcula el backend:**
  - Los de fecha fija: 1 de enero, 1 de mayo, 20 de julio, 7 de agosto, 8 de diciembre y 25 de diciembre.
  - Los que se corren al lunes (Ley 51 de 1983): 6 de enero, 19 de marzo, 29 de junio, 15 de agosto, 12 de octubre, 1 de noviembre y 11 de noviembre.
  - Los que dependen de la Pascua: Jueves y Viernes Santo, y corridos al lunes, la Ascensión, Corpus Christi y el Sagrado Corazón.
  - El cálculo se compara cada año con el calendario oficial.
- **Los cierres de la empresa** (un inventario, por ejemplo) se agregan como días sin atención en `non_working_day`, por base de datos mientras no haya pantalla.
- **Las horas son de Colombia** (`America/Bogota`, sin horario de verano).
- **Lo que llega fuera de horario** empieza a contar cuando abre el siguiente turno (HU-QUO-013 CA4). Lo que llega en el almuerzo, a la 1:30 p. m.
- **Si cambia el horario,** las cotizaciones abiertas conservan sus plazos; las nuevas usan el horario nuevo.

---

## Q1. Lo que ve el cliente

**En revisión,** donde hoy dice "Tus cajas están apartadas mientras te respondemos":

```
Tus cajas están apartadas mientras te respondemos.
Un asesor la revisa en horario laboral. Si no alcanzamos a
responderte antes del 16 dic, 3:20 p. m., se cancela y te avisamos.
```

**Cotizada,** junto al botón **Confirmar como pedido** ([quote-confirm.md](./quote-confirm.md#c1-confirmar)):

```
Confírmala antes del 16 dic, 5:00 p. m. Después se cancela
y tus cajas quedan libres.
[ Confirmar como pedido ]   [ Cancelar solicitud ]
```

**Vencida,** en el detalle y en Mis cotizaciones dice **Cancelada**, con el porqué:

| Motivo | Qué dice |
|--------|----------|
| `review_expired` | "Se canceló porque no alcanzamos a atenderla a tiempo. Tus cajas quedaron libres; puedes volver a pedirla." |
| `customer_no_response` | "Se canceló porque no la confirmaste a tiempo. Tus cajas quedaron libres." |
| `customer_request` | "La cancelaste el 16 dic, 10:05 a. m." (como hoy) |

- **Si vence con la página abierta,** cambia sola a Cancelada (en vivo, como hoy) y se anuncia sin mover el foco.
- **Si el cliente estaba en el paso de confirmar** cuando venció, al enviar ve "Esta cotización ya no se puede confirmar: quedó Cancelada", como hoy.

## Q2. Lo que ve el asesor

**En Pendientes y en Mías,** cada solicitud en revisión dice cuándo vence:

```
COT-2026-000124 · Tienda Ficticia · 3 cajas · 2 productos
Calle 1 # 2-3 · Neiva · enviada 11:20 a. m. · vence 3:20 p. m.
```

- **Faltando 30 minutos o menos** para la hora del plazo, el "vence" se resalta y dice "vence pronto" (texto, no solo color). Se mide con el reloj, no en minutos hábiles: la pantalla no conoce el horario.
- **En el detalle de una que está cotizando,** el plazo va arriba del formulario de precios: "Ponle precios antes de las 3:20 p. m. o se cancela".
- **Si vence mientras pone precios,** al enviar ve que la cotización se canceló, como hoy con `quote_closed`. Lo que escribió se pierde (por confirmar si vale la pena guardarlo).
- **Una cotizada de las suyas** dice cuándo vence para el cliente: "El cliente tiene hasta las 5:00 p. m.".

## Avisos

| A quién | Cuándo | Qué dice |
|---------|--------|----------|
| Asesores de la agencia, o quien la tomó | 15 minutos | "COT-2026-000124 de Tienda Ficticia lleva 15 minutos sin atender." |
| Lo mismo, más los administradores de la agencia | 1 hora | "COT-2026-000124 de Tienda Ficticia lleva 1 hora sin atender. Se cancela a las 3:20 p. m." |
| Cliente | Venció sin precios | "Tu solicitud COT-2026-000124 se canceló porque no alcanzamos a atenderla. Tus cajas quedaron libres." |
| Quien la tomó | Venció sin precios | "COT-2026-000124 de Tienda Ficticia se canceló: venció sin precios." |
| Cliente | 1 hora cotizada | "Tu cotización COT-2026-000124 vence a las 5:00 p. m. Confírmala para no perder las cajas." |
| Cliente | Venció cotizada | "Tu cotización COT-2026-000124 venció y tus cajas quedaron libres." |
| Asesor que la cotizó | Venció cotizada | "COT-2026-000124 de Tienda Ficticia venció sin respuesta del cliente." |

- **Todos van en la campana** con el enlace a la cotización (el cliente a `/cotizaciones/{quoteId}`, el personal a `/panel/cotizaciones/{quoteId}`).
- **Los tres del cliente van también por correo** (por confirmar), porque a la hora puede no estar en la plataforma.
- **Van por el Outbox** con los eventos `QuoteReviewOverdue`, `QuoteReviewExpired`, `QuoteOfferOverdue` y `QuoteOfferExpired` ([domain-events.md](../02-domain/domain-events.md)). Si se repiten, llegan una vez.
- **Un recordatorio no sale** si la cotización ya venció o cambió de estado cuando le toca.

## Datos

**En `quotes.quote`,** las columnas que ya tiene el modelo ([07-quotes.dbml](../06-data/models/07-quotes.dbml)):

| Columna | Se llena | Se usa |
|---------|----------|--------|
| `review_expires_at` | Al enviar: 120 minutos hábiles | Vencer sin precios |
| `next_reminder_at`, `reminders_sent` | Al enviar: el de 15 minutos; después del primero, el de 1 hora; después del segundo, null | Recordar al asesor |
| `offer_expires_at` | Al cotizar: 120 minutos hábiles | Vencer sin respuesta |
| `offer_reminder_at`, `offer_reminder_sent` | Al cotizar: 60 minutos hábiles | Recordar al cliente |

- **Cada fecha se pone en null** cuando la cotización sale del estado que la usa (al cotizar, las del asesor; al confirmar, cancelar o vencer, las que queden), y después de enviar su recordatorio. Así los índices parciales (`WHERE … IS NOT NULL`) solo guardan lo pendiente. Antes se filtraban por `taken_at is null`, que ya no sirve porque tomarla no detiene el reloj.
- **Las tablas `business_hours` y `non_working_day`** se crean como están en el modelo, con las filas del horario propuesto.
- **Las cotizaciones que ya existen** en revisión o cotizadas al desplegar quedan sin plazos en la migración, porque SQL no conoce el horario. El worker se los pone la primera vez que las ve, contando desde ese momento (por confirmar si mejor desde que se enviaron).
- **El modelo cambia su nota de plazos:** tomarla no detiene los del asesor.

## Cómo se vence sin equivocarse

1. **Calcular un plazo:** se suman N minutos hábiles a un momento, recorriendo los turnos del día y saltando los días sin atención. Es una función pura del horario, los festivos y los días de cierre, probada aparte.
2. **El worker,** cada minuto (`distrialdana.quotes.deadlines.every`, 1 minuto):
   1. **Primero pone plazos** a las abiertas que no tienen (las de antes del despliegue).
   2. **Después vence,** y al final recuerda: si el worker estuvo caído, al volver no manda recordatorios de cotizaciones que ya debían haber vencido.
   3. Toma de a una tanda las que ya pasaron su hora, con `for update skip locked`, para que dos workers no atiendan la misma.
   4. **Cada cotización en su propia transacción:** se vuelve a revisar el estado; si sigue en revisión (o cotizada), se cancela con su motivo, `cancelled_by` en null, se liberan las cajas en `catalog` como cuando cancela el cliente, sube la `version` y se anota en el historial.
   5. Para un recordatorio: se anota que salió y se pasa al siguiente, en la misma transacción que publica el evento.
3. **Contra la carrera con el cliente o el asesor:** cancelar por plazo usa el mismo bloqueo de la cotización que confirmar, poner precios y cancelar. Si el cliente confirma en el mismo instante, gana el primero y el otro ve en qué quedó.
4. **Tiempo real:** al vencer, `/topic/quotes/{quoteId}` dice que cambió, y si estaba sin tomar, la cola `/user/queue/quote-requests` de la agencia la quita de Pendientes (`quote_request_cancelled`), como cuando la cancela el cliente.

**Módulos:** los plazos viven en `quotes`. El cálculo del horario es un servicio de su dominio (`WorkingHours`), con el horario y los cierres detrás de un puerto. Los festivos de Colombia van en `platform`, porque mercadeo los necesitará para las visitas (decisión de diseño). El job es un adaptador de entrada del worker, como el de las reservas del carrito.

## API

En `07-quotes.yaml`:

| Dónde | Cambio |
|-------|--------|
| `QuoteSummary` (y con él `Quote`) | `reviewExpiresAt` mientras está en revisión y `offerExpiresAt` mientras está cotizada; null en los demás estados. Estaban solo en `Quote`; pasan al resumen para las listas del panel |
| `Quote` | `cancelReason` ya estaba; ahora con sus valores. La web lo usa para el porqué |

- **Sin rutas nuevas:** los plazos los aplica la plataforma. Editar el horario llega con su pantalla de administración (fuera de esta entrega).
- **Sin errores nuevos:** confirmar, poner precios o cancelar una vencida responde lo de hoy (`quote_not_priced`, `quote_closed`).

## Accesibilidad

- La hora del plazo va en texto, no solo en un color o un ícono.
- El resaltado de "vence pronto" dice también "vence pronto" para el lector de pantalla.
- Cuando una cotización abierta vence, el cambio se anuncia sin mover el foco (`aria-live="polite"`), como los demás cambios en vivo.

## Cómo se prueba

- **El horario:** unidades con ejemplos que cruzan el almuerzo, la noche, el sábado al mediodía, el domingo, un festivo fijo (8 de diciembre), uno que se corre al lunes y uno de Pascua (2027), un cierre de la empresa, y un envío fuera de horario. Los festivos de 2026 y 2027 contra el calendario oficial.
- **El worker,** con el reloj de pruebas que se adelanta:
  - Recordatorios a los 15 minutos y a la hora, a quien toca (sin tomar, tomada, administradores), una vez cada uno.
  - Vence a las 2 horas sin precios, tomada o no; las cajas vuelven al stock.
  - Vence a las 2 horas cotizada sin respuesta; recordatorio a la hora.
  - Poner precios, confirmar y cancelar detienen lo que toca.
  - Worker caído varias horas: vence sin mandar recordatorios viejos.
  - Dos workers a la vez: cada cotización se atiende una vez.
  - Vencer y confirmar a la vez: solo pasa uno.
- **Avisos:** los siete de la tabla, con su texto y su enlace; los del cliente también por correo.
- **Web:** el plazo en el detalle del cliente y en las listas del panel, el resaltado, el porqué de la cancelación y el cambio en vivo. En el navegador, en escritorio y celular.

## Orden de entrega

Cada una con su PR, docs antes que código:

1. **Contrato y modelo:** los campos del contrato, los índices, la nota del modelo, las dos tablas del horario y los tipos de aviso.
2. **La API:** el horario y los festivos, los plazos al enviar y al cotizar, el worker, los avisos y el tiempo real. Hecha el 2026-12-16.
3. **La web:** los plazos y el porqué de la cancelación para el cliente, y los plazos en el panel. Hecha el 2026-12-16.

Con la tercera, **la web de cotizaciones puede salir a los clientes del piloto.**

## Fuera de esta entrega

- La pantalla para editar el horario y los días de cierre.
- Un horario distinto por agencia: el modelo lo permite, pero no se carga ninguno.
- La cancelación por inactividad en el chat (HU-QUO-014) y el contador de abuso (HU-CUS-003).
- Ajustar la cotización (HU-QUO-005), que también detendrá los plazos del cliente.
- Medir cuánto tardan los asesores en tomar y cotizar.

## Para confirmar

| Qué | Propuesta | Pregunta |
|-----|-----------|----------|
| Días y horas de atención | Lunes a viernes 7:30–11:30 y 13:30–17:00; sábado 7:30–11:30 | [Q-010](../15-project-control/open-questions.md#q-010) |
| Los plazos | 15 min, 1 h y 2 h para el asesor; 1 h y 2 h para el cliente | [Q-011](../15-project-control/open-questions.md#q-011) |
| Avisos del cliente por correo | Los tres: recordatorio y los dos vencimientos | — |
| Las vencidas y el límite de cancelaciones | No cuentan | [Q-071](../15-project-control/open-questions.md#q-071) |
| Cotizaciones abiertas al desplegar | Sus plazos cuentan desde el despliegue | — |
| Los precios escritos cuando vence | Se pierden | — |

Ninguna frena la construcción: con estas propuestas los plazos se pueden probar completos.
