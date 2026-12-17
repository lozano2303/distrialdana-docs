# Entidades y reglas — Plataforma Distrialdana

> Las entidades de cada contexto, sus objetos de valor y las reglas que **siempre** se cumplen.
> Aquí no hay tipos de base de datos: eso va en `06-data`.
>
> **Estado:** borrador. Cubre los once contextos del [mapa del dominio](./domain-map.md).
> Las reglas salen del prototipo de la fase 1; lo que falta confirmar va marcado **(por confirmar)**.

---

## Catálogo (`catalog`)

### Agregados

| Agregado | Raíz | Contiene |
|----------|------|----------|
| Aliado | Aliado | Sus marcas |
| Producto | Producto | Sus presentaciones |
| Clasificación | Línea | Sus categorías y segmentos |

### Entidad: Aliado

**Identidad:** código del aliado (por confirmar si sale del ERP).

| Dato | Descripción |
|------|-------------|
| Nombre | Nombre del aliado |
| Línea | Línea en la que aparece en el catálogo |
| Marcas | Marcas que distribuye la empresa de ese aliado |

### Entidad: Producto

**Identidad:** identificador propio de la plataforma.

| Dato | Descripción |
|------|-------------|
| Nombre comercial | Nombre legible que ve el cliente |
| Marca | Marca a la que pertenece |
| Segmento | Lugar en la clasificación (línea → categoría → segmento) |
| Presentaciones | Variantes por empaque o tamaño |
| Activo | Si se muestra en el catálogo |

### Entidad: Presentación

**Identidad:** referencia del ERP.

| Dato | Descripción |
|------|-------------|
| Referencia | Código del ERP |
| Nombre del ERP | Nombre abreviado tal como viene del ERP |
| Empaque | Descripción del empaque. Ejemplo: bolsa de 100 unidades |
| Unidades por caja | Cuántas unidades trae una caja |
| Stock | Cajas en la bodega de cada agencia |

### Objetos de valor

| Objeto | Qué representa |
|--------|----------------|
| Referencia | Código de una presentación en el ERP |
| Cantidad en cajas | Número entero de cajas |

### Reglas

