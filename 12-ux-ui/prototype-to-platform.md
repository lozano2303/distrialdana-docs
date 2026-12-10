# Del prototipo a la plataforma

> Qué del prototipo de la fase 1 se conserva, qué cambia y qué es nuevo en la plataforma. Sale de la crítica de diseño que se hizo al prototipo (puntuación 25/40: aceptable) y de las decisiones de esta documentación.
>
> El prototipo es estático: todo vive en el navegador, sin servidor, sin sesiones y sin roles. La plataforma conserva sus mejores ideas y cambia lo que solo funcionaba como demostración.

---

## El problema principal: "por partes"

El prototipo tiene **tres catálogos, dos carritos y varios estilos de botón y de aviso**, porque cada vista se construyó con su propio lenguaje. Lo mejor (la app del tendero y el catálogo para asesores) estaba escondido, y se entraba por lo más débil (el inicio y el catálogo web).

**En la plataforma:** un solo sistema de diseño ([design-system.md](./design-system.md)), una sola tarjeta de producto y un solo carrito para la web, la zona de cliente y la app de campo.

---

## Se conserva

| Del prototipo | En la plataforma |
|---------------|------------------|
| La estructura de la identidad: roles de color, modo claro y oscuro con contrastes medidos. Los colores cambian a los del manual de marca y los títulos pasan a Blinker | Base del [sistema de diseño](./design-system.md) |
| **App del tendero:** dos columnas, "+" rápido, barra inferior, "Agregar 1 caja", aviso de sin conexión, respeto por reducir movimiento | Es la web del cliente en el celular ([wireframe 1](./wireframes.md#1-catálogo-en-el-celular)) |
| **Catálogo para asesores:** tranquilo, denso, lista de segmentos con conteos, imagen grande, sin precios | Es el catálogo de la app de campo ([wireframe 8](./wireframes.md#8-catálogo-sin-internet)) |
| El final del chat: recibo → "Confirmar y hacer pedido" → "Pedido confirmado" | Igual, con el número real y el nombre del asesor ([wireframe 4](./wireframes.md#4-cotización-y-chat)) |
| Las reglas propias del negocio: cajas en vez de unidades, "la cotización no es un pedido", festivos, la orden que se ve como el formato en papel | Reglas del [dominio](../02-domain/entities-and-rules.md) |
| Mercadeo y compras que enseñan desde la pantalla: el primer paso es importar, se avisa de los festivos | Igual en el panel |
| El buscador con "/" o Ctrl+K | Igual en la web |

## Cambia

| En el prototipo | En la plataforma | Por qué |
|-----------------|------------------|---------|
| Todo en `localStorage` | En el servidor, ligado a la sesión; en el navegador solo queda la preferencia de tema | Datos reales, varios dispositivos, auditoría |
| El asesor "responde" en segundos con precios | Un asesor real toma la solicitud; espera honesta con el horario hábil | La operación real no responde en segundos |
| Inventario simulado y "Restablecer inventario" | Stock del ERP con reservas que vencen ([ADR-012](../05-architecture/decisions/ADR-012-stock-reservations.md)) | Nunca más cajas de las que hay |
| Se pedía el celular y no se guardaba; los datos del negocio se escribían cada vez | Vienen de la cuenta del cliente | Prevención de errores |
| A un cliente nuevo se le ofrecía "Dirección registrada" y "Crédito a 30 días" | Solo las opciones que el cliente tiene | No prometer lo que no aplica |
| Tarjeta que gira con "Ver detalle" duplicado | Toda la tarjeta lleva al detalle, con "+ caja". No gira: muestra las miniaturas de las demás referencias y más datos al frente ([catalog-redesign.md](./catalog-redesign.md#e1-tarjeta-de-producto)) | Usable en el celular y con lector de pantalla; sin una petición de más por cada giro |
| Catálogo de un aliado de decenas de miles de píxeles en el celular | Dos columnas y filtros en una fila | Se puede recorrer con el pulgar |
| "Agotado" rojo justo después de agregar | "✓ En tu carrito"; rojo solo si ya estaba agotado | Que el éxito no parezca un error |
| Formularios de contacto "en construcción" | Conectados a la API, con validación por campo y estado de enviado | El canal de contacto tiene que funcionar |
| Mercadeo con 13 secciones planas | Agrupadas: Datos, Rutas, Seguimiento, Informes (por confirmar) | Reconocer antes que recordar |
| Importar pegando un archivo a mano | Subir el reporte con su resultado e inconsistencias; conexión directa si el ERP la tiene (por confirmar) | [seq-erp-import](../08-uml/diagrams/seq-erp-import.md) |
| Selector de usuario en el encabezado de compras | Sesión con roles reales | Seguridad y auditoría |
| Firma en las órdenes | Aprobación electrónica con la contraseña, sin imagen de firma | [ADR-015](../05-architecture/decisions/ADR-015-electronic-approval.md) |
| Amarillo como color de acción | Verde; el amarillo solo en el contador del carrito (por confirmar) | Se salía de la paleta |
| Foco en verde claro (no llegaba a 3:1) | Verde oscuro, 7.2:1 | WCAG 2.2 AA |
| Botones en Arial 13 px, textos de 9 a 11 px | Blinker en botones, Inter en el texto; mínimo 12 px en web y 14 px en la tablet | Legibilidad |
| Zonas táctiles de 32 px | 44 × 44 px | Dedos, no cursores |
| Emojis como íconos | Un set de íconos SVG | Consistencia y accesibilidad |

## Es nuevo

| Qué | Dónde |
|-----|-------|
| Registro, inicio de sesión, recuperar contraseña y sesiones | [navigation-map.md](./navigation-map.md#zona-pública-sin-sesión) |
| Mi cuenta: datos, contraseña, correo y sesiones abiertas | `/cuenta` ([navigation-map.md](./navigation-map.md#cliente-sesión-de-tendero)) |
| Vincular la cuenta con el negocio | `/mi-negocio` |
| Panel del asesor: pendientes de la agencia, tomar, poner precios | [wireframes 5 y 6](./wireframes.md#5-pendientes-de-la-agencia) |
| Reserva con contador y plazos en horario hábil | [interaction-patterns.md](./interaction-patterns.md#reserva-del-carrito) |
| Tiempo real: avisos, chat y stock al instante | [interaction-patterns.md](./interaction-patterns.md) |
| Ciclo del pedido y solicitudes de cancelación (propuesta) | `/pedidos` |
| Tesorería y recursos humanos con su propio panel | [navigation-map.md](./navigation-map.md#matriz-de-acceso) |
| Catálogo de la app que funciona sin internet de verdad | [ADR-009](../05-architecture/decisions/ADR-009-offline-catalog.md) |
| Administración: usuarios, roles, auditoría, agencias y plantillas de aviso | `/panel/*` |

## Se descarta

| Qué | Por qué |
|-----|---------|
| La nota de "prototipo funcional" en el pie y los textos que mencionan la fase 2 o la presentación | Restos de la demostración |
| Los enlaces internos (mercadeo, compras) en el pie público | El panel tiene su propia entrada |
| Fichas viejas de productos sin enlaces | Ya no se usan |
| Los dos archivos de JavaScript de más de 100 KB | Se reescriben como módulos de la web |

---

## Pendientes que vienen de la crítica

| Pregunta | Estado |
|----------|--------|
| ¿Para quién es el inicio: el cliente potencial o el tendero que vuelve a pedir? Define el botón principal | Por confirmar con la gerencia |
| ¿Qué tiempo de respuesta real puede prometer el equipo comercial? Debe aparecer en la pantalla | Por confirmar; hoy, los plazos de [entities-and-rules.md](../02-domain/entities-and-rules.md#reglas-1) |
| Botón de WhatsApp por agencia y teléfonos visibles en contacto | Propuesto; los números van en la configuración, no en el repositorio |
| Fotos reales de la bodega, los camiones y los tenderos | Por confirmar con la gerencia |
| "Repetir pedido" o "Mis productos frecuentes" | Propuesto para una versión siguiente |
| Enviar el catálogo por WhatsApp desde la tablet del asesor | Propuesto para una versión siguiente |
