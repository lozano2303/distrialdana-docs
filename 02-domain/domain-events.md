# Eventos del dominio — Plataforma Distrialdana

> Hechos del negocio que un módulo publica y que otros módulos necesitan conocer.
> Un evento ya pasó: se nombra en pasado y no se puede rechazar, solo reaccionar a él.
>
> **Estado:** borrador. Los eventos salen de las [reglas de cada contexto](./entities-and-rules.md).
> Lo que falta confirmar va marcado **(por confirmar)**.

---

## Convenciones

- **Nombre en código:** en inglés y en pasado, como `QuoteRequested`. La descripción va en español.
- **Quién lo publica:** solo el módulo dueño del hecho. Ningún otro módulo publica eventos de un contexto ajeno.
- **Datos mínimos:** el identificador de lo que cambió, la fecha y quién lo hizo. Quien escucha consulta el resto por la interfaz pública del módulo, si lo necesita.
- **Reaccionar dos veces no hace daño:** quien escucha debe poder recibir el mismo evento más de una vez sin duplicar efectos.
- **Cómo viaja:** eventos dentro del mismo proceso (Observer) o guardados junto con el cambio y entregados después por el worker (Outbox). Cuál usa cada evento se decide en `05-architecture` (por confirmar).

---

## Catálogo (`catalog`)

| Evento | Código | Cuándo ocurre | Quién escucha | Para qué |
|--------|--------|---------------|---------------|----------|
| Stock actualizado | `StockUpdated` | Cambian las cajas disponibles de una presentación | Cotizaciones | Mostrar la disponibilidad correcta en carritos y cotizaciones |
| Producto desactivado | `ProductDeactivated` | Un producto deja de mostrarse | Cotizaciones | Avisar si estaba en un carrito (por confirmar qué se hace con él) |

---

## Cotizaciones (`quotes`)

| Evento | Código | Cuándo ocurre | Quién escucha | Para qué |
|--------|--------|---------------|---------------|----------|
| Cotización solicitada | `QuoteRequested` | El cliente envía el carrito | Catálogo; Notificaciones | Apartar el stock (por confirmar); avisar al asesor (por confirmar el canal) |
| Cotización enviada con precios | `QuotePriced` | El asesor pone los precios | Notificaciones | Avisar al cliente (por confirmar el canal) |
| Pedido confirmado | `OrderPlaced` | El cliente confirma con forma de pago y entrega | Catálogo; Integración con el ERP; Notificaciones | Descontar el stock; enviar el pedido al ERP (por confirmar); avisar al asesor |
| Cotización cancelada | `QuoteCancelled` | El cliente la cancela | Catálogo | Devolver el stock apartado |
| Cotización devuelta al carrito | `QuoteReturnedToCart` | El cliente pide ajustar cantidades | Catálogo | Devolver el stock apartado; las cajas vuelven al carrito |

---

## Clientes (`customers`)

| Evento | Código | Cuándo ocurre | Quién escucha | Para qué |
|--------|--------|---------------|---------------|----------|
| Cliente desactivado | `CustomerDeactivated` | Un cliente pasa a inactivo en el ERP | Mercadeo; Cotizaciones | Avisar si está en una ruta; impedir que cotice (por confirmar) |
| Cliente reactivado | `CustomerReactivated` | Un cliente vuelve a estar activo | Mercadeo; Cotizaciones | Quitar los avisos y permitir que cotice |

---

## Mercadeo (`merchandising`)

| Evento | Código | Cuándo ocurre | Quién escucha | Para qué |
|--------|--------|---------------|---------------|----------|
| Planilla aprobada | `WeeklySheetApproved` | El coordinador aprueba la planilla de una semana | Notificaciones | Avisar al mercaderista que recoja su planilla impresa |
| Planilla recibida | `WeeklySheetReceived` | Vuelve la planilla firmada con el resultado de cada visita | Mercadeo (estadísticas) | Calcular el cumplimiento de visitas (por confirmar si las estadísticas entran) |
| Ausencia registrada | `AbsenceRegistered` | Se registra un día sin trabajo de un mercaderista | Mercadeo | Recordar que hay que revisar la cobertura |

---

## Compras (`purchasing`)

| Evento | Código | Cuándo ocurre | Quién escucha | Para qué |
|--------|--------|---------------|---------------|----------|
| Orden creada | `PurchaseOrderCreated` | Se crea una orden nueva | Notificaciones | Avisar al aprobador que hay una orden por firmar |
| Orden aprobada | `PurchaseOrderApproved` | El aprobador firma la orden | Notificaciones | Avisar a quien la elaboró |
| Orden recibida | `PurchaseOrderReceived` | Se marca recibida a satisfacción | Compras | Dejarla lista para pago |
| Orden pagada | `PurchaseOrderPaid` | Se marca pagada | Compras | Cerrar su ciclo |
| Orden anulada | `PurchaseOrderCancelled` | Se anula la orden | Notificaciones | Avisar a quien la elaboró (por confirmar) |
| Mes aprobado | `RecurringMonthApproved` | Se aprueba un mes de una orden recurrente | Compras | Sacarla de los pendientes del mes |

---

## Atención al cliente (`customer_service`)

| Evento | Código | Cuándo ocurre | Quién escucha | Para qué |
|--------|--------|---------------|---------------|----------|
| PQRSF recibida | `PqrsfSubmitted` | Alguien envía una PQRSF | Notificaciones | Avisar a quien la atiende (por confirmar quién) |
| Postulación recibida | `JobApplicationSubmitted` | Alguien se postula | Notificaciones | Avisar al área de personal (por confirmar) |

---

## Seguridad (`security`)

| Evento | Código | Cuándo ocurre | Quién escucha | Para qué |
|--------|--------|---------------|---------------|----------|
| Usuario registrado | `UserRegistered` | Se crea una cuenta | Clientes | Vincular la cuenta con un cliente del ERP (por confirmar cómo) |
| Política aceptada | `PolicyAccepted` | Un usuario acepta una versión de un documento legal | Seguridad (auditoría) | Dejar la evidencia que pide la Ley 1581 |
| Cuenta bloqueada | `AccountLocked` | Se supera el límite de intentos fallidos | Notificaciones | Avisar al usuario (por confirmar) |

---

## Integración con el ERP (`erp_integration`)

| Evento | Código | Cuándo ocurre | Quién escucha | Para qué |
|--------|--------|---------------|---------------|----------|
| Importación terminada | `ErpImportCompleted` | Termina de cargar un reporte del ERP | Catálogo; Clientes; Mercadeo | Cada módulo actualiza lo suyo según el tipo de reporte |
| Importación con errores | `ErpImportFailed` | Un reporte no se pudo cargar | Notificaciones | Avisar a quien lo subió |

---

## Lo que falta definir

- **Notificaciones:** casi todos los eventos terminan en un aviso. Si Notificaciones es un módulo propio y por qué canal avisa (correo, dentro de la plataforma u otro) (por confirmar).
- **Stock:** si la fase 2 aparta stock con `QuoteRequested` o solo lo informa (por confirmar). Si no aparta, Catálogo deja de escuchar los eventos de Cotizaciones.
- **Pedido al ERP:** si `OrderPlaced` termina creando el pedido en el ERP (por confirmar).
