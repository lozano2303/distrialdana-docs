# Preguntas abiertas — Plataforma Distrialdana

> Todo lo que falta decidir, en un solo lugar: las más de 400 marcas **(por confirmar)** del repositorio convertidas en preguntas únicas, agrupadas por quién las responde, con qué bloquean y su prioridad.
>
> **Revisado:** 2026-12-07. **Documento vivo:** cuando una pregunta se responde, se marca aquí y se corrige el documento donde estaba la marca.

---

## Cómo leerla

| Columna | Significado |
|---------|-------------|
| Bloquea | La versión del [roadmap](./roadmap.md) que no puede terminar sin la respuesta |
| Prioridad | **Alta:** bloquea v0.1 o v0.2. **Media:** bloquea una versión posterior. **Baja:** tiene un valor provisional razonable y puede esperar |
| Hoy | Lo que asume la documentación mientras no hay respuesta |
| Estado | 🔴 Sin respuesta · 🟡 Hay propuesta, falta que alguien la apruebe · 🟢 Respondida |

---

## Agenda para la reunión con la gerencia

Las catorce preguntas que más desbloquean. En una reunión de una hora se pueden responder casi todas.

| # | Pregunta | Por qué importa |
|:-:|----------|-----------------|
| 1 | [Q-001](#q-001) ¿Se aprueba la fase 2, con qué presupuesto y equipo? | Sin esto no empieza nada |
| 2 | [Q-030](#q-030) ¿Qué permite el ERP: solo exportar reportes, o tiene API o avisos? | Define cómo llegan el catálogo, los clientes y el stock |
| 3 | [Q-031](#q-031) ¿Qué stock manda: el del ERP o el de la plataforma? ¿Cada cuánto se actualiza? | Sin esto, la reserva de cajas puede vender lo que no hay |
| 4 | [Q-010](#q-010) ¿Cuál es el horario real de los asesores y qué días trabajan? | Todos los plazos de las cotizaciones se cuentan con él |
| 5 | [Q-011](#q-011) ¿Se aprueban los plazos: 5 min de reserva, 2 h para tomar, 2 h para responder? | Es la regla central de las cotizaciones |
| 6 | [Q-013](#q-013) ¿Qué formas de pago hay? ¿Se cobra en línea? | Cambia el pedido, el contrato y la pasarela |
| 7 | [Q-016](#q-016) ¿Se aprueba el ciclo del pedido propuesto? ¿Quién registra el alistamiento, el despacho y la entrega? | Cuatro historias dependen de esto |
| 8 | [Q-002](#q-002) ¿Coordinador de mercadeo, aprobador y quien elabora órdenes son roles o permisos? Con [Q-046](#q-046) y [Q-047](#q-047): ¿las órdenes son solo gastos, qué cargo las firma y si se mantiene la firma dibujada de la versión local? | Bloquea las pruebas de permisos y los contratos, y define cómo se firma |
| 9 | [Q-004](#q-004) ¿Cuántos usuarios simultáneos se esperan y qué plan de VPS se aprueba? | Define el costo y las pruebas de carga |
| 10 | [Q-005](#q-005) ¿Se aprueban las metas: 99,5 % en horario comercial, perder menos de 5 min, volver en 4 h? | Define respaldos y monitoreo |
| 11 | [Q-061](#q-061) ¿Se aprueba la licencia de IA y el equipo de trabajo? | Es lo que hace viable que una persona construya y opere todo ([costs.md](./costs.md)) |
| 12 | [Q-060](#q-060) ¿Quién mantiene la plataforma después de la etapa práctica? | Continuidad del sistema en producción ([R-004](./risks.md#r-004)) |
| 13 | [Q-063](#q-063) ¿Se sugieren los precios desde una lista del ERP? | Con cientos de cotizaciones al día, escribir cada precio a mano puede ser más trabajo para el asesor que hoy ([problem-framing.md](../03-product/problem-framing.md#7-riesgos-de-la-hipótesis)) |
| 14 | [Q-066](#q-066) a [Q-068](#q-068) ¿Número de WhatsApp, quién administra las fichas de Google y si se instala analítica? | Es lo único que falta para publicar el sitio ([public-site.md](../12-ux-ui/public-site.md#lista-de-salida)) |

---

## Gerencia

| ID | Pregunta | Hoy | Bloquea | Prioridad | Estado | Dónde aparece |
|----|----------|-----|:-------:|:---------:|:------:|---------------|
| <a id="q-001"></a>Q-001 | ¿Se aprueba la fase 2? ¿Con qué presupuesto, equipo y fechas? | En diseño, sin aprobar | Todo | Alta | 🔴 | [overview.md](../01-context/overview.md), [scope.md](../01-context/scope.md) |
| <a id="q-002"></a>Q-002 | Coordinador de mercadeo, aprobador de compras y quien elabora órdenes: ¿son roles nuevos o permisos? | Funciones sin código de rol; `x-roles` descriptivos | v0.1 | Alta | 🔴 | [entities-and-rules.md](../02-domain/entities-and-rules.md#seguridad-security), [01-security.dbml](../06-data/models/01-security.dbml), contratos 08 y 09 |
| <a id="q-003"></a>Q-003 | ¿Qué hace el rol de facturación (`billing`)? | Propuesta: es cartera y crea en el ERP los clientes nuevos ([Q-055](#q-055)) | v0.3 | Baja | 🔴 | [overview.md](../01-context/overview.md), [scope.md](../01-context/scope.md) |
| <a id="q-004"></a>Q-004 | ¿Cuántos usuarios simultáneos se esperan? ¿Qué plan de VPS se aprueba? | Escenario pesado: 400 normales, 1.200 en el pico; KVM 2 | v0.1 | Alta | 🟡 | [performance-testing.md](../11-quality/performance-testing.md#supuestos-de-uso), [ADR-014](../05-architecture/decisions/ADR-014-infrastructure.md) |
| <a id="q-005"></a>Q-005 | ¿Se aprueban las metas de disponibilidad (99,5 % en horario comercial), pérdida de datos (menos de 5 min) y regreso (4 h)? ¿Cuál es el horario comercial? | Propuestas | v0.2 | Media | 🟡 | [RNF-DIS](../04-requirements/non-functional.md), [observability.md](../13-operations/observability.md#metas-de-disponibilidad-slo) |
| <a id="q-006"></a>Q-006 | ¿Qué dominio tendrá la plataforma? | `example.com` en los contratos | v0.1 | Alta | 🔴 | [ADR-014](../05-architecture/decisions/ADR-014-infrastructure.md), los 11 contratos |
| <a id="q-007"></a>Q-007 | ¿Se aprueban los costos: VPS, dominio y, si se pasa de lo gratuito, Grafana Cloud y R2? | Planes gratuitos donde se puede | v0.1 | Alta | 🔴 | [deployment.md](../05-architecture/deployment.md#por-confirmar), [backup-and-recovery.md](../13-operations/backup-and-recovery.md) |
| <a id="q-008"></a>Q-008 | ¿Las tablets del personal de campo son Android o iPad? ¿Cuántas hay? | Android (APK sin tienda) | v0.4 | Media | 🔴 | [release-app.md](../10-devops/release-app.md), [ADR-009](../05-architecture/decisions/ADR-009-offline-catalog.md) |
| <a id="q-060"></a>Q-060 | ¿Quién mantiene la plataforma cuando termine la etapa práctica de quien la desarrolla? | Sin definir | v0.1 | Alta | 🔴 | [R-004](./risks.md#r-004) |
| <a id="q-061"></a>Q-061 | ¿Se aprueba la licencia de la herramienta de IA para desarrollo y el equipo de trabajo? | Propuesta: plan de 100 dólares al mes | v0.1 | Alta | 🔴 | [costs.md](./costs.md) |
| <a id="q-065"></a>Q-065 | ¿Cuándo se deja la versión local de las órdenes de compra? ¿Se migran todas sus órdenes, incluido el histórico del PowerPoint? | Se usa hasta la v0.3 y se migra todo | v0.3 | Media | 🟡 | [local-purchase-orders.md](../01-context/local-purchase-orders.md), [roadmap.md](./roadmap.md#v03--compras) |
| <a id="q-067"></a>Q-067 | Los lugares de las agencias en Google (los de los mapas de Contacto), ¿quién los administra? ¿Se pueden reclamar para la empresa y poner el enlace de la web? | Existen en Google; no se sabe quién los administra | v0.1 | Media | 🔴 | [public-site.md](../12-ux-ui/public-site.md#lista-de-salida) |
| <a id="q-068"></a>Q-068 | ¿Se mide el uso de la web? Propuesta: Cloudflare Web Analytics, sin cookies ni datos personales y gratis | Sin analítica | v0.1 | Baja | 🟡 | [public-site.md](../12-ux-ui/public-site.md#analítica) |
| <a id="q-009"></a>Q-009 | ¿Qué agencia hace el piloto y en qué fechas? ¿Quién comunica en un incidente y por qué canal? | Sin definir | v0.2 | Media | 🔴 | [training-plan.md](../14-training/training-plan.md#piloto), [incident-management.md](../13-operations/incident-management.md#roles) |

## Comercial (ventas y asesores)

| ID | Pregunta | Hoy | Bloquea | Prioridad | Estado | Dónde aparece |
|----|----------|-----|:-------:|:---------:|:------:|---------------|
| <a id="q-069"></a>Q-069 | ¿Qué clientes atiende cada asesor y cada mercaderista? ¿La lista de clientes se limita a su agencia? | **Respondida por comercial (10 dic):** cada persona tiene su **cartera**, los clientes a su cargo, que casi siempre son de su agencia; si un cliente tiene sucursales en varias agencias, el mismo asesor o mercaderista lo atiende en todas. El maestro de clientes del ERP trae el **Asesor Principal** y la base de mercadeo trae el **Mercaderista** con su ruta. Por eso la lista de clientes no se limita por agencia: "Mis clientes" sale de la cartera ([Q-070](#q-070)) | v0.2 | Alta | 🟢 | [entities-and-rules.md](../02-domain/entities-and-rules.md#clientes-customers), HU-CUS-004 |
| <a id="q-010"></a>Q-010 | ¿Cuál es el horario real de los asesores y qué días trabajan? ¿Cambia por agencia? | Lunes a viernes 7:30–11:30 y 13:30–17:00, sábado 7:30–11:30, igual para todas; domingos y festivos sin atención ([quote-deadlines.md](../12-ux-ui/quote-deadlines.md#el-horario-laboral)) | v0.2 | Alta | 🟡 | [entities-and-rules.md](../02-domain/entities-and-rules.md#reglas-1), [07-quotes.dbml](../06-data/models/07-quotes.dbml) |
| <a id="q-011"></a>Q-011 | ¿Se aprueban los plazos: reserva de 5 min, recordatorios a los 15 min y a la hora, cancelación a las 2 h sin tomar y a las 2 h cotizada sin respuesta? | Así está diseñado. Las 2 h del asesor corren hasta que tenga precios, aunque la tomen; a la hora también se avisa a los administradores de la agencia ([quote-deadlines.md](../12-ux-ui/quote-deadlines.md)) | v0.2 | Alta | 🟡 | [entities-and-rules.md](../02-domain/entities-and-rules.md#reglas-1), [state-quote](../08-uml/diagrams/state-quote.md) |
| <a id="q-012"></a>Q-012 | ¿A quién va el segundo recordatorio: coordinador o supervisor de ventas? ¿Se avisa a los asesores de la agencia o de toda la empresa? | Supervisor; solo la agencia | v0.2 | Media | 🟡 | [entities-and-rules.md](../02-domain/entities-and-rules.md#reglas-1) |
| <a id="q-013"></a>Q-013 | ¿Qué formas de pago hay? ¿Se cobra en línea? Si sí, ¿con qué pasarela? | Contra entrega y transferencia. La transferencia se paga en línea por PSE; en pruebas, con CapySoft Payment Sandbox. Así se construye la v0.2 (2026-12-16) | v0.2 | Alta | 🔴 | [ADR-007](../05-architecture/decisions/ADR-007-payment-sandbox.md), [07-quotes.yaml](../07-api/contracts/07-quotes.yaml), [quote-confirm.md](../12-ux-ui/quote-confirm.md) |
| <a id="q-014"></a>Q-014 | ¿Cuál es el IVA de los productos? ¿Cambia por producto? ¿Aplica a las órdenes de compra? | Subtotal + IVA. Se propone 19 % para todo, configurable, guardado en cada cotización | v0.2 | Alta | 🔴 | [entities-and-rules.md](../02-domain/entities-and-rules.md#reglas-1), [07-quotes.dbml](../06-data/models/07-quotes.dbml), [09-purchasing.dbml](../06-data/models/09-purchasing.dbml), [quote-pricing.md](../12-ux-ui/quote-pricing.md) |
| <a id="q-015"></a>Q-015 | ¿Hay pedido mínimo? ¿Cuánto vale una cotización (vigencia)? ¿Tope de cajas por presentación: fijo o un porcentaje de lo disponible? | Sin pedido mínimo ni vigencia. Tope: se propone un máximo fijo de 50 cajas, configurable, contando el carrito y las cotizaciones abiertas ([cart.md](../12-ux-ui/cart.md), [quote-request.md](../12-ux-ui/quote-request.md#reglas)) | v0.2 | Media | 🔴 | [entities-and-rules.md](../02-domain/entities-and-rules.md#reglas-1), [RNF-CON-05](../04-requirements/non-functional.md) |
| <a id="q-016"></a>Q-016 | ¿Se aprueba el ciclo del pedido (confirmado → alistamiento → despachado → entregado)? ¿Quién registra cada paso? ¿Qué pasa al superar el límite de rechazos en la entrega? | Propuesta | v0.6 | Media | 🟡 | [state-order](../08-uml/diagrams/state-order.md), HU-QUO-009 a 012 |
| <a id="q-017"></a>Q-017 | ¿Cómo se valida que una cuenta es de un cliente (vinculación)? ¿Un negocio puede tener varios usuarios? | **Decidida por el jefe inmediato (5 dic):** el cliente **registra su negocio desde cero** y la plataforma no le muestra nada del ERP, para que nadie que conozca una cédula ajena vea información. El personal lo cruza por dentro con el ERP y lo aprueba con un solo botón; los clientes nuevos los crea cartera en el ERP. Lo que cambió y los clientes nuevos salen en una lista para cargar en el ERP. Una sola cuenta por NIT o cédula, con todas las sucursales; al pedir se escoge la sucursal y de ella sale la agencia. La exportación de clientes del ERP confirma que cada sucursal es una fila con el mismo NIT | v0.1 | Alta | 🟢 | [entities-and-rules.md](../02-domain/entities-and-rules.md#clientes-customers), [06-customers.dbml](../06-data/models/06-customers.dbml), HU-CUS-002 |
| <a id="q-054"></a>Q-054 | Mientras revisan el registro de su negocio, ¿el cliente solo ve el catálogo o puede armar el carrito sin reservar? ¿Cuánto puede tardar la revisión normal y la verificación rápida? ¿Quiénes reciben el aviso de la verificación rápida? | Solo ve el catálogo; al intentar agregar pide la verificación rápida, que avisa al instante a los asesores y administradores de su agencia; sin plazo. **Decidido (7 dic):** el personal de cada agencia va en `locations` (`agency_staff`, una agencia por persona) y lo asigna el administrador; quien no tiene agencia recibe los avisos de todas, y cartera es una sola. Sigue sin plazo para la revisión | v0.1 | Alta | 🟡 | [entities-and-rules.md](../02-domain/entities-and-rules.md#clientes-customers), [04-locations.dbml](../06-data/models/04-locations.dbml), HU-CUS-002 |
| <a id="q-055"></a>Q-055 | Cartera crea los clientes nuevos en el ERP: ¿es el rol de facturación (`billing`, [Q-003](#q-003)) o uno nuevo? ¿Qué revisa antes de crearlos (su filtro)? ¿En qué formato carga el ERP los clientes nuevos y los cambios? | Rol `billing`; filtro sin definir; Excel con las columnas de la exportación de clientes. Mientras tanto, la API descarga un CSV con una fila por campo que cambió ([06-customers.yaml](../07-api/contracts/06-customers.yaml)) | v0.1 | Alta | 🟡 | [entities-and-rules.md](../02-domain/entities-and-rules.md#clientes-customers), [06-customers.yaml](../07-api/contracts/06-customers.yaml) |
| <a id="q-018"></a>Q-018 | ¿Cuántas cancelaciones por posible orden falsa suspenden las reservas de un cliente? | Sin número | v0.2 | Media | 🔴 | [entities-and-rules.md](../02-domain/entities-and-rules.md), HU-CUS-003 |
| <a id="q-071"></a>Q-071 | ¿Cuántas solicitudes puede cancelar un cliente en un día antes de esperar hasta el siguiente para enviar otra? | 3 por cuenta, configurable. Cancelar no tiene sanción | v0.2 | Media | 🟡 | [quote-request.md](../12-ux-ui/quote-request.md#s3-cancelar), [RNF-CON-05](../04-requirements/non-functional.md) |
| <a id="q-072"></a>Q-072 | ¿El asesor puede corregir los precios de una cotización ya enviada al cliente? | No: el cliente la devuelve al carrito o la cancela y envía otra | v0.2 | Media | 🟡 | [quote-pricing.md](../12-ux-ui/quote-pricing.md#p3-poner-precios) |
| <a id="q-073"></a>Q-073 | Cuando el cliente confirma un pedido, ¿quién lo pasa al ERP para facturarlo y despacharlo, y cómo se entera? ¿Qué se hace con un pedido por transferencia que nunca se paga? | El asesor que la cotizó recibe el aviso y lo digita en el ERP, como hoy. El pedido sin pagar lo resuelve él con el cliente, hasta que llegue la cancelación de pedidos | v0.2 | Alta | 🟡 | [quote-confirm.md](../12-ux-ui/quote-confirm.md#c4-lo-que-ve-el-asesor), HU-QUO-010 |
| <a id="q-019"></a>Q-019 | ¿El asesor atiende cotizaciones y chat desde la web, la app o ambas? | Panel web | v0.4 | Media | 🔴 | [ADR-013](../05-architecture/decisions/ADR-013-frontend.md), [overview.md](../05-architecture/overview.md#decisiones-pendientes) |
| <a id="q-020"></a>Q-020 | ¿Qué canales de cliente existen (tienda, minimercado…)? ¿Un cliente inactivo puede cotizar? | **Canales (7 dic):** salen de la columna Canal del maestro de clientes del ERP; si llega uno nuevo, se crea ([erp-reports.md](../06-data/erp-reports.md)). Un inactivo no puede cotizar (por confirmar) | v0.1 | Baja | 🟡 | [06-customers.dbml](../06-data/models/06-customers.dbml) |
| <a id="q-021"></a>Q-021 | ¿Qué tiempo de respuesta puede prometer el equipo comercial en pantalla? ¿Para quién es la página de inicio: el cliente nuevo o el tendero que vuelve? | "En horario hábil" | v0.2 | Baja | 🔴 | [prototype-to-platform.md](../12-ux-ui/prototype-to-platform.md#pendientes-que-vienen-de-la-crítica) |
| <a id="q-062"></a>Q-062 | Las cerca de 100.000 cotizaciones del año, ¿son pedidos tomados en la visita? ¿Qué parte se espera que pase por la plataforma? ¿El asesor también la usa en la visita? | La plataforma complementa la visita | v0.2 | Alta | 🔴 | [problem-framing.md](../03-product/problem-framing.md#7-riesgos-de-la-hipótesis) |
| <a id="q-063"></a>Q-063 | Con cientos de cotizaciones al día, ¿se sugieren los precios desde una lista del ERP para que el asesor no los escriba uno por uno? | Precio a mano en cada cotización | v0.2 | Alta | 🔴 | [problem-framing.md](../03-product/problem-framing.md#7-riesgos-de-la-hipótesis), [entities-and-rules.md](../02-domain/entities-and-rules.md#reglas-1), [quote-pricing.md](../12-ux-ui/quote-pricing.md) |
| <a id="q-064"></a>Q-064 | ¿Cómo se arma hoy una cotización y cómo le llega al cliente? | Por confirmar con comercial | v0.2 | Media | 🔴 | [problem-framing.md](../03-product/problem-framing.md#asesor-comercial) |
| <a id="q-022"></a>Q-022 | ¿El amarillo del prototipo se aprueba solo para el contador del carrito? | Verde para acciones; amarillo solo en el contador | v0.1 | Baja | 🟡 | [design-system.md](../12-ux-ui/design-system.md#estados) |

## Mercadeo

| ID | Pregunta | Hoy | Bloquea | Prioridad | Estado | Dónde aparece |
|----|----------|-----|:-------:|:---------:|:------:|---------------|
| <a id="q-025"></a>Q-025 | ¿Estadísticas, viáticos, avisos a asesores e informe del prototipo entran en la fase 2? | Fuera | v0.4 | Media | 🔴 | [entities-and-rules.md](../02-domain/entities-and-rules.md), [08-merchandising.dbml](../06-data/models/08-merchandising.dbml) |
| <a id="q-026"></a>Q-026 | ¿Para qué exactamente se usan las ventas del ERP en las rutas? ¿Qué hace el mercaderista en una visita? | Para armar rutas; la visita se registra en papel | v0.4 | Media | 🔴 | [domain-map.md](../02-domain/domain-map.md), [glossary.md](../01-context/glossary.md) |
| <a id="q-027"></a>Q-027 | ¿La ruta del día debe verse sin internet? ¿Cómo se agrupan las secciones de mercadeo? | Muestra la última descargada; cuatro grupos | v0.4 | Baja | 🟡 | [navigation-map.md](../12-ux-ui/navigation-map.md#app-de-campo) |
| <a id="q-028"></a>Q-028 | ¿Qué se hace con los clientes y rutas cuando un municipio cambia de agencia? ¿Cada municipio lo atiende una sola agencia? | Una sola agencia; revisión manual | v0.4 | Baja | 🔴 | [04-locations.dbml](../06-data/models/04-locations.dbml), [domain-events.md](../02-domain/domain-events.md) |

## ERP (sistemas o proveedor del ERP)

| ID | Pregunta | Hoy | Bloquea | Prioridad | Estado | Dónde aparece |
|----|----------|-----|:-------:|:---------:|:------:|---------------|
| <a id="q-030"></a>Q-030 | ¿Qué permite el ERP: solo exportar reportes, o tiene API, base de datos de consulta o avisos (webhooks)? | Se suben reportes a mano. Lo visto hasta ahora: el ERP exporta reportes en Excel (.xlsx) y no se conoce API ni avisos; falta confirmarlo con el proveedor | v0.1 | Alta | 🟡 | [erp-reports.md](../06-data/erp-reports.md), [scope.md](../01-context/scope.md), [11-erp-integration.dbml](../06-data/models/11-erp-integration.dbml), [seq-erp-import](../08-uml/diagrams/seq-erp-import.md) |
| <a id="q-070"></a>Q-070 | ¿Qué trae la columna **Asesor Principal** del maestro de clientes: un código, un nombre o los dos? ¿Cómo se une con la cuenta de esa persona en la plataforma? ¿El mercaderista de la base de mercadeo tiene código? | Propuesta: el administrador anota en cada cuenta interna su código del ERP, y la importación del maestro guarda el asesor de cada cliente; el mercaderista llega con la base de mercadeo (v0.4) | v0.2 | Alta | 🟡 | [erp-reports.md](../06-data/erp-reports.md), HU-CUS-004 |
| <a id="q-031"></a>Q-031 | ¿Qué stock manda, el del ERP o el de la plataforma? ¿Cada cuánto se actualiza? | Tres caminos posibles en el modelo. **Decidido (12 dic):** el stock es por agencia y cada una despacha solo lo suyo. Falta cuál manda y cada cuánto; hace falta antes del piloto | v0.2 | Alta | 🔴 | [05-catalog.dbml](../06-data/models/05-catalog.dbml), [domain-events.md](../02-domain/domain-events.md) |
| <a id="q-032"></a>Q-032 | ¿El pedido confirmado se crea también en el ERP? ¿Cómo? | Se queda en la plataforma | v0.6 | Media | 🔴 | [domain-events.md](../02-domain/domain-events.md), [c4-modules](../08-uml/diagrams/c4-modules.md) |
| <a id="q-033"></a>Q-033 | ¿De dónde sale el nombre comercial de cada producto? ¿El ERP exporta un maestro de productos? | Se asigna en la plataforma | v0.1 | Alta | 🔴 | [scope.md](../01-context/scope.md), [traceability-matrix.md](../04-requirements/traceability-matrix.md) |
| <a id="q-034"></a>Q-034 | ¿El código del aliado sale del ERP? | Se escribe a mano. Que un proveedor de compras no es un aliado se confirma en [Q-046](#q-046) | v0.3 | Baja | 🔴 | [05-catalog.dbml](../06-data/models/05-catalog.dbml), [09-purchasing.dbml](../06-data/models/09-purchasing.dbml) |
| <a id="q-035"></a>Q-035 | ¿En qué formato exporta el ERP (CSV, Excel) y con qué columnas? ¿Qué errores invalidan un archivo completo? | **Respondida en parte (7 dic), con las exportaciones del ERP:** Excel (`.xlsx`), leído con fastexcel-reader ([ADR-020](../05-architecture/decisions/ADR-020-excel-reports-fastexcel.md)). Las columnas del maestro de clientes y del inventario están en [erp-reports.md](../06-data/erp-reports.md). Propuesta: se rechaza todo el archivo si no se puede leer, no tiene filas o le falta una columna obligatoria; lo demás es por fila. Falta el inventario | v0.1 | Alta | 🟡 | [02-storage.dbml](../06-data/models/02-storage.dbml), [seq-erp-import](../08-uml/diagrams/seq-erp-import.md), [erp-reports.md](../06-data/erp-reports.md) |

## Compras, tesorería y atención al cliente

| ID | Pregunta | Hoy | Bloquea | Prioridad | Estado | Dónde aparece |
|----|----------|-----|:-------:|:---------:|:------:|---------------|
| <a id="q-040"></a>Q-040 | ¿Cuándo y quién archiva una orden pagada? | Sin regla | v0.3 | Baja | 🔴 | [state-purchase-order](../08-uml/diagrams/state-purchase-order.md) |
| <a id="q-041"></a>Q-041 | Un aprobador que entra con Google: ¿debe tener contraseña para firmar, o vuelve a entrar con Google? | Sin decidir | v0.3 | Media | 🔴 | [authentication.md](../07-api/authentication.md#reautenticación-para-firmar) |
| <a id="q-042"></a>Q-042 | ¿Quién reenvía un correo fallido a tesorería? | El administrador | v0.3 | Baja | 🟡 | [runbooks.md](../13-operations/runbooks.md#los-correos-no-salen) |
| <a id="q-043"></a>Q-043 | ¿Qué estados tiene una PQRSF y qué plazos de respuesta por tipo? ¿Formato del número de radicado? | Recibida, en trámite, respondida, cerrada; `PQR-2026-000001` | v0.5 | Media | 🟡 | [state-pqrsf](../08-uml/diagrams/state-pqrsf.md), [10-customer-service.dbml](../06-data/models/10-customer-service.dbml) |
| <a id="q-044"></a>Q-044 | ¿Cuántas PQRSF y postulaciones puede enviar un usuario por periodo? ¿Qué relaciones con la empresa se ofrecen? ¿Cuánto se guardan los mensajes de contacto? | Ejemplo: 3 postulaciones al mes | v0.5 | Baja | 🔴 | [10-customer-service.dbml](../06-data/models/10-customer-service.dbml) |
| <a id="q-046"></a>Q-046 | ¿Las órdenes que se firman son solo gastos de la empresa (servicios, insumos, arreglos) y la compra de la mercancía para revender sigue por fuera, en el ERP? ¿Qué cargo las firma hoy? | Solo gastos; Compras no toca el catálogo ni el stock; el aprobador es una función sin rol ([Q-002](#q-002)). Las categorías de las 1.180 órdenes de la [versión local](../01-context/local-purchase-orders.md) lo respaldan | v0.3 | Media | 🟡 | [entities-and-rules.md](../02-domain/entities-and-rules.md#compras-purchasing), [domain-map.md](../02-domain/domain-map.md), [09-purchasing.dbml](../06-data/models/09-purchasing.dbml), [glossary.md](../01-context/glossary.md) |
| <a id="q-047"></a>Q-047 | La versión local firma con una imagen dibujada. ¿Se mantiene la firma dibujada o se pasa a la aprobación electrónica sin imagen del ADR-015? | Aprobación sin imagen; las firmas ya hechas se conservan | v0.3 | Media | 🟡 | [local-purchase-orders.md](../01-context/local-purchase-orders.md), [ADR-015](../05-architecture/decisions/ADR-015-electronic-approval.md) |
| <a id="q-048"></a>Q-048 | El número de la orden es un consecutivo por año que sigue el del PowerPoint. ¿Se escribe con cuatro dígitos (AB-26-0012), como dice el modelo, o sin ceros, como la versión local (AB-26-12)? ¿Reinicia en 1 cada enero? | Cuatro dígitos y reinicio cada año | v0.3 | Media | 🔴 | [local-purchase-orders.md](../01-context/local-purchase-orders.md), [09-purchasing.dbml](../06-data/models/09-purchasing.dbml) |
| <a id="q-049"></a>Q-049 | ¿Se mantiene un rol de Soporte que corrige datos, quita firmas y cambia estados con un motivo? ¿Quién lo tiene? | La orden firmada no se edita: se anula y se crea otra | v0.3 | Media | 🔴 | [local-purchase-orders.md](../01-context/local-purchase-orders.md), [entities-and-rules.md](../02-domain/entities-and-rules.md#compras-purchasing) |
| <a id="q-045"></a>Q-045 | ¿Qué avisos van también por correo? | Sugerencia en el modelo | v0.2 | Media | 🟡 | [03-notifications.dbml](../06-data/models/03-notifications.dbml), HU-NOT-001 |
| <a id="q-066"></a>Q-066 | ¿Qué número de WhatsApp atiende a los clientes y quién responde? ¿Es el celular de servicio al cliente de la web? | Botón listo y apagado hasta tener el número | v0.1 | Media | 🔴 | [public-site.md](../12-ux-ui/public-site.md#whatsapp) |

## Legal y protección de datos

| ID | Pregunta | Hoy | Bloquea | Prioridad | Estado | Dónde aparece |
|----|----------|-----|:-------:|:---------:|:------:|---------------|
| <a id="q-050"></a>Q-050 | ¿Cuál es el texto de la política de tratamiento de datos y quién responde por ella en la empresa? ¿Una versión nueva obliga a aceptar otra vez? | El jefe inmediato aprobó el texto de las políticas que ya publica el sitio; falta confirmar quién responde por ellas (representante legal y encargado de las bases de datos). Una versión nueva obliga a aceptar otra vez | v0.1 | Alta | 🟡 | [security-rules.md](../00-governance/security-rules.md), [01-security.dbml](../06-data/models/01-security.dbml) |
| <a id="q-051"></a>Q-051 | ¿Qué datos se conservan cuando un cliente pide suprimir los suyos? ¿Qué obliga a guardar la contabilidad? | Se conserva el registro | v0.2 | Media | 🔴 | [06-customers.dbml](../06-data/models/06-customers.dbml), [07-quotes.dbml](../06-data/models/07-quotes.dbml) |
| <a id="q-052"></a>Q-052 | ¿Desde cuándo cuentan los 15 días hábiles para reportar un incidente a la SIC? ¿Qué obligaciones del Registro Nacional de Bases de Datos aplican? | 15 días hábiles desde que se detecta | v0.2 | Media | 🟡 | [incident-management.md](../13-operations/incident-management.md#datos-personales-expuestos) |
| <a id="q-053"></a>Q-053 | ¿La aprobación electrónica de órdenes cumple lo que la empresa necesita frente a la Ley 527 de 1999? | Sí, según el ADR | v0.3 | Media | 🟡 | [ADR-015](../05-architecture/decisions/ADR-015-electronic-approval.md) |

## Técnico (equipo)

Las decide el equipo; están en el [backlog técnico](./technical-backlog.md#decisiones-técnicas-pendientes) para no duplicarlas aquí.

---

## Respondidas

Cuando una pregunta se responde, pasa aquí con la fecha, la respuesta y el documento que se actualizó.

| ID | Respuesta | Fecha | Actualizado en |
|----|-----------|-------|----------------|
| — | — | — | — |
