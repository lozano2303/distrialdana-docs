# Alcance — Plataforma Distrialdana (fase 2)

> Qué construye la fase 2 y qué no. Delimitar lo que queda fuera es tan importante como lo que entra.
>
> **Estado:** borrador. El alcance sale del prototipo de la fase 1, que está en revisión por la gerencia.
> Ninguna funcionalidad está aprobada todavía: todo el documento es (por confirmar con la gerencia).

---

## En alcance

### Catálogo

| # | Funcionalidad | Origen |
|---|---------------|--------|
| 1 | Catálogo por aliado con las líneas confitería, comida y aseo | Prototipo fase 1 |
| 2 | Organización del catálogo: línea → categoría → segmento → marca → producto | Prototipo fase 1 |
| 3 | Producto con sus presentaciones, referencia y stock disponible en cajas | Prototipo fase 1 |
| 4 | Página de detalle de cada producto | Prototipo fase 1 |
| 5 | Buscador en todo el catálogo por nombre, referencia, marca, aliado, categoría y presentación | Prototipo fase 1 |
| 6 | Nombre comercial legible para cada producto, en lugar del nombre abreviado del ERP | Prototipo fase 1 (de dónde sale el nombre: por confirmar) |
| 7 | Carga del catálogo desde los datos del ERP | Prototipo fase 1 (forma de integración: por confirmar) |

### Cotizaciones

| # | Funcionalidad | Origen |
|---|---------------|--------|
| 8 | Carrito de cotización, con reserva temporal de las cajas | Prototipo fase 1; reserva definida en diseño |
| 9 | Solicitud de cotización desde el carrito | Prototipo fase 1 |
| 10 | Revisión de la solicitud por el asesor y envío de la cotización con precios | Prototipo fase 1 |
| 11 | Confirmación de la cotización por el cliente, con forma de pago y entrega; al confirmarse se vuelve pedido | Prototipo fase 1 |
| 12 | Ajustar cantidades (vuelve al carrito) y cancelar una cotización | Prototipo fase 1 |
| 13 | Historial "Mis cotizaciones" | Prototipo fase 1 |
| 14 | Chat en tiempo real entre el cliente y el asesor sobre cada cotización | Prototipo fase 1 (allí simulado) |
| 15 | Opciones rápidas dentro del chat (confirmar, ajustar, cancelar, preguntas comunes) | Prototipo fase 1 |

### Canales de uso

| # | Funcionalidad | Origen |
|---|---------------|--------|
| 16 | Web del cliente: catálogo, carrito, "Mis cotizaciones" y chat (en el prototipo, "app del tendero") | Prototipo fase 1 |
| 17 | App para mercaderistas y asesores en tablet con el catálogo sin precios, que reemplaza las presentaciones de PowerPoint | Prototipo fase 1 |
| 17a | Descarga del catálogo para asesores para verlo sin internet, con actualización solo de lo que cambió | Definido en diseño |
| 18 | Sitio web público con el catálogo, sin iniciar sesión | Prototipo fase 1 |

### Mercadeo

| # | Funcionalidad | Origen |
|---|---------------|--------|
| 19 | Importar clientes y ventas desde el ERP | Prototipo fase 1 |
| 20 | Rutas de visita por mercaderista, en ciclos de dos semanas | Prototipo fase 1 |
| 21 | Calendario de visitas con los festivos de Colombia | Prototipo fase 1 |
| 22 | Planilla de visitas impresa, que firman los clientes | Prototipo fase 1 |
| 23 | Recepción de las planillas firmadas | Prototipo fase 1 |
| 24 | Recordatorios de visitas | Prototipo fase 1 |

### Órdenes de compra a proveedores

