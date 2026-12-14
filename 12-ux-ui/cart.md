# Carrito con reserva de cajas — Plataforma Distrialdana

> Especificación del carrito: el cliente arma por cajas lo que va a cotizar, para una de sus sucursales, y esas cajas quedan apartadas para él. Se aprueba antes de programar.
>
> **Estado:** aprobado (2026-12-12). Lo que sigue abierto va con "(por confirmar)".

---

## Para qué

Que el cliente pida con la seguridad de que las cajas que agregó son suyas mientras arma el pedido, y que nadie aparte lo que no hay ni lo que está en otra bodega.

**Historia, en la v0.2** ([user-stories.md](../04-requirements/user-stories.md)): HU-QUO-001 "Agregar productos al carrito". De paso cierra HU-CAT-002 CA3, HU-CUS-005 CA4 y HU-CUS-007 CA1 y CA4, que esperaban el carrito.

**Lo que sería un fracaso aunque funcione:**
- Apartar cajas de una agencia que no atiende esa sucursal.
- Que dos clientes tengan la misma última caja.
- Que el cliente crea que tiene cajas apartadas cuando ya se liberaron.
- Que cambien las cantidades de su carrito sin decírselo.

## Qué se decidió (2026-12-12)

- **Cada agencia despacha solo lo que tiene en su bodega.** El stock, las reservas y las cajas disponibles van por agencia. Antes el modelo tenía un solo stock por presentación para toda la empresa.
- **Un solo carrito por cuenta, para una sucursal que se puede cambiar.** La sucursal se escoge antes de agregar, porque de ella sale la agencia. Antes se escogía al solicitar la cotización (HU-QUO-002 CA6).

| Enfoque | A favor | En contra |
|---------|---------|-----------|
| **Un carrito con sucursal que se cambia (escogido)** | Un solo reloj; equivocarse de sucursal se corrige fácil; cuida el stock | Para pedir en dos tiendas, va una después de la otra |
| Un carrito por sucursal | Arma varios pedidos a la vez | Varios relojes, fácil de confundir, y una cuenta aparta mucho más |
| Sucursal fija con el primer producto | El más simple | Para corregirla hay que vaciar el carrito |

---

## C1. Escoger la sucursal