- Cada presentación tiene una referencia única.
- Cada producto pertenece a una sola marca y a un solo segmento.
- Cada marca pertenece a un solo aliado.
- **El stock es por agencia:** cada una despacha solo lo que tiene en su bodega. Lo disponible para un cliente son las cajas de la agencia que atiende la sucursal escogida, menos las reservas vigentes de esa agencia.
- El stock nunca es negativo. Si lo disponible llega a cero, la presentación se muestra como **agotada**. Sin sucursal escogida, agotada es que no hay en ninguna agencia.
- Si el stock del ERP baja por debajo de lo reservado, las reservas se respetan y lo disponible queda en cero.
- El stock sale del ERP (por confirmar cada cuánto se actualiza). En la plataforma no se edita a mano: hay un solo stock que manda (ADR-012). Una presentación nueva queda agotada hasta que el ERP traiga su stock.
- Mientras no exista la importación del ERP (HU-ERP-001), el administrador crea las presentaciones a mano en el panel. Después, la importación las actualiza por la referencia.
- El catálogo lo administra el administrador: aliados, marcas, categorías, segmentos, productos, presentaciones e imágenes. Las tres líneas son fijas. Nada se borra: se desactiva, y cada cambio queda en la auditoría con el antes y el después.
- El producto es la raíz de sus presentaciones: cambiar una presentación cambia la versión del producto, así que dos personas no pueden pisarse los cambios del mismo producto.
- Un producto inactivo no aparece en ningún catálogo ni en el buscador. Tampoco aparece si está inactiva su marca, su aliado, su segmento, su categoría o su línea, ni si no le queda ninguna presentación activa.
- Si un producto no tiene nombre comercial, se muestra el nombre abreviado de su primera presentación (por confirmar, [Q-033](../15-project-control/open-questions.md#q-033)).
- El catálogo es público: verlo no exige iniciar sesión. Sin sesión se ve solo si una presentación está **agotada**; cuántas cajas hay disponibles las ve el cliente con su sucursal escogida, solo las de las agencias de sus sucursales, y el personal interno, las de cualquiera.
- El catálogo para asesores **nunca** muestra precios y solo lo ven asesores comerciales y mercaderistas.
- El catálogo para asesores se puede descargar para verlo sin internet. Cada actualización baja solo lo que cambió desde la descarga anterior.
- Si una presentación no tiene nombre comercial, qué se muestra (por confirmar).

---

## Cotizaciones (`quotes`)

### Agregados

| Agregado | Raíz | Contiene |
|----------|------|----------|
| Carrito | Carrito | Sus ítems |
| Cotización | Cotización | Sus líneas, su conversación y su historial de estados |
| Pedido | Pedido | Referencia a la cotización de la que nace, forma de pago y entrega |

### Entidad: Carrito

**Identidad:** la cuenta dueña del carrito.

| Dato | Descripción |
|------|-------------|
| Sucursal | Para cuál de las sucursales de la cuenta es. De ella sale la agencia. Se puede cambiar |
| Ítems | Presentación y cantidad en cajas |

### Entidad: Cotización

**Identidad:** número de cotización.

| Dato | Descripción |
|------|-------------|
| Número | Consecutivo propio |
| Cliente | Negocio que la solicita |
| Asesor | El asesor que la tomó: el primero de la agencia del cliente que presiona "Tomar" |
| Líneas | Presentación, cantidad en cajas y precio por caja |
| Valores | Subtotal, IVA y total |
| Estado | Ver ciclo de vida |
| Conversación | Mensajes entre el cliente y el asesor |
| Fecha de solicitud | Cuándo se envió |

### Entidad: Pedido

**Identidad:** número de pedido.

| Dato | Descripción |
|------|-------------|
| Número | Consecutivo propio, distinto del de la cotización |
| Cotización | La cotización confirmada de la que nace |
| Forma de pago | Cómo paga el cliente |
| Entrega | Dirección registrada del negocio u otra dirección, que el asesor confirma |
| Estado | Ver ciclo de vida del pedido |
| Motivo | Por qué se canceló o se rechazó en la entrega, si aplica |

### Objetos de valor

| Objeto | Qué representa |
|--------|----------------|
| Cantidad en cajas | Número entero de cajas, mayor que cero |
| Reserva de stock | Cajas apartadas para un cliente. En el carrito vence tras 5 minutos sin cambios; en revisión sigue apartada hasta que la cotización termine |
| Precio por caja | Valor en pesos colombianos (COP) |
| Estado de la cotización | Uno de los estados del ciclo de vida |
| Lugar de entrega | Dirección registrada u otra dirección |

### Ciclo de vida de la cotización

```
                 ┌──────────────┐  el asesor pone   ┌──────────┐  el cliente  ┌──────────┐
 solicitud ────► │ En revisión  │ ────precios─────► │ Cotizada │ ──confirma─► │  Pedido  │
                 └──────┬───────┘                   └────┬─────┘              └──────────┘
                        │                                │
                        │            cancela             │
                        ├──────────────────────────────► Cancelada
                        │                                │
                        │      ajusta cantidades         │
                        └──────────────────────────────► Devuelta al carrito
```

| Estado | Significado |
|--------|-------------|
| En revisión | El cliente la envió y espera al asesor |
| Cotizada | El asesor le puso precios y espera la decisión del cliente |
| Pedido | El cliente la confirmó con forma de pago y entrega |
| Cancelada | La canceló el cliente, el asesor (inactividad del cliente o posible orden falsa) o la plataforma (2 horas sin que nadie la tome, o 2 horas cotizada sin respuesta del cliente) |
| Devuelta al carrito | El cliente pidió ajustar cantidades; los productos volvieron a su carrito |

### Reglas

- **No existe pedido sin cotización confirmada.**
- Una solicitud solo se envía si el carrito tiene al menos un ítem y **todos** tienen sus cajas completas ([quote-request.md](../12-ux-ui/quote-request.md)). Si la reserva venció, se vuelve a apartar todo y se envía; si algo no alcanza, no se envía. Al enviarla, el carrito queda vacío.
- En el carrito, una misma presentación aparece una sola vez: si se agrega de nuevo, se suman las cajas.
- La cantidad siempre es un número entero de cajas, mayor que cero.
- Al llegar una solicitud se avisa a **todos los asesores de la agencia del cliente** (por confirmar si a todos los de la empresa). El primero que la **toma** queda como su asesor y a los demás les desaparece de pendientes. Si dos la toman a la vez, solo uno gana.
- Solo el asesor que la tomó pone los precios.
- El asesor pone el **precio por caja en cada cotización**; la plataforma no guarda una lista de precios. Si más adelante se carga una lista desde el ERP para sugerir precios (por confirmar).
- La cotización muestra **subtotal, IVA y total**. El porcentaje de IVA y si cambia por producto (por confirmar).
- El cliente solo puede confirmar una cotización en estado **Cotizada**.
- Para confirmar se exige forma de pago y lugar de entrega.
- Cancelada, Devuelta al carrito y Pedido son estados finales: la cotización no vuelve a cambiar de estado.
- Ajustar devuelve los productos al carrito, solo si está vacío, con las cajas todavía apartadas; para seguir, el cliente envía una solicitud nueva ([quote-adjust.md](../12-ux-ui/quote-adjust.md)).
- **El carrito es para una sucursal,** que se escoge antes de agregar ([cart.md](../12-ux-ui/cart.md)). Si se cambia a una de otra agencia, se liberan las cajas y se reservan en la nueva, y al cliente se le dice qué se ajustó.
- Agregar al carrito, solicitar, confirmar y conversar exigen haber iniciado sesión.
- No se pueden pedir más cajas de las disponibles en la agencia de la sucursal: la plataforma lo **bloquea**.
- Al agregar al carrito, las cajas quedan **reservadas** para ese cliente por **5 minutos**. Cada cambio en el carrito (agregar un producto, sumar o quitar cajas) reinicia los 5 minutos para **todo** el carrito. Así no hay límite para armar el pedido: la reserva solo vence por inactividad.
- Si pasan 5 minutos sin cambios, la reserva vence, las cajas se liberan y el carrito se lo dice al cliente. Los productos siguen ahí, y puede volver a reservar lo que haya.
- Cancelar o quitar del carrito libera las cajas reservadas. Ajustar no las libera: pasan de la cotización al carrito.
- Al solicitar la cotización, la reserva pasa a **en revisión** y deja de vencer por inactividad. Las cajas siguen apartadas mientras la cotización está en revisión o cotizada, hasta que termina: el pedido descuenta el stock; cancelarla las libera, y devolverla al carrito las pasa al carrito con 5 minutos nuevos.
- **Plazos del asesor**, contados solo en horario laboral:
  - En cuanto llega la solicitud, se avisa a los asesores de la agencia.
  - A los **15 minutos** sin precios, se les recuerda. Si alguien ya la tomó, el recordatorio le llega solo a él.
  - A **1 hora**, segundo recordatorio, también a los administradores de la agencia.
  - A las **2 horas** sin precios, aunque alguien la haya tomado, la cotización se cancela sola, las cajas se liberan y se avisa al cliente.
- **Plazos del cliente** en una cotización **cotizada** (ya tiene precios y espera que el cliente la confirme), también en horario laboral:
  - A **1 hora** sin respuesta, se le recuerda al cliente.
  - A las **2 horas**, la cotización se cancela sola, las cajas se liberan y se avisa al cliente y al asesor.
- Si el cliente lleva **15 minutos** sin responder en el chat, contados desde el primer mensaje del asesor que no ha contestado, el asesor que la tomó puede cancelar la cotización con uno de dos motivos: **inactividad del cliente** o **posible orden falsa**. No es automático. Las cajas se liberan y se avisa al cliente.
- **Horario laboral** de referencia: de 7:30 a. m. a 11:30 a. m. y de 1:30 p. m. a 5:00 p. m. (por confirmar el horario y los días de los asesores). Una cotización enviada fuera del horario empieza a contar cuando abre el siguiente turno.
- **Contra el acaparamiento de stock:**
  - Solo reserva un cliente con la cuenta **vinculada** a un cliente de la empresa. Ver el catálogo sigue siendo libre.
  - Hay un tope de cajas por presentación, contando el carrito y las cotizaciones abiertas juntos: un máximo fijo y configurable (se propone 50, por confirmar, [Q-015](../15-project-control/open-questions.md#q-015)).
  - Cada cuenta tiene un solo carrito, aunque tenga varias sucursales, y máximo **2 cotizaciones abiertas** (en revisión o cotizadas) a la vez.
  - Si el cliente cancela **3 cotizaciones en un día**, no puede enviar otra hasta el día siguiente (por confirmar el número, [Q-071](../15-project-control/open-questions.md#q-071)). Puede seguir usando el carrito.
  - Las cancelaciones por posible orden falsa suman al contador de abuso del cliente (ver Clientes).
- El cliente cancela libremente una cotización mientras está en revisión o cotizada. No tiene sanción ni suma al contador de abuso, y puede decir el motivo si quiere.
- Vigencia de una cotización y pedido mínimo (por confirmar).

### Ciclo de vida del pedido

> **Propuesta de diseño (por confirmar con la gerencia).** El estado del pedido lo maneja la plataforma. El ERP es la fuente de verdad solo de lo que ya tiene (stock, ventas, facturas); qué tiene exactamente (por confirmar).

```
 Confirmado ──► En alistamiento ──► Despachado ──► Entregado
     │                                   │
     │ el asesor aprueba                 │ el cliente no lo recibe
     │ la cancelación                    ▼
     ▼                          Rechazado en la entrega
 Cancelado
```

| Estado | Significado |
|--------|-------------|
| Confirmado | El cliente confirmó la cotización; el pedido todavía no se ha empezado a preparar |
| En alistamiento | La bodega está separando la mercancía |
| Despachado | La mercancía salió a ruta |
| Entregado | El cliente recibió la mercancía |
| Cancelado | Se canceló antes de empezar el alistamiento |
| Rechazado en la entrega | El cliente no recibió la mercancía al llegar |

### Reglas del pedido

- El cliente solo puede **pedir** la cancelación mientras el pedido está **confirmado**, y lo hace desde el chat. El asesor la aprueba o la rechaza.
- Desde **en alistamiento**, el pedido ya no se puede cancelar.
- Al cancelarse, las cajas vuelven al stock.
- Si el cliente no recibe un pedido contra entrega, el pedido queda **rechazado en la entrega** con un motivo obligatorio. Las cajas vuelven al stock cuando la mercancía regresa a la bodega.
- Cada cliente acumula un contador de rechazos en la entrega. Qué pasa al superar un límite, por ejemplo exigir pago anticipado o confirmación telefónica antes de despachar, lo decide la gerencia (por confirmar).
- Si el pedido se pagó en línea, cancelarlo implica devolver el dinero (por confirmar cuando se decida si se cobra en línea).
- Entregado, Cancelado y Rechazado en la entrega son estados finales.

---

## Clientes (`customers`)

### Entidad: Cliente

**Identidad:** código del cliente en el ERP.

| Dato | Descripción |
|------|-------------|
| Código | Código del ERP |
| Nombre del negocio | Cómo se conoce el negocio |
| Identificación tributaria | Documento del negocio |
| Agencia | Agencia que lo atiende (de Ubicaciones) |
| Ciudad y zona | Dónde está |
| Canal | Tipo de negocio (por confirmar qué canales existen) |
| Estado | Activo o inactivo |
| Ubicación | Coordenadas del negocio |
| Teléfono y correo de contacto | Los que da el cliente en su registro |
| Rechazos en la entrega | Cuántos pedidos no recibió |
| Contador de abuso | Cuántas cotizaciones le cancelaron por posible orden falsa |
| Reservas suspendidas | Si se le quitó la posibilidad de reservar stock |

### Entidad: Registro del negocio

**Identidad:** identificador propio. Es la solicitud con la que una cuenta de cliente queda unida a su negocio ([Q-017](../15-project-control/open-questions.md#q-017)).

| Dato | Descripción |
|------|-------------|
| Documento | Tipo y número: NIT, cédula u otro |
| Razón social y nombre del negocio | Los que escribe el cliente |
| Teléfono y correo de contacto | Del negocio |
| Sucursales | Una o varias, cada una con dirección, barrio, municipio y ubicación del celular (opcional). Al aprobar, cada sucursal queda unida a un cliente del ERP |
| Estado | Pendiente, cliente nuevo (en cartera), aprobado, rechazado o retirado |
| Verificación rápida | Si el cliente la pidió y cuándo: la solicitud pasa de primera |

### Reglas

- **El cliente se registra desde cero.** Escribe todos los datos de su negocio y nunca ve lo que hay en el ERP: escribir un NIT o una cédula no devuelve ningún dato, ni siquiera si ese documento ya existe o ya tiene cuenta. Así nadie que conozca la cédula de otro puede ver su información.
- **El cruce con el ERP lo hace el personal, por dentro.** La plataforma le sugiere al revisor los clientes del ERP con el mismo documento y le resalta lo que cambió. Revisar es **un solo botón "Aprobar"** con la coincidencia ya escogida:
  - **Si el cliente ya existe en el ERP**, lo aprueba un asesor comercial o un administrador: cada sucursal queda unida a su código del ERP y los datos que cambiaron pasan a la lista de cambios para el ERP.
  - **Si el cliente es nuevo**, el revisor lo pasa a **cartera**, que lo revisa con su propio filtro (por confirmar los criterios), lo crea en el ERP, anota el código que le dio y aprueba.
  - Si los datos no corresponden a un negocio real, se **rechaza** con un motivo.
- **La plataforma es una fuente más.** Los datos del registro aprobado mandan sobre los del ERP en dirección, barrio, teléfono, correo y ubicación, y la importación del maestro de clientes no los pisa. Si el ERP sigue trayendo otra dirección u otra ubicación, la importación vuelve a dejar el cambio en la lista para el ERP. El código, el nombre, el estado y la agencia siguen siendo los del ERP.
- **Actualizar el negocio aprobado** (HU-CUS-005, [my-business.md](../12-ux-ui/my-business.md)):
  - El teléfono y el correo cambian al instante y van a la lista para el ERP.
  - La razón social, el nombre, los datos de una sucursal y las sucursales nuevas pasan por revisión. Mientras tanto mandan los datos anteriores y el negocio sigue comprando.
  - Al aprobar, el revisor decide si el cambio va también al ERP. Si dice que no, la importación no lo vuelve a pedir. Un cambio de municipio va siempre, porque la agencia es la del ERP.
  - El documento no se edita: se retira el registro y el cliente lo envía de nuevo.
  - Hay un solo cambio abierto para la información principal y uno por sucursal.
- **El cliente no quita sucursales.** Si una tienda cierra, el administrador la **deshabilita** con un motivo (HU-CUS-007): no se puede pedir desde ella y la cuenta sigue igual. No se borra, y se puede volver a habilitar. La importación del ERP no cambia ese estado.
- **Suspender la cuenta no es suspender las reservas:** con la cuenta suspendida el cliente no puede ingresar (HU-CUS-006); con las reservas suspendidas ingresa, pero no agrega al carrito (HU-CUS-003).
- **Lista de cambios para el ERP:** cada cliente nuevo y cada dato que cambió queda en una lista que cartera descarga en Excel, carga en el ERP y marca como cargada.
- **Mientras no esté aprobado**, el cliente puede ver el catálogo pero no agregar al carrito. Si intenta agregar, puede pedir una **verificación rápida**: su solicitud pasa de primera y les llega un aviso al instante a los revisores de su agencia. Cuánto puede tardar la revisión (por confirmar, [Q-054](../15-project-control/open-questions.md#q-054)).
- **Avisos al personal** ([Q-054](../15-project-control/open-questions.md#q-054)), dentro de la plataforma: un registro nuevo y una verificación rápida les llegan a los asesores comerciales y administradores de la agencia de cada sucursal, y a los que no tienen agencia; un cliente nuevo para crear en el ERP les llega a todos los de cartera, que es una sola para la empresa.
- Un cliente inactivo no puede solicitar cotizaciones (por confirmar) y no debería estar en una ruta de mercadeo.
- Cada cliente pertenece a una sola agencia. La de una sucursal nueva sale de su municipio, con la cobertura de Ubicaciones.
- **Cartera por persona** ([Q-069](../15-project-control/open-questions.md#q-069)): cada asesor comercial y cada mercaderista tiene los clientes a su cargo, que casi siempre son de su agencia; un cliente con sucursales en varias agencias lo atiende la misma persona en todas. La cartera sale del ERP (el **Asesor Principal** del maestro y el **Mercaderista** de la base de mercadeo) y sirve para mostrar "Mis clientes"; no limita lo que el personal puede consultar. Cómo se une con cada cuenta está por confirmar ([Q-070](../15-project-control/open-questions.md#q-070)).
- **Una sola cuenta por NIT**, aunque el negocio tenga varias sucursales: la cuenta queda con todas, y en el carrito se escoge la sucursal, que trae su agencia. Si llega un segundo registro con un NIT que ya tiene cuenta, el revisor lo ve y lo rechaza; el cliente no recibe esa información.
- Cada cancelación de una cotización por **posible orden falsa** suma al contador de abuso del cliente. Al llegar al límite (por confirmar el número), se le **suspenden las reservas**: puede ver el catálogo, pero no agregar al carrito hasta que un administrador lo revise y levante la suspensión.

---

## Mercadeo (`merchandising`)

### Agregados

| Agregado | Raíz | Contiene |
|----------|------|----------|
| Ruta base | Ruta del mercaderista | Visitas de la semana 1 y de la semana 2, por día |
| Semana planeada | Semana de un mercaderista | Visitas de esa semana, ausencias, coberturas y su planilla |

### Entidades

| Entidad | Qué es | Datos principales |
|---------|--------|-------------------|
| Mercaderista | Persona que hace las visitas | Nombre, si tiene ruta quincenal |
| Ruta base | Plan de visitas que se repite cada ciclo | Semana 1 y semana 2; en cada día, la lista ordenada de visitas |
| Visita | Paso por un cliente | Cliente, día, orden y duración |
| Semana planeada | Una semana real del calendario para un mercaderista | Fecha del lunes, visitas, ajustes puntuales |
| Ausencia | Día en que un mercaderista no trabaja | Fecha y quién lo cubre |
| Planilla | Hoja impresa de la semana | Estado de aprobación y de recepción |

### Objetos de valor

| Objeto | Qué representa |
|--------|----------------|
| Semana del ciclo | Semana 1 o semana 2 |
| Duración | Minutos que dura una visita |
| Jornada | Hora de inicio, hora de fin y meta de horas de visita por día |
| Resultado de la visita | Firmada, no compra o sin firma |

### Reglas

- La semana 1 y la semana 2 se alternan, contando desde un lunes de referencia.
- Lo que es quincenal va en la semana 2.
- Las visitas se planean de lunes a sábado dentro de la jornada, con una meta de horas de visita por día. Los valores de la jornada son configurables.
- Los festivos de Colombia se calculan por ley. Qué pasa con las visitas de un festivo se define con una regla configurable: correrlas a otro día, dejarlas igual o cancelarlas.
- Al **aprobar** la planilla de una semana, esa semana queda **congelada**: los cambios posteriores a la ruta base no la modifican.
- Las ausencias y coberturas se aplican sobre la semana, sin cambiar la ruta base.
- Al recibir la planilla firmada, cada visita queda con su resultado: firmada, no compra o sin firma.
- Una ruta no debería incluir clientes inactivos; si los tiene, se avisa.
- Los recordatorios avisan las planillas por aprobar (esta semana y la próxima), las planillas por recibir y los datos del ERP con más de 7 días.
- El prototipo también tiene estadísticas, viáticos, avisos a asesores e informe (por confirmar si entran a la fase 2).

---

## Compras (`purchasing`)

Las órdenes de compra son **gastos de la empresa**: servicios, insumos o arreglos que la distribuidora necesita para operar. La mercancía que se revende no pasa por aquí: se compra por fuera de la plataforma y su stock llega del ERP. Por eso Compras no toca el catálogo ni el stock (por confirmar, [Q-046](../15-project-control/open-questions.md#q-046)).

Hoy ya hay una [versión local](../01-context/local-purchase-orders.md) en uso. Sus diferencias con estas reglas (firma dibujada, número, rol de Soporte) se deciden en Q-047 a Q-049, y sus datos se migran en la v0.3.

### Agregados

| Agregado | Raíz | Contiene |
|----------|------|----------|
| Orden de compra | Orden | Sus ítems, su aprobación electrónica, sus aprobaciones mensuales, sus anotaciones y su historial |
| Proveedor | Proveedor | Sus datos de contacto y sus categorías |

### Entidades

| Entidad | Qué es | Datos principales |
|---------|--------|-------------------|
| Orden de compra | Gasto de la empresa con un proveedor: productos o servicios para su propia operación, no mercancía para revender (por confirmar, [Q-046](../15-project-control/open-questions.md#q-046)) | Código, proveedor, categoría, ítems, valor, periodicidad, quién la elabora |
| Proveedor | Empresa a la que se le compra | Nombre, identificación tributaria, contacto, forma de pago, categorías |
| Aprobación electrónica | Firma de una o varias órdenes a la vez, sin imagen | Quién firmó, cuándo, desde qué IP, huella del contenido de cada orden y código de verificación |
| Aprobación mensual | Visto bueno de un mes para una orden recurrente | Mes, quién lo aprobó y cuándo |
| Recepción | Constancia de que lo pedido llegó bien | Fecha, porcentaje de saldo pendiente, quién la registró |

### Ciclo de vida de la orden

```
 nueva ──► Pendiente de firma ──firma──► Aprobada ──► Recibida a satisfacción ──► Pagada ──► Archivada

 Anulada: desde cualquier estado antes de Pagada
```

### Objetos de valor

| Objeto | Qué representa |
|--------|----------------|
| Código de la orden | Una o dos iniciales de quien la elabora, año en dos dígitos y un consecutivo de cuatro dígitos, único por año para todas las órdenes. Ejemplo ficticio: AB-26-0012, luego A-26-0013 |
| Periodicidad | Única, mensual, cada 2 meses, trimestral, semestral o meses a elegir |
| Estado de la orden | Uno de los estados del ciclo de vida |

### Reglas

- Toda orden nueva queda **pendiente de firma**.
- Solo el aprobador firma. Puede firmar varias órdenes a la vez, y todas pasan a **aprobada**.
- La firma es una **aprobación electrónica** ([ADR-015](../05-architecture/decisions/ADR-015-electronic-approval.md)): firmar exige la contraseña otra vez, y no se guarda ninguna imagen de firma. Cada orden firmada lleva un código de verificación en su PDF.
- Una orden firmada no se edita: si hace falta un cambio, se anula y se crea otra.
- Al firmar un lote sale **en el momento** un correo a **tesorería** con los PDF de las órdenes aprobadas. La dirección es configurable y no va en este repositorio.
- Tesorería (`treasury`) ve las órdenes aprobadas, las verifica con su código y descarga sus PDF; no crea, no firma y no anula.
- El consecutivo del código es único por año para todas las órdenes, sin importar las iniciales. Tiene cuatro dígitos con ceros a la izquierda; si un año pasa de 9.999 órdenes, sigue con cinco.
- Solo una orden aprobada puede marcarse como recibida a satisfacción, y solo una recibida puede marcarse como pagada.
- El aprobador puede anular una orden que no esté pagada. Quien la elaboró solo puede anularla mientras está pendiente de firma.
- Una orden anulada no cuenta en los totales y no se puede editar.
- Las órdenes recurrentes necesitan aprobación en cada mes que les corresponde según su periodicidad.
- Toda acción sobre una orden queda en su historial.
- Una orden nueva se puede crear tomando otra como modelo.
- Si el proveedor es el mismo aliado del Catálogo (por confirmar).

---

## Atención al cliente (`customer_service`)

### Entidades

| Entidad | Qué es | Datos principales |
|---------|--------|-------------------|
| PQRSF | Petición, queja, reclamo, sugerencia o felicitación | Tipo, descripción, datos de quien la envía, su relación con la empresa, soporte adjunto |
| Mensaje de contacto | Consulta general | Nombre, correo, teléfono, ciudad y mensaje |
| Postulación | Solicitud de empleo | Área de interés, datos de la persona y hoja de vida |

### Reglas

- La PQRSF y la postulación exigen **cuenta con correo verificado**. La autorización de tratamiento de datos queda dada al crear la cuenta.
- Quien envía una PQRSF indica si acepta recibir comunicaciones.
- La postulación exige la hoja de vida en PDF.
- El soporte de una PQRSF puede ser PDF, JPG o PNG; no se aceptan ZIP.
- El mensaje de contacto no exige cuenta, porque no lleva archivos. Se protege con un límite de envíos por IP y una verificación contra bots.
- Cada usuario tiene un límite de envíos de PQRSF y de postulaciones por periodo (por confirmar los números; por ejemplo, 3 postulaciones al mes).
- Toda PQRSF, postulación y mensaje queda registrado en la base de datos y se puede listar desde el panel de recursos humanos o de administración.
- El archivo de una hoja de vida o de un soporte se borra a los 90 días; el registro se conserva.
- Recursos humanos es un rol propio (`human_resources`): ve y gestiona las PQRSF, las postulaciones y los mensajes de contacto. No ve compras, cotizaciones ni clientes.
- Estados de una PQRSF y plazos de respuesta (por confirmar).

---

## Seguridad (`security`)

Ya tiene modelo de datos en borrador (19 tablas). Las reglas están en [security-rules.md](../00-governance/security-rules.md).

### Entidades principales

| Entidad | Qué es |
|---------|--------|
| Usuario | Persona que entra a la plataforma; interno o cliente |
| Rol y Permiso | Qué puede hacer cada usuario; un usuario puede tener varios roles |
| Sesión | Entrada activa de un usuario, que se puede revocar |
| Documento legal | Versión de la política de datos o de los términos |
| Aceptación de política | Evidencia de que un usuario aceptó una versión |

### Permisos que pide el prototipo

| Rol en el prototipo | Puede |
|---------------------|-------|
| Administrador de mercadeo | Importar, configurar y todo lo del coordinador |
| Coordinador de mercadeo | Rutas, calendario, ausencias, planilla, recepción, avisos, clientes, estadísticas, viáticos e informe |
| Mercaderista | Su ruta y su planilla |
| Aprobador de compras | Firmar, aprobar meses, marcar recibida y pagada, anular |
| Quien elabora órdenes | Crear órdenes y anular las suyas pendientes |
| Tesorería | Ver las órdenes aprobadas, verificarlas y descargar sus PDF |

- Si estos roles se agregan al modelo de Security o se resuelven con permisos (por confirmar).

---

## Integración con el ERP (`erp_integration`)

### Entidades

| Entidad | Qué es | Datos principales |
|---------|--------|-------------------|
| Importación | Carga de un reporte del ERP | Tipo de reporte, fecha de corte, quién la hizo, resumen |
| Inconsistencia | Problema encontrado al importar | Registro, tipo (error o aviso) y detalle |

### Reglas

- Los reportes se suben una vez por semana o por mes: maestro de clientes, ventas y rutas actuales (por confirmar el maestro de productos). Son Excel (`.xlsx`); qué columnas se leen de cada uno está en [erp-reports.md](../06-data/erp-reports.md).
- Lo importado reemplaza lo anterior; los datos del ERP no se corrigen a mano en la plataforma. Todo se carga en una sola transacción: si falla, no cambia nada.
- Un archivo que no se puede leer o al que le falta una columna obligatoria se rechaza completo. Lo demás se revisa por fila: un error deja la fila fuera y un aviso la carga marcada.
- El mismo archivo no se importa dos veces con el mismo tipo.
- Cada importación deja un resumen con sus errores y avisos. Si falla o se rechaza, se le avisa a quien la subió.
- Un cliente de la plataforma que no viene en el maestro de clientes no se desactiva: queda un aviso. Solo se desactiva cuando el ERP lo trae inactivo.
- Si los datos tienen más de 7 días desde el corte, se avisa.
- Los nombres y códigos del ERP se traducen aquí; los demás módulos no ven el formato del ERP.

---

## Notificaciones (`notifications`)

### Entidades

| Entidad | Qué es | Datos principales |
|---------|--------|-------------------|
| Notificación | Aviso para un usuario | Destinatario, tipo, texto, enlace a lo que la originó, canal, leída o sin leer, fecha |
| Plantilla de aviso | Texto base de cada tipo de aviso | Tipo, asunto y cuerpo para cada canal |

### Reglas

- Hay dos canales: dentro de la plataforma (`in_app`) y correo (`email`).
- Todo aviso llega dentro de la plataforma; cuáles se envían también por correo se marca por tipo. Hoy van por correo la cuenta bloqueada y la contraseña cambiada; los demás, por confirmar.
- Un correo que falla se reintenta varias veces antes de darlo por fallido. A una cuenta inactiva no se le escribe.
- Cada usuario solo ve sus propias notificaciones.
- Los avisos van en español; no hay varios idiomas por ahora.
- Un mismo evento no genera dos veces el mismo aviso.

---

## Archivos (`storage`)

### Entidades

| Entidad | Qué es | Datos principales |
|---------|--------|-------------------|
| Archivo | Imagen o documento guardado | Nombre, tipo, módulo dueño, versión vigente |
| Versión de archivo | Cada contenido que ha tenido un archivo | Número de versión, huella del contenido, tamaño, fecha, quién lo subió |
| Registro de cambios | Historial de lo que pasó con cada archivo | Acción (creado, reemplazado, eliminado), quién, cuándo |

### Reglas

- Reemplazar un archivo crea una versión nueva; la anterior se conserva.
- Todo cambio queda en el registro de cambios, para auditoría.
- Se puede pedir la lista de archivos que cambiaron desde una fecha. Con eso, el catálogo sin internet descarga solo lo nuevo.
- Cada módulo decide quién puede ver sus archivos: las imágenes del catálogo son públicas; las hojas de vida y los soportes de PQRSF no.
- Tipos y tamaños máximos permitidos (por confirmar).

---

## Ubicaciones (`locations`)

### Entidades

| Entidad | Qué es | Datos principales |
|---------|--------|-------------------|
| Departamento | División del país | Nombre y código DANE |
| Municipio | Municipio de un departamento | Nombre y código DANE |
| Agencia | Sede de la distribuidora que atiende una zona | Nombre, municipio donde queda, si es la sede principal |
| Cobertura | Municipio que atiende una agencia | Agencia y municipio |
| Personal de la agencia | Cuenta interna que trabaja en una agencia | Agencia y cuenta ([Q-054](../15-project-control/open-questions.md#q-054)) |

### Reglas

- Los departamentos y municipios se cargan desde la lista oficial del DANE, todo el país; no se crean a mano.
- Las agencias las crea el administrador: sus nombres son datos de la empresa y no van en el repositorio.
- Hay una sola sede principal: para marcar otra, primero se desmarca la actual.
- Cada municipio de cobertura lo atiende una sola agencia ([Q-028](../15-project-control/open-questions.md#q-028)). Si se asigna a otra, pasa a esa.
- Una agencia no se borra: se desactiva. Antes debe quedarse sin municipios y sin personal, y la sede principal no se desactiva.
- No guarda direcciones ni coordenadas de personas o negocios.
- **Personal de cada agencia** ([Q-054](../15-project-control/open-questions.md#q-054)): el administrador asigna quién trabaja en cada agencia; cada persona está en una sola. Sirve para que los avisos de un cliente lleguen al personal de su agencia. El rol sigue en Seguridad; quien no está en ninguna agencia, como el administrador de la sede principal, recibe los avisos de todas.