Son los gastos de la empresa con sus proveedores (servicios, insumos, arreglos), no la compra de la mercancía que se revende (por confirmar, [Q-046](../15-project-control/open-questions.md#q-046)).

| # | Funcionalidad | Origen |
|---|---------------|--------|
| 25 | Crear órdenes de compra o de servicios, con numeración propia | Prototipo fase 1 |
| 26 | Firma de las órdenes por el aprobador, una o varias a la vez, como aprobación electrónica sin imagen; correo a tesorería con las órdenes aprobadas | Prototipo fase 1 y ADR-015 |
| 27 | Órdenes recurrentes con aprobación mes a mes | Prototipo fase 1 |
| 28 | Lista de órdenes con filtros, estados, historial y exportación a CSV | Prototipo fase 1 |
| 29 | Impresión de la orden | Prototipo fase 1 |
| 30 | Directorio de proveedores | Prototipo fase 1 |

### Atención al cliente

| # | Funcionalidad | Origen |
|---|---------------|--------|
| 31 | Formulario de contacto | Prototipo fase 1 |
| 32 | PQRSF: peticiones, quejas, reclamos, sugerencias y felicitaciones, con soporte adjunto | Prototipo fase 1 |
| 33 | "Trabaje con nosotros": postulación con hoja de vida | Prototipo fase 1 |
| 34 | Agencias y municipios de cobertura | Prototipo fase 1 |

### Seguridad y cuentas

| # | Funcionalidad | Origen |
|---|---------------|--------|
| 35 | Registro, inicio de sesión con correo o con Google, recuperación de contraseña | Decisión técnica |
| 36 | Roles y permisos, con varios roles por usuario | Decisión técnica |
| 37 | Aceptación de la política de tratamiento de datos (Ley 1581) | Decisión técnica |
| 38 | Auditoría de acciones sensibles | Decisión técnica |

El detalle de seguridad está en [security-rules.md](../00-governance/security-rules.md).

### Notificaciones y archivos

| # | Funcionalidad | Origen |
|---|---------------|--------|
| 39 | Notificaciones dentro de la plataforma y por correo, en español | Definido en diseño |
| 40 | Almacenamiento de imágenes y documentos, con versiones y registro de cambios para auditoría | Definido en diseño |

---

## Fuera de alcance

| # | Qué queda fuera | Motivo | ¿Más adelante? |
|---|-----------------|--------|----------------|
| 1 | Pedido directo sin cotización | El flujo de la empresa pasa por la revisión del asesor | No planeado |
| 2 | Líneas que no están en el prototipo (por ejemplo, ferretería) | La plataforma arranca con confitería, comida y aseo | Posible |
| 3 | Reemplazar el ERP (facturación, inventario, contabilidad) | La plataforma lee datos del ERP; no lo sustituye | No planeado |
| 3a | Notificaciones en varios idiomas | Por ahora todo va en español | Posible |
| 4 | Autenticación en dos pasos (2FA) | Pospuesto | Sí |
| 5 | Cuentas de servicio y llaves de API para integraciones | Pospuesto | Sí |

---

## Por definir

- **Pagos en línea:** el prototipo pide la forma de pago al confirmar la cotización, y hay una pasarela de pruebas decidida. Si la fase 2 cobra en línea o solo registra la forma de pago (por confirmar).
- **Integración con el ERP:** importación de archivos, como en el prototipo, o conexión directa (por confirmar).
- **Funciones del rol de facturación:** no aparece en el prototipo (por confirmar).
- **Reserva de stock:** decidida: empieza en el carrito, dura 5 minutos y cada cambio la renueva; al solicitar la cotización pasa a "en revisión" ([entities-and-rules.md](../02-domain/entities-and-rules.md#reglas-1)). Falta que la gerencia apruebe los plazos ([Q-011](../15-project-control/open-questions.md#q-011)).
- **Ciclo del pedido:** hay una propuesta en [entities-and-rules.md](../02-domain/entities-and-rules.md): cancelación solo antes del alistamiento, aprobada por el asesor, y estado "rechazado en la entrega" para los pedidos contra entrega que el cliente no recibe (por confirmar con la gerencia).

---

## Relación con otros documentos

- Descripción general → [overview.md](./overview.md)
- Glosario → [glossary.md](./glossary.md)
- Reglas de seguridad → [security-rules.md](../00-governance/security-rules.md)
- Requisitos → [04-requirements](../04-requirements/README.md)
- Problema y propuesta → [03-product](../03-product/README.md)