- **Con una sola sucursal que puede pedir,** queda escogida y no se pregunta nada.
- **Con varias,** se pregunta la primera vez que toca "Agregar" o "Escoge tu sucursal", y se recuerda hasta que la cambie.
- Solo salen las sucursales que pueden pedir. Una deshabilitada no aparece ([my-business.md](./my-business.md#n4-deshabilitar-una-sucursal)).
- El catálogo y el carrito muestran siempre para cuál es: "Para: Calle 1 # 2-3 · Neiva", con "Cambiar".

**Al cambiarla con productos en el carrito:**
- **Si es de la misma agencia,** las cajas siguen apartadas y el reloj vuelve a 5:00.
- **Si es de otra agencia,** se sueltan las cajas y se apartan en la nueva, todo en un solo paso. Antes de hacerlo, avisa: "Esta sucursal la atiende otra agencia. Vamos a revisar cuántas cajas hay allá."
- Lo que no alcance se ajusta y se dice, como en [C4](#c4-cuando-no-alcanzan-las-cajas).

## C2. Agregar desde el catálogo

**En el detalle del producto:**

```
Para: Calle 1 # 2-3 · Neiva                     [Cambiar]

  Caja × 12        18 cajas disponibles
  Cajas  [ − ]  2  [ + ]      [ Agregar 2 cajas ]

  ✓ 2 cajas en tu carrito · Ver carrito
```

- **Las cajas que se ven son las de la agencia de su sucursal.** Sin sucursal escogida dice "Escoge tu sucursal para ver cuántas cajas hay".
- **Agregar de nuevo suma** a lo que ya tenía.
- Si se llevó todas: "Ya llevas todas las cajas disponibles", en tono neutro. "Agotado" en rojo es solo para lo que ya no había. El catálogo cuenta también las suyas y le responde agotado (`soldOut`), así que la web lo compara con lo que lleva en el carrito.

**En la tarjeta del catálogo:**
- Con **una sola presentación,** lleva "+ caja", que agrega una.
- Con **varias,** lleva "Escoger presentación", que abre el detalle. Así no se agrega la que no era.
- El botón va al lado del enlace de la tarjeta, no dentro, para que funcione con el teclado.

**Quién puede agregar, y qué ve si no puede:**

| Quién | Qué ve al tocar "Agregar" |
|-------|----------------------------|
| Sin sesión | Va a ingresar |
| Cliente sin negocio registrado | "Registra tu negocio para poder pedir", con el enlace a Mi negocio |
| Con el registro en revisión | "Estamos revisando tu negocio", con el botón de verificación rápida que ya existe |
| Con el registro rechazado o retirado | "Revisa los datos de tu negocio", con el enlace a Mi negocio |
| Sin sucursales habilitadas | "No tienes sucursales habilitadas. Escríbele a tu asesor" |
| Con las reservas suspendidas | "Tu cuenta no puede apartar cajas por ahora. Escríbele a tu asesor" |
| Personal interno | No ve el botón ni el carrito |

## C3. El carrito

En `/carrito`. El encabezado lleva el ícono con el total de cajas.

```
Carrito
Para: Calle 1 # 2-3 · Neiva                     [Cambiar]
┌──────────────────────────────────────────────────────┐
│ ⏱ Tus cajas están reservadas por 4:32                │
└──────────────────────────────────────────────────────┘
Galletas de avena · Caja × 12     [ − ] 2 [ + ]   Quitar
Jabón de barra · Caja × 50        [ − ] 1 [ + ]   Quitar
────────────────────────────────────────────────────────
3 cajas · 2 productos

Cada cambio vuelve a reservar 5 minutos.
Vaciar carrito
```

- **Sin precios:** los pone el asesor en la cotización.
- **Cualquier cambio** (agregar, sumar, restar, quitar o cambiar la sucursal) devuelve el reloj a 5:00 para todo el carrito. Solo mirarlo no lo renueva.
- **En el último minuto** el aviso pasa al color de advertencia: "La reserva vence en 0:45. Cualquier cambio la renueva".
- **Al vencer,** los productos siguen en el carrito, pero sin cajas apartadas: "Pasaron 5 minutos sin cambios y liberamos las cajas. Tus productos siguen aquí", con el botón **"Volver a reservar"**. También lo ve si cerró la página y vuelve después.
- **No llega un aviso a la campana al vencer.** Quien abandona varios carritos se llenaría de avisos que no le sirven.
- **"Vaciar carrito"** pide confirmar.
- **Al volver a reservar** lo confirma: "Volvimos a apartar tus cajas". Si hubo ajustes, los dice en su lugar.
- **Vacío:** "Tu carrito está vacío. Explora el catálogo".
- **"Solicitar cotización" no está en esta entrega.** Llega con HU-QUO-002 ([quote-request.md](./quote-request.md)), y la web no sale a los clientes sin ella.

## C4. Cuando no alcanzan las cajas

- **Al agregar o sumar más de lo que hay,** no se aparta nada de más y lo que ya tenía queda igual: "Solo hay 3 cajas disponibles". Si ya llevaba algunas, aclara que las cuenta: "Solo hay 8 cajas disponibles, contando las 2 que ya llevas".
- **Al volver a reservar o cambiar de agencia,** se aparta lo que haya y se dice producto por producto:
  - Si alcanza en parte: "De Galletas de avena hay 1 caja disponible. Ajustamos tu carrito a 1".
  - Si no hay: el producto sigue en la lista con "Sin cajas disponibles", sin sumar al total, hasta que lo quite o vuelva a haber.
- **Si un producto salió del catálogo** mientras estaba en el carrito, dice "Ya no está disponible". Lo que tenía apartado se libera con el siguiente cambio o al vencer.
- **Tope por presentación:** propongo **50 cajas** por presentación en un carrito (por confirmar, [Q-015](../15-project-control/open-questions.md#q-015)). Es un número que se configura, sin tocar el código. Desde HU-QUO-002 cuenta también las cotizaciones abiertas ([quote-request.md](./quote-request.md#reglas)). Un porcentaje de lo disponible cambiaría a cada rato y sería difícil de explicar. El mensaje dice "Puedes pedir hasta 50 cajas de este producto. Si necesitas más, escríbele a tu asesor".

---

## Reglas

- **Disponible para un cliente** = cajas en la bodega de su agencia, menos las reservas vigentes de esa agencia. Nunca baja de cero.
- **Una reserva vencida no cuenta,** aunque el proceso que las borra no haya pasado ([ADR-012](../05-architecture/decisions/ADR-012-stock-reservations.md)).
- **Si la reserva ya venció y el cliente hace un cambio,** se vuelve a apartar todo el carrito con las reglas de C4, no solo lo que tocó. Si justo lo que tocó no alcanza, no cambia nada y se le dice cuántas hay.
- **En cada cambio se revisa si la sucursal puede pedir.** Si la deshabilitan, le suspenden la cuenta o las reservas, o se retira el registro, lo que tenía apartado vence solo en máximo 5 minutos y no puede renovarlo. No hace falta un proceso aparte.
- **Si el ERP le cambia la agencia a la sucursal,** el siguiente cambio del carrito se trata como un cambio de agencia.
- **Si la importación baja el stock por debajo de lo apartado,** las reservas se respetan y la presentación queda agotada para los demás. El cliente puede rebajar las suyas, pero no pedir más.
- **Quitar o vaciar se puede siempre,** aunque la sucursal ya no pueda pedir. En ese caso, lo demás no se renueva.
- **Las cajas disponibles solo las ve quien las puede usar:** un cliente, las de las agencias de sus sucursales; el personal interno, las de cualquiera. Sin sesión, o sin sucursal, solo se ve "Agotado", cuando no hay en ninguna agencia.
- **Límites contra el abuso:** 60 cambios del carrito por minuto por cuenta y 100 productos distintos (por confirmar los dos). Al pasarse de los cambios, `429`.
- **El plazo de 5 minutos** sigue esperando la aprobación de la gerencia ([Q-011](../15-project-control/open-questions.md#q-011)). También es configurable.

## Datos

**En `catalog` (`05-catalog.dbml`):**

| Tabla | Cambio |
|-------|--------|
| `presentation_stock` | Agrega `agency_id`. La llave pasa a ser `(presentation_id, agency_id)`: una fila por presentación y agencia |
| `stock_reservation` | Agrega `agency_id` y apunta a esa fila. El resto queda igual |

**En `quotes` (`07-quotes.dbml`), que estrena su esquema solo con estas dos tablas:**

| Tabla | Cambio |
|-------|--------|
| `cart` | Uno por cuenta: el único pasa de `customer_id` a `app_user_id`. `customer_id` queda como la sucursal escogida, y puede ser null. Agrega `version` |
| `cart_item` | Igual: presentación y cajas que quiere el cliente, aunque la reserva haya vencido |

- **No hay stock real cargado,** así que no hay nada que repartir entre agencias: los datos ficticios se vuelven a crear con su agencia.
- **De dónde sale el stock:** del reporte de inventario del ERP, que viene por agencia ([erp-reports.md](../06-data/erp-reports.md)). Esa importación es otra parte de HU-ERP-001 y hace falta **antes del piloto**; el carrito se construye y se prueba con datos ficticios.

## Cómo se aparta sin equivocarse

1. Se bloquea el carrito de la cuenta: dos pestañas del mismo cliente van una después de la otra.
2. Se mira, sin bloquear, si quedan cajas de lo que se va a revisar. Lo agotado se responde de una vez y no hace fila: si muchos piden la última caja, la API se quedaría sin conexiones a la base.
3. Se bloquean las filas de stock que se van a tocar, siempre en el mismo orden (agencia y presentación), para que dos clientes no se queden esperándose.
4. Con todo bloqueado se mira la hora, se revisa otra vez lo disponible, se aparta y se renueva el vencimiento de todo el carrito.

- Todo va en una sola transacción corta: o queda completo o no queda nada.
- Si la reserva está vigente, solo se bloquea el stock de lo que cambió. Si venció, le quedan 10 segundos o menos, o cambia la agencia, el de todo el carrito.
- Nadie espera más de 5 segundos por cada bloqueo: si se pasan, responde `409 conflict` y el carrito queda igual.
- El worker borra las reservas vencidas cada minuto.

**Módulos:** `quotes` nace hexagonal y `catalog` sube a hexagonal en la parte de reservas ([ADR-018](../05-architecture/decisions/ADR-018-module-internal-structure.md)). `quotes` le pide a `catalog` que aparte las cajas y a `customers` si la sucursal puede pedir, siempre por su interfaz pública. `catalog` también le pregunta a `customers` si una agencia es de las sucursales del cliente; `customers` no depende de ninguno de los dos, así que no hay vueltas.

## API

En `07-quotes.yaml`:

| Ruta | Para |
|------|------|
| `GET /carts/me` | Mi carrito. Si nunca ha agregado nada, sale vacío |
| `PUT /carts/me/branch` | Escoger o cambiar la sucursal |
| `PUT /carts/me/items/{presentationId}` | Dejar una presentación en esas cajas |
| `DELETE /carts/me/items/{presentationId}` | Quitarla |
| `DELETE /carts/me/items` | Vaciar el carrito |
| `POST /carts/me/reserve` | Volver a reservar lo que venció |

- **Todas responden el carrito completo:** la sucursal, los productos con su nombre, imagen, cajas y estado (`reserved`, `not_reserved`, `sold_out` o `unavailable`), el máximo que puede poner, lo que se ajustó, la hora de vencimiento y la **hora del servidor**. Con esa hora se calcula el contador, para que no falle en un celular con el reloj corrido.
- **Los cambios piden `If-Match`,** como en el resto de la plataforma. `PUT` deja la cantidad total, así que repetir una petición no suma dos veces; con `If-Match`, una pestaña vieja no pisa lo que se hizo en otra. La web recarga el carrito y vuelve a sumar sola.
- **Errores:**

| Código | Cuándo |
|--------|--------|
| `409 branch_required` | No ha escogido sucursal |
| `409 registration_not_approved` | Su negocio no está aprobado |
| `409 branch_cannot_reserve` | La sucursal está deshabilitada o inactiva, o tiene las reservas suspendidas. Dice cuál |
| `409 stock_not_available` | Pide más de lo disponible. Trae cuántas hay |
| `409 conflict` | Otro cambio tuvo ocupado el stock demasiado tiempo. Se vuelve a intentar |
| `422 box_limit_exceeded` | Pasa del tope. Trae el tope |
| `422 cart_full` | Pasa de 100 productos distintos |
| `404` | La presentación no existe o no está en el catálogo, o la sucursal no es de la cuenta |

En `05-catalog.yaml`:
- Las listas y el detalle reciben `agencyId`, opcional y solo con sesión. Un cliente que pida una agencia que no es de sus sucursales recibe `403`.
- Con `agencyId`, "agotado" y las cajas son de esa agencia. Sin él, "agotado" es que no hay en ninguna, y las cajas no salen, salvo para el personal, que ve la suma.
- La app de campo no cambia: no muestra stock.

## En vivo

| Qué | Cómo |
|-----|------|
| Cambian las cajas de una presentación | `stock_changed` en un destino por agencia: `/topic/catalog/agencies/{agencyId}/presentations/{presentationId}/stock`. Solo se suscribe quien puede ver las cajas de esa agencia |
| El carrito cambió en otra pestaña o equipo | `cart_changed` en `/user/queue/cart`, con la versión nueva. La web lo vuelve a pedir solo si la suya es más vieja |
| La reserva venció | Lo sabe la web con la hora del servidor, sin esperar un aviso, y vuelve a pedir el carrito. Para los demás, las cajas liberadas llegan con `stock_changed` |
| Falta un minuto | Lo calcula la web con la hora del servidor. Se quita `cart_reservation_expiring`, que el worker no podría enviar a tiempo porque pasa cada minuto |

Si la conexión en vivo se cae, todo sigue funcionando: la respuesta de cada cambio trae la verdad, y al vencer la web vuelve a pedir el carrito. Al reconectarse, pide otra vez el carrito y el producto que está viendo. Con la conexión abierta, agregar al carrito no vuelve a pedir el producto: las cajas nuevas llegan en el aviso.

**Qué se ve cambiar:**
- **En el detalle del producto,** las cajas de todas sus presentaciones: baja el número, pasa a "Agotado" o vuelve a haber. El número llega en el aviso, así que la web no pide nada.
- **En el carrito,** solo los productos sin cajas apartadas: si vuelve a haber, sale "Volvió a haber cajas de un producto que no tenías apartado" con "Volver a reservar". Lo apartado no se escucha, porque nadie se lo puede quitar.
- **Las tarjetas del catálogo no cambian solas:** se actualizan al volver a abrir la lista. Escuchar cada tarjeta serían decenas de suscripciones por persona para un dato que casi nunca cambia de "hay" a "agotado" mientras se mira.
- **Un cambio de cajas no se anuncia** al lector de pantalla ni muestra un aviso: con varios clientes comprando, interrumpiría a cada rato.

**Cuándo se avisa:**
- **Solo si cambian las cajas apartadas de una presentación.** Renovar el carrito sin cambiar cantidades no avisa a nadie, aunque lleve 100 productos.
- **Un solo aviso interno por agencia en cada cambio,** con la lista de presentaciones. Cambiar de agencia avisa a las dos.
- **Lo vencido se avisa cuando el worker lo borra,** o antes, si su dueño cambia el carrito o vuelve a reservar: los demás pueden tardar hasta un minuto en verlo. Si alguien las pide antes, la API se las da, porque una reserva vencida no cuenta.
- **Si nadie está mirando esa presentación,** el proceso de tiempo real no consulta la base.

**Cuánto tarda:** menos de 3 segundos entre el cambio y verlo en otro equipo (`RNF-TRE-03`, por confirmar).

---

## Accesibilidad

- El contador no se lee cada segundo: se anuncia al quedar 1 minuto y al vencer.
- Agregar, ajustar y quitar se anuncian con `role="status"`. Al quitar un producto, el foco pasa al siguiente, o al título si no queda ninguno. Al volver a reservar también pasa al título, porque el botón desaparece.
- Los botones de sumar y restar dicen de qué producto son. El estado va en texto, no solo en color.
- En el celular, el ícono del carrito tiene que caber a 375 px junto a los avisos, la cuenta y el menú.

## Pruebas que se escriben primero

- **La última caja:** muchos clientes piden a la vez y se apartan exactamente las que hay (`RNF-CON-01`).
- **Agencias:**
  - Reservar en una no cambia lo disponible en otra.
  - Cambiar a otra agencia suelta las de antes y aparta en la nueva. Si algo falla, queda como estaba.
  - Dos clientes que se cambian de agencia en sentido contrario no se bloquean entre ellos.
- **Vencimiento:**
  - Una reserva vencida no cuenta aunque el worker no haya pasado.
  - Cualquier cambio renueva todo el carrito; consultarlo no.
  - Al volver a reservar se ajusta lo que no alcanza y la respuesta lo dice.
- **Cantidades:** cero, negativo, con decimales, más del tope y más de lo disponible se rechazan, y lo que ya tenía queda igual.
- **Permisos:**
  - Sin sesión, sin negocio aprobado, con la sucursal deshabilitada o con las reservas suspendidas no se puede, y dice por qué.
  - Nadie usa la sucursal de otra cuenta ni ve las cajas de una agencia que no es la suya.
- **Cantidades en la web:** si no es un número entero mayor que cero, dice "Escribe un número entero de cajas, mayor que cero". En el detalle, lo escrito se queda para corregirlo; en el carrito, vuelve la cantidad que tenía.
- **Dos pestañas:** con la versión vieja responde `412` y no se pierde ni se suma de más.
- **Web:** el contador con el reloj del celular corrido, el último minuto, el vencimiento, los ajustes y el foco.
- **En vivo:**
  - Agregar, quitar, cambiar de agencia y vencer avisan las cajas nuevas a quien mira esa agencia, y no a las demás. Renovar sin cambiar cajas no avisa. Si el cambio se deshace, no sale nada.
  - Un cliente no se puede suscribir a una agencia que no lo atiende, ni una conexión pasar de su tope.
  - Con dos pestañas, el cambio de una se ve en la otra, y la que lo hizo no vuelve a pedir el carrito.
- **Carga:** `K6-06` (la última caja), `K6-07` solo con el stock, y el catálogo con sesión y agencia frente a la [tercera medición](../11-quality/performance-testing.md#tercera-medición-catálogo-rediseñado): el p95 no empeora más de un 20 %.

## Orden de entrega

Cada una con su PR, docs antes que código:

1. **La API:** el stock por agencia, el catálogo con `agencyId` y el carrito completo con sus reservas. Hecha el 2026-12-14.
2. **La web:** escoger la sucursal, agregar desde el catálogo y la página del carrito. Hecha el 2026-12-14.
3. **En vivo y carga,** en dos PR: primero las cajas que cambian mientras se miran y el carrito en dos pestañas; después las pruebas de carga. Hecha el 2026-12-14; queda por resolver el arranque en frío, con el despliegue ([resultados](../11-quality/performance-testing.md#cuarta-medición-el-carrito)).

Con esta aprobación quedaron al día las historias (HU-QUO-001 y HU-QUO-002 CA6), las reglas del dominio, los eventos, los modelos `05-catalog` y `07-quotes`, los contratos `05-catalog` y `07-quotes`, `realtime.md`, `ADR-012`, los diagramas y las pantallas que decían otra cosa.

## Fuera de esta entrega

- Solicitar la cotización y todo lo que sigue (HU-QUO-002 en adelante).
- Importar el inventario del ERP (HU-ERP-001).
- Contar las órdenes falsas y suspender las reservas solas (HU-CUS-003). Aquí solo se respeta una suspensión que ya exista.
- Trasladar mercancía entre agencias.
- El carrito en la app de campo.

## Para confirmar

| Qué | Propuesta | Pregunta |
|-----|-----------|----------|
| Tope de cajas por presentación | 50, configurable | [Q-015](../15-project-control/open-questions.md#q-015) |
| Plazo de la reserva | 5 minutos, configurable | [Q-011](../15-project-control/open-questions.md#q-011) |
| Cuánto puede tardar en verse un cambio de cajas | Menos de 3 segundos | `RNF-TRE-03` |
| Suscripciones por conexión | 120, configurable | — |
| Cada cuánto se sube el inventario y cómo se descuenta lo vendido que el ERP aún no conoce | Se define con la importación, antes del piloto | [Q-031](../15-project-control/open-questions.md#q-031) |

Ninguna frena la construcción: casi todas son números que se configuran, y la última no cambia el carrito.
