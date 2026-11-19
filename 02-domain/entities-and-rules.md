# Entidades y reglas — Plataforma Distrialdana

> Las entidades de cada contexto, sus objetos de valor y las reglas que **siempre** se cumplen.
> Aquí no hay tipos de base de datos: eso va en `06-data`.
>
> **Estado:** borrador. Por ahora cubre los dos contextos principales, Catálogo y Cotizaciones.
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
| Stock | Cajas disponibles |

### Objetos de valor

| Objeto | Qué representa |
|--------|----------------|
| Referencia | Código de una presentación en el ERP |
| Cantidad en cajas | Número entero de cajas |

### Reglas

- Cada presentación tiene una referencia única.
- Cada producto pertenece a una sola marca y a un solo segmento.
- Cada marca pertenece a un solo aliado.
- El stock nunca es negativo. Si llega a cero, la presentación se muestra como **agotada**.
- El stock sale del ERP (por confirmar cada cuánto se actualiza).
- Un producto inactivo no aparece en ningún catálogo ni en el buscador.
- El catálogo para asesores **nunca** muestra precios.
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

**Identidad:** el cliente dueño del carrito.

| Dato | Descripción |
|------|-------------|
| Cliente | Negocio que lo arma |
| Ítems | Presentación y cantidad en cajas |

### Entidad: Cotización

**Identidad:** número de cotización.

| Dato | Descripción |
|------|-------------|
| Número | Consecutivo propio |
| Cliente | Negocio que la solicita |
| Asesor | Asesor que la atiende (por confirmar cómo se asigna) |
| Líneas | Presentación, cantidad en cajas y precio por caja |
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

### Objetos de valor

| Objeto | Qué representa |
|--------|----------------|
| Cantidad en cajas | Número entero de cajas, mayor que cero |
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
| Cancelada | El cliente la canceló |
| Devuelta al carrito | El cliente pidió ajustar cantidades; los productos volvieron a su carrito |

### Reglas

- **No existe pedido sin cotización confirmada.**
- Una solicitud solo se envía si el carrito tiene al menos un ítem. Al enviarla, el carrito queda vacío.
- En el carrito, una misma presentación aparece una sola vez: si se agrega de nuevo, se suman las cajas.
- La cantidad siempre es un número entero de cajas, mayor que cero.
- Solo el asesor pone los precios de una cotización.
- El precio por caja sale de la **lista de precios del cliente** (por confirmar cómo se define esa lista y dónde vive).
- El cliente solo puede confirmar una cotización en estado **Cotizada**.
- Para confirmar se exige forma de pago y lugar de entrega.
- Cancelada, Devuelta al carrito y Pedido son estados finales: la cotización no vuelve a cambiar de estado.
- Ajustar devuelve los productos al carrito; para seguir, el cliente envía una solicitud nueva.
- Las cajas del carrito y de las cotizaciones en revisión, cotizadas o convertidas en pedido se **apartan** del stock. Cancelar, ajustar o quitar del carrito las devuelve (por confirmar si la fase 2 aparta stock o solo lo informa).
- Desde qué estados se puede cancelar: el prototipo permite hacerlo en revisión y cotizada (por confirmar).
- Vigencia de una cotización y pedido mínimo (por confirmar).

---

## Pendientes en este documento

Los demás contextos se agregan después: Clientes, Mercadeo, Compras, Atención al cliente, Seguridad e Integración con el ERP.
