# Backlog del producto — Plataforma Distrialdana

> Las 56 historias de usuario priorizadas por valor, y las ideas que quedan para después. El detalle de cada historia está en [user-stories.md](../04-requirements/user-stories.md); el orden de construcción, en el [roadmap](../15-project-control/roadmap.md).
>
> **Estado:** borrador. La prioridad es una propuesta para validar con la gerencia.

---

## Cómo se prioriza (MoSCoW)

| Nivel | Significa | Regla |
|-------|-----------|-------|
| **Debe** (Must) | Sin esto la plataforma no sirve para su propósito | Entra en la versión que le corresponde, sí o sí |
| **Debería** (Should) | Importante, pero hay una forma de trabajar sin esto por un tiempo | Entra si no retrasa lo que "debe" |
| **Podría** (Could) | Suma valor; depende de decisiones o de tiempo | Entra si sobra capacidad o cuando se decida |
| **No ahora** (Won't) | Buena idea, fuera de esta fase | Queda anotada para después de v1.0 |

Dentro de cada nivel, el orden lo da el [roadmap](../15-project-control/roadmap.md): primero lo que otras historias necesitan.

---

## Debe (33)

| Historia | Qué | Versión | Por qué es "debe" |
|----------|-----|:-------:|-------------------|
| HU-SEC-001 a 005 | Registro, ingreso, recuperar contraseña, cerrar sesión, roles | v0.1 | Sin cuentas no hay nada |
| HU-CAT-001 a 003 | Catálogo, detalle y búsqueda | v0.1 | Es lo que el tendero viene a ver |
| HU-STO-001 | Imágenes del catálogo | v0.1 | Un catálogo sin imágenes no vende |
| HU-LOC-001 | Agencias y municipios | v0.1 | Las solicitudes van a la agencia del cliente |
| HU-CUS-001, HU-CUS-002 | Clientes y registro del negocio, con aprobación de un clic | v0.1 | Sin registro aprobado no se reserva |
| HU-ERP-001 | Importar reportes del ERP | v0.1 | El catálogo, los clientes y el stock vienen de ahí |
| HU-NOT-001 | Avisos | v0.1 y v0.2 | El asesor tiene que enterarse de las solicitudes |
| HU-QUO-001 a 004 | Carrito con reserva, solicitar, tomar y poner precios, confirmar | v0.2 | **El núcleo** |
| HU-QUO-007, HU-QUO-008 | Mis cotizaciones y chat | v0.2 | El cliente tiene que ver la respuesta y poder preguntar |
| HU-QUO-013, HU-QUO-015 | Recordatorios y vencimientos | v0.2 | Sin ellos, las cajas quedan apartadas para siempre |
| HU-PUR-001, 002, 004, 006, 008 | Crear, firmar, recibida y pagada, consultar, verificar | v0.3 | El flujo de compras completo sin papel |
| HU-CAT-004, HU-CAT-005 | Catálogo de la app, sin internet | v0.4 | Reemplaza la presentación de la tablet |
| HU-MER-001, 002, 004, 006 | Ruta base, calendario, planilla, mi ruta | v0.4 | Reemplaza las hojas de cálculo y los festivos a mano |

## Debería (16)

| Historia | Qué | Versión | Mientras tanto |
|----------|-----|:-------:|----------------|
| HU-QUO-005, HU-QUO-006 | Ajustar y cancelar una cotización | v0.2 | Se pide por el chat |
| HU-QUO-014 | Cancelar por inactividad del cliente | v0.2 | Vence sola a las 2 horas |
| HU-CUS-003 | Suspender reservas por órdenes falsas | v0.2 | Revisión manual del administrador |
| HU-CUS-004 | Mis clientes del asesor y del mercaderista (cartera) | v0.2 | Buscar en Clientes por nombre, código o documento |
| HU-CUS-005 | Mi negocio completo: ver, cambiar y agregar sucursales | v0.2 | El cliente le escribe a su asesor |
| HU-CUS-006 | Suspender la cuenta desde Clientes | v0.2 | Se suspende en Usuarios |
| HU-CUS-007 | Deshabilitar una sucursal que cerró | v0.2 | Se inactiva el cliente en el ERP |
| HU-PUR-003 | Aprobar el mes de las recurrentes | v0.3 | Se crea una orden cada mes |
| HU-PUR-005 | Anular una orden | v0.3 | Se marca en una anotación |
| HU-PUR-007 | Directorio de proveedores | v0.3 | Datos del proveedor escritos en cada orden |
| HU-MER-003 | Ausencias y cobertura | v0.4 | Se ajusta la ruta a mano |
| HU-MER-005 | Recibir la planilla firmada | v0.4 | Se guarda en papel como hoy |
| HU-MER-007 | Recordatorios de mercadeo | v0.4 | La coordinación revisa a mano |
| HU-SER-001, HU-SER-004 | Enviar y gestionar PQRSF | v0.5 | Por correo, como hoy |

## Podría (7)

| Historia | Qué | Versión | De qué depende |
|----------|-----|:-------:|----------------|
| HU-SER-002, HU-SER-003, HU-SER-005 | Postulaciones y mensaje de contacto | v0.5 | Tiempo disponible |
| HU-QUO-009 a 012 | Ciclo del pedido: seguimiento, cancelación, rechazo en la entrega | v0.6 | Que la gerencia apruebe la propuesta ([Q-016](../15-project-control/open-questions.md#q-016)) |

**Total: 33 + 12 + 7 = 52.**

---

## No ahora (ideas para después de v1.0)

| Idea | De dónde sale | Qué falta |
|------|---------------|-----------|
| Sugerir el precio desde una lista del ERP | El volumen de cotizaciones ([problem-framing.md](./problem-framing.md#7-riesgos-de-la-hipótesis)) | [Q-063](../15-project-control/open-questions.md#q-063). Si el piloto muestra que poner precios a mano pesa, sube a "debe" |
| El asesor crea la cotización por el cliente desde el panel | Contingencia de [R-005](../15-project-control/risks.md#r-005) | Ver cómo se usa en el piloto |
| "Repetir pedido" y "Mis productos frecuentes" | Crítica del prototipo | Historia nueva |
| Enviar el catálogo por WhatsApp desde la tablet | Crítica del prototipo | Historia nueva |
| Estadísticas, viáticos e informes de mercadeo | Prototipo | [Q-025](../15-project-control/open-questions.md#q-025) |
| Cobro en línea | Prototipo | [Q-013](../15-project-control/open-questions.md#q-013) |
| Funciones de facturación | Rol `billing` | [Q-003](../15-project-control/open-questions.md#q-003) |

Cuando una idea se aprueba, se escribe como historia en [user-stories.md](../04-requirements/user-stories.md) y entra al roadmap.
