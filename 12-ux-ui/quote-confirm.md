# Confirmar la cotización como pedido — Plataforma Distrialdana

> Especificación de la tercera parte de las cotizaciones: el cliente confirma la cotización con la forma de pago y la entrega, y se vuelve pedido. Se aprueba antes de programar.
>
> **Estado:** borrador (2026-12-16). Lo que sigue abierto va con "(por confirmar)".

---

## Para qué

Que el cliente cierre la compra en la misma cotización, sin llamar al asesor, y que el asesor reciba un pedido completo: qué, cuánto, cómo paga y dónde se entrega.

**Historia, en la v0.2** ([user-stories.md](../04-requirements/user-stories.md)): HU-QUO-004 "Confirmar una cotización". Cierra también HU-QUO-006 CA2: un pedido ya no se cancela como cotización.

**Lo que sería un fracaso aunque funcione:**
- Que un pedido salga por un total distinto del que el cliente vio en la cotización.
- Que una misma cotización se vuelva dos pedidos, o que un pago se aplique dos veces.
- Que el cliente pague en línea y el pedido siga diciendo que no ha pagado, o al revés.
- Que el asesor se entere del pedido por el cliente y no por la plataforma.

## Qué se decidió (2026-12-16)

- **Dos formas de pago: contra entrega y transferencia** ([Q-013](../15-project-control/open-questions.md#q-013)). La transferencia se paga en línea, por PSE, a través de la pasarela. En pruebas es CapySoft Payment Sandbox ([ADR-007](../05-architecture/decisions/ADR-007-payment-sandbox.md)), con la imagen pública `ghcr.io/lozano2303/capysoft-payment-sandbox:1.2`. La pasarela real llega con otro ADR (por confirmar).
- **La pasarela va detrás de un puerto** (`PaymentGateway`): cambiar a la real es escribir otro adaptador, sin tocar el pedido.
- **El pedido nace al confirmar,** con cualquiera de las dos formas de pago. Con transferencia queda "pendiente de pago" hasta que la pasarela avise.

| Enfoque | A favor | En contra |
|---------|---------|-----------|
| **Contra entrega y transferencia por la pasarela (escogido)** | El flujo de pago en línea queda probado de punta a punta con una pasarela que ya existe | Más trabajo: el cobro, el aviso firmado y los estados del pago |
| Solo contra entrega | Lo más simple | No prueba el cobro en línea, que es lo que más riesgo tiene |
| Transferencia por fuera, solo anotada | Simple, sin pasarela | El asesor tendría que verificar cada transferencia a mano |

---

## C1. Confirmar

En la cotización **cotizada** ([quote-pricing.md](./quote-pricing.md#p4-lo-que-ve-el-cliente)), donde hoy dice "Pronto podrás confirmarla aquí", aparece **Confirmar como pedido**. Abre un paso en la misma página:

```
Confirmar COT-2026-000124                     Total $ 152.320

¿Cómo pagas?
( ) Contra entrega: pagas cuando recibes
( ) Transferencia: pagas ahora por PSE

¿Dónde lo recibes?
( ) Calle 1 # 2-3 · Neiva  (tu sucursal)
( ) En otra dirección
    Dirección [                         ]
    Municipio [ Neiva              ▾ ]
    Nota para la entrega (opcional) [   ]

[ Confirmar pedido ]                  Volver a la cotización
```

- **Las dos preguntas son obligatorias.** Si falta una, el botón dice cuál y el foco va ahí.
- **La dirección registrada** es la de la sucursal de la cotización, la misma del carrito.
- **Otra dirección:** dirección y municipio obligatorios; la nota, opcional. El municipio se escoge entre los que atiende la agencia de la cotización (por confirmar). El asesor la confirma antes de despachar (C4).
- **El total no cambia:** es el de la cotización, con su IVA.
- **Al confirmar** la cotización pasa a **Pedido** y ya no se cancela ni se ajusta como cotización.
- **Si la cotización ya no está cotizada** (la canceló el cliente en otra pestaña), se dice en qué quedó.

## C2. El recibo

```
Pedido PED-2026-000045 confirmado

Total          $ 152.320
Pago           Contra entrega
Entrega        Calle 1 # 2-3 · Neiva
Te atiende     Laura

Laura alista tu pedido y te avisa cuando salga.
Ver la cotización
```

- **Va en `/pedidos/{orderId}`.** Es la primera página del pedido; seguir el pedido completo llega con HU-QUO-009.
- **El foco va al título** al llegar.
- **En Mis cotizaciones** la cotización dice **Pedido** con el número del pedido y enlaza al recibo.

## C3. Pagar por transferencia

Con transferencia, al confirmar:

1. Se crea el pedido, **pendiente de pago**.
2. La plataforma crea el pago en la pasarela y abre su página de pago (PSE).
3. Mientras el cliente paga, el recibo dice "Esperando el pago…" y se actualiza solo.

| Resultado | Qué ve el cliente | Qué pasa con el pedido |
|-----------|-------------------|------------------------|
| Aprobado | "Pago aprobado" en el recibo | Queda **pagado** |
| Rechazado por el banco | "Tu banco rechazó el pago" y **Pagar otra vez** | Sigue pendiente de pago |
| Falló la pasarela | "No se pudo procesar el pago" y **Pagar otra vez** | Sigue pendiente de pago |
| Lo canceló o cerró la ventana | "No terminaste el pago" y **Pagar otra vez** | Sigue pendiente de pago |

- **El pago es por el total del pedido,** en pesos colombianos.
- **Cada intento es un pago nuevo** en la pasarela; solo uno queda aprobado. Mientras un intento sigue pendiente no se abre otro; si el cliente cerró la ventana, **Pagar otra vez** cancela el anterior en la pasarela y abre uno nuevo.
- **Quién decide si se pagó es la pasarela,** con su aviso firmado. Lo que diga la ventana del navegador solo sirve para refrescar el recibo.
- **Un pedido sin pagar** no se despacha: el asesor lo ve como "pendiente de pago". Qué pasa si nunca se paga (cancelarlo, pasarlo a contra entrega) llega con la cancelación de pedidos, HU-QUO-010 y HU-QUO-011 (por confirmar).

## C4. Lo que ve el asesor

En su cotización del panel ([quote-pricing.md](./quote-pricing.md#p1-pendientes)), que pasa a **Pedido**:

```
COT-2026-000124 · Tienda Ficticia                        Pedido
Pedido PED-2026-000045 · confirmado el 16 dic 2026, 9:10 a. m.

Pago      Transferencia · pagado el 16 dic 2026, 9:12 a. m.
Entrega   Otra dirección: Carrera 9 # 10-11 · Neiva
          Nota: dejar con el vigilante
          [ Confirmar dirección ]

(renglones, subtotal, IVA y total, como en la cotización)
```

- **Se entera por el aviso** (abajo) y en **Mías**, donde la cotización dice "Pedido".
- **Otra dirección:** la confirma con **Confirmar dirección** después de hablar con el cliente. Mientras no la confirme, el pedido lo dice.
- **El pedido se pasa al ERP como hoy:** el asesor lo digita con lo que ve en esta pantalla (por confirmar, [Q-073](../15-project-control/open-questions.md#q-073)). La plataforma no le manda nada al ERP.

---

## Reglas

- **Solo el cliente de la cuenta** confirma, y solo una cotización **cotizada**. Un pedido por cotización: si se confirma dos veces, gana la primera y la otra ve el pedido.
- **El pedido copia los montos** de la cotización (subtotal, IVA, total). No se recalculan.
- **Al confirmar se descuentan las cajas:** las reservas en revisión de la cotización pasan a vendidas en el stock de la agencia, en la misma transacción. La siguiente importación del inventario del ERP manda sobre ese número.
- **Una cuenta suspendida** no confirma.
- **El número del pedido** es `PED-AAAA-NNNNNN`, consecutivo por año, como el de la cotización.
- **El pago en línea solo existe con transferencia.** Contra entrega no crea pagos en la pasarela.
- **El aviso de la pasarela** solo se acepta con la firma válida (`X-Signature`, HMAC-SHA256 del cuerpo crudo, comparada en tiempo constante). Si llega repetido (mismo `eventId`), se responde 2xx sin aplicar nada. Si llega uno más viejo que el último aplicado del mismo pago (`sequence` menor), se guarda y no cambia el estado.
- **El monto del aviso tiene que ser el del pedido.** Si no coincide, el pago no se marca como aprobado y se registra el error (por confirmar qué hacer).
- **Los datos de la tarjeta o del banco nunca pasan por la plataforma:** los maneja la pasarela.

## Avisos

| A quién | Cuándo | Qué dice |
|---------|--------|----------|
| Asesor que la cotizó | El cliente confirmó | "Tienda Ficticia confirmó el pedido PED-2026-000045 por $ 152.320, contra entrega", con el enlace. Con transferencia: "…, pago pendiente" |
| Asesor que la cotizó | Se aprobó el pago | "Tienda Ficticia pagó el pedido PED-2026-000045" |
| Cliente | Se aprobó el pago | "Recibimos tu pago del pedido PED-2026-000045" |
| Cliente | El asesor confirmó la otra dirección | "Laura confirmó la dirección de entrega de tu pedido PED-2026-000045" |

- **Un pago rechazado o fallido no avisa:** el cliente lo ve en el recibo en ese momento, y el asesor lo ve en el pedido.
- **Todos van por el Outbox** ([ADR-002](../05-architecture/decisions/ADR-002-module-events-observer-outbox.md)) con los eventos `OrderPlaced`, `OrderPaid` y `OrderDeliveryConfirmed`; si se repiten, llegan una vez.

## Datos

**En `quotes` (`07-quotes.dbml`)** se crean las tablas que ya estaban en el modelo para esta historia:

| Tabla | Cambio |
|-------|--------|
| `customer_order` | Como está en el modelo. El estado inicial es `confirmed` |
| `order_status`, `order_status_history` | Como están. Al crear el pedido se anota `confirmed` |
| `payment_method` | Dos filas activas: `cash_on_delivery` (Contra entrega) y `bank_transfer` (Transferencia, `is_online`) |
| `order_payment` | Como está, más `gateway_method`, el método en la pasarela (`PSE`), y `last_sequence`, el último aviso aplicado. Un solo pago aprobado por pedido |
| `payment_webhook_event` | **Nueva.** El `eventId` de cada aviso recibido, la pasarela, el `paymentId`, la `sequence`, qué se hizo con él (`outcome`) y cuándo llegó. Sirve para descartar repetidos |
| `payment_status_enum` | Suma `failed` y `cancelled`: un error técnico y un pago abandonado se atienden distinto que un rechazo del banco |

- **El pedido está pagado** cuando tiene un `order_payment` aprobado. No se guarda aparte.
- **Los estados del ciclo del pedido** (alistando, despachado, entregado) siguen siendo una propuesta ([Q-016](../15-project-control/open-questions.md#q-016)); esta entrega solo crea `confirmed`.

## Cómo se confirma y se cobra sin equivocarse

1. **Confirmar:**
   1. Se bloquea la cotización y se revisa que siga **cotizada**, que sea de la cuenta y que la cuenta no esté suspendida.
   2. Se crea el pedido con los montos copiados, se descuentan las cajas reservadas, la cotización pasa a **Pedido** y se anota en los dos historiales, en una sola transacción.
   3. El aviso al asesor sale después de guardar.
   4. La restricción única de `quote_id` en `customer_order` es la última defensa contra dos pedidos.
2. **Iniciar el pago** (solo transferencia, el pedido sin pago aprobado):
   1. Se crea el pago en la pasarela con `externalReference` igual al identificador del pedido y el total en COP.
   2. Se guarda el `order_payment` pendiente con el `paymentId` de la pasarela.
   3. Se devuelve la dirección de la página de pago.
   4. Si la pasarela no responde, no se guarda nada y el cliente puede intentarlo otra vez.
3. **Recibir el aviso:**
   1. Se lee el cuerpo crudo y se verifica la firma. Sin firma válida: 401, sin leer nada más.
   2. En una transacción: si el `eventId` ya está, se termina; si no, se guarda, se busca el pago por `paymentId`, se aplica el estado si la `sequence` es mayor que la última, y se publica `OrderPaid` si quedó aprobado.
   3. Se responde 204. La pasarela reintenta lo que no reciba 2xx.

**Módulos:** todo vive en `quotes`, en su paquete hexagonal. La pasarela es un adaptador de salida (`RestClient`) y el aviso, uno de entrada. Las cajas se descuentan en `catalog` por su interfaz, como hoy las reservas.

## API

En `07-quotes.yaml`, que ya tiene estas rutas:

| Ruta | Para | Cambia en el contrato |
|------|------|-----------------------|
| `POST /quotes/{quoteId}/confirm` | Confirmar | `paymentMethod` es `cash_on_delivery` o `bank_transfer`. `deliveryMunicipalityId` es obligatorio con `other_address`. Responde el pedido |
| `GET /payment-methods` | Las formas de pago | Las dos activas |
| `GET /orders/{orderId}` | El recibo | Para el cliente del pedido y el asesor que lo cotizó. Trae el número de la cotización, la sucursal, el asesor, el estado del pago y los renglones |
| `POST /orders/{orderId}/payments` | Pagar o pagar otra vez | `paymentId` pasa a texto, que es lo que da la pasarela. 409 si ya está pagado o si hay un intento pendiente |
| `POST /payments/webhooks/{gateway}` | El aviso de la pasarela | Con `X-Signature`. El cuerpo es el de la pasarela |
| `POST /orders/{orderId}/delivery-address/confirm` | Confirmar la otra dirección | Solo el asesor que la cotizó |

- **`GET /quotes` y `GET /quotes/{quoteId}`** traen el número y el identificador del pedido cuando la cotización ya es pedido.
- **Errores nuevos:**

| Código | Cuándo |
|--------|--------|
| `409 quote_not_priced` | Quiso confirmar una que no está cotizada. Trae el estado |
| `409 order_already_paid` | Quiso pagar un pedido ya pagado |
| `409 payment_in_progress` | Ya hay un intento pendiente que no se puede cancelar |
| `409 not_an_online_payment` | Quiso pagar en línea un pedido contra entrega |
| `422 invalid_delivery` | Otra dirección sin dirección o sin municipio, o un municipio que la agencia no atiende |
| `422 invalid_payment_method` | Una forma de pago que no existe o no está activa |
| `502 payment_gateway_unavailable` | La pasarela no respondió al crear el pago |
| `401` | Aviso sin firma válida |

## En vivo

- **`/topic/quotes/{quoteId}`:** se confirmó, cambió el pago o se confirmó la dirección. Lo escuchan el cliente de la cuenta y el asesor que la cotizó, como hoy. El recibo vuelve a pedir el pedido.
- **Sin destino nuevo:** el pedido nace de la cotización y comparte su autorización.

## Accesibilidad

- Las dos preguntas son grupos con su leyenda ("¿Cómo pagas?", "¿Dónde lo recibes?").
- Si falta algo, el foco va al grupo o al campo y el error dice qué falta.
- Al llegar al recibo, el foco va al título. El estado del pago se anuncia al cambiar sin interrumpir (`aria-live="polite"`).
- La página de pago se abre en una ventana aparte y se dice antes: "Se abre la página de pago de tu banco".

## Cómo se prueba

- **Confirmar:** contra entrega y transferencia, con la dirección registrada y con otra. Sin forma de pago, sin entrega o sin municipio, no. Una en revisión o cancelada, no. Una de otra cuenta, no.
- **A la vez:** dos confirmaciones de la misma cotización dan un pedido; confirmar y cancelar a la vez, solo pasa una.
- **Stock:** las cajas de la cotización se descuentan una vez.
- **Pago:** aprobado, rechazado, fallido y cancelado, con la pasarela de verdad (la imagen) en las pruebas de integración. Aviso repetido, aviso viejo (`sequence` menor), firma inválida, monto distinto y `paymentId` desconocido.
- **Pagar otra vez:** después de un rechazo abre un intento nuevo; con un pago aprobado, no.
- **Avisos:** al asesor al confirmar y al pagar; al cliente al pagar y al confirmar la dirección; una vez cada uno.
- **Web:** el paso de confirmar con sus errores y el foco, el recibo y su estado en vivo, y la ventana de pago. En el navegador, con la pasarela en Docker, en escritorio y celular.

## Orden de entrega

Cada una con su PR, docs antes que código:

1. **Contrato y modelo:** las rutas, los errores y las tablas de arriba, y las variables de la pasarela en `10-devops/environments.md`.
2. **La API de confirmar:** el pedido, el stock, los avisos y confirmar la dirección. Contra entrega queda completo. Hecha el 2026-12-16.
3. **La API del pago:** el puerto de la pasarela, el adaptador de CapySoft, el aviso firmado y la pasarela en el Compose de `infra/` (perfil `payments`). Hecha el 2026-12-16.
4. **La web:** confirmar, el recibo, pagar y lo que ve el asesor. Hecha el 2026-12-16.

**La web sigue sin salir a los clientes** hasta HU-QUO-013 y HU-QUO-015: sin plazos, una cotización sin atender deja las cajas apartadas.

## Fuera de esta entrega

- La lista de pedidos y su ciclo: alistando, despachado, entregado (HU-QUO-009, [Q-016](../15-project-control/open-questions.md#q-016)).
- Cancelar un pedido y devolver el dinero (HU-QUO-010 y HU-QUO-011).
- Mandar el pedido al ERP ([Q-073](../15-project-control/open-questions.md#q-073)).
- Pagar con tarjeta o QR, aunque la pasarela los tiene.
- Crédito con cupo y plazo, que el ERP trae por cliente ("Forma Pago", "Cupo", "Vencimiento", [erp-reports.md](../06-data/erp-reports.md)).
- La pasarela real.
- Confirmar desde la app de campo.

## Para confirmar

| Qué | Propuesta | Pregunta |
|-----|-----------|----------|
| Formas de pago | Contra entrega y transferencia por PSE | [Q-013](../15-project-control/open-questions.md#q-013) |
| Quién pasa el pedido al ERP | El asesor lo digita, como hoy | [Q-073](../15-project-control/open-questions.md#q-073) |
| Un pedido por transferencia que nunca se paga | Lo resuelve el asesor; la regla llega con la cancelación de pedidos | [Q-073](../15-project-control/open-questions.md#q-073) |
| Municipios de otra dirección | Los que atiende la agencia de la cotización | — |
| Ciclo del pedido | Solo `confirmed` en esta entrega | [Q-016](../15-project-control/open-questions.md#q-016) |

Ninguna frena la construcción: con estas propuestas el flujo se puede probar completo.
