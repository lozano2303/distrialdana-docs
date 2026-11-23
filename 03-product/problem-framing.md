# Definición del problema — Plataforma Distrialdana

> Qué problema tiene hoy cada área, cuánto le cuesta y qué hipótesis de solución se propone. Antes de discutir pantallas o tecnología, todos deben estar de acuerdo en esto.
>
> **Fuentes:** lo que conoce de la operación quien desarrolla, el prototipo de la fase 1 y su crítica de diseño. Es una primera versión: lo que no está confirmado por cada área va marcado **(por confirmar)**, y se valida con la gerencia ([Q-001](../15-project-control/open-questions.md#q-001)).

---

## 1. El problema en una oración

**Distrialdana**, que abastece tiendas en cuatro departamentos, **maneja a mano** la venta, las rutas de mercadeo y las órdenes de compra: el catálogo se muestra en presentaciones, las rutas se arman en hojas de cálculo con los festivos contados a mano y las órdenes se imprimen y se firman en papel. Eso **consume horas del personal, pierde información** y deja al tendero **sin forma de pedir entre una visita y otra**.

---

## 2. El volumen

| Dato | Valor aproximado | Fuente |
|------|------------------|--------|
| Cotizaciones en el año | Del orden de **100.000** entre enero y noviembre de 2026 | Lo que vio quien desarrolla; aproximado (por confirmar el dato exacto y qué cuenta como cotización) |
| Por día hábil | Unas **350 a 450**, según se cuenten 5 o 6 días a la semana | Cálculo sobre la cifra anterior |
| Clientes activos | Del orden de **12.000** | [performance-testing.md](../11-quality/performance-testing.md#supuestos-de-uso) |
| Agencias | 4 | [overview.md](../01-context/overview.md) |

Con ese volumen, cada minuto que se ahorra por cotización son **cientos de horas al año**.

---

## 3. Cómo se trabaja hoy, por área

### Tendero (cliente)

| Campo | Hoy |
|-------|-----|
| **Cómo pide** | En la **visita del asesor**: el asesor le muestra los productos y le toma el pedido |
| **Cómo sabe qué hay** | Por lo que le muestra el asesor en la visita |
| **Dolor** | Si necesita algo **entre una visita y otra**, no tiene un canal claro: espera la siguiente visita, llama o escribe, sin ver qué hay disponible (por confirmar con tenderos) |

> **Cuando** se me acaba un producto antes de la próxima visita,
> **quiero** ver qué hay, armar mi pedido desde el celular y saber cuándo me responden,
> **para** no quedarme sin mercancía ni depender de que me contesten el teléfono.

### Asesor comercial

| Campo | Hoy |
|-------|-----|
| **Catálogo** | Una **presentación (PowerPoint) en la tablet** |
| **Cotización** | Cómo se arma y se le envía al cliente: **por confirmar** con el equipo comercial |
| **Dolor** | La presentación se desactualiza, no busca, no muestra lo disponible y no funciona como catálogo; cada cambio de productos es rehacer el archivo (por confirmar con asesores) |

> **Cuando** estoy en la visita,
> **quiero** buscar cualquier producto en segundos, mostrarlo bien aunque no haya señal,
> **para** vender más en el tiempo de la visita.

### Coordinación de mercadeo

| Campo | Hoy |
|-------|-----|
| **Rutas y planillas** | En **hojas de cálculo**, armadas **a mano** por la coordinación |
| **Festivos** | Se cuentan **a mano** al armar el calendario |
| **Dolor** | **Se demora** y **a veces se pierde información** entre versiones de los archivos |

> **Cuando** armo las rutas del mes,
> **quiero** que la semana del ciclo, los festivos y las ausencias se calculen solos,
> **para** dedicar el tiempo a revisar las rutas, no a copiarlas.

### Compras y tesorería

| Campo | Hoy |
|-------|-----|
| **Órdenes de compra** | Se hacían en **presentaciones (PowerPoint)**, se **imprimían** y se **firmaban a mano**. Desde noviembre de 2026 se hacen y se firman en una [versión local](../01-context/local-purchase-orders.md) en un computador de la oficina, con las 1.180 órdenes del PowerPoint como histórico |
| **Seguimiento** | A mano: qué está firmado, recibido o pagado; recurrentes mes a mes |
| **Tesorería** | Recibe las órdenes en papel (por confirmar el recorrido exacto) |
| **Dolor** | Tiempo de impresión y firma, órdenes que se pierden o se atrasan, sin forma rápida de saber el estado ni de verificar que una orden no cambió después de firmada. La versión local resuelve el día a día, pero depende de un solo computador, la firma es una imagen y tesorería no recibe nada por correo |

### Atención al cliente y recursos humanos

| Campo | Hoy |
|-------|-----|
| **PQRSF, hojas de vida y contacto** | El sitio web actual es informativo; sus formularios **no tienen un proceso real detrás**: no hay registro ni respuesta |
| **Dolor** | Una queja o una postulación por la web puede no llegar a nadie; no hay evidencia de que se atendió, y la ley de protección de datos exige cuidar esos datos |

---

## 4. Qué se pierde hoy

| Pérdida | Dónde |
|---------|-------|
| **Horas del personal** en trabajo repetitivo | Rutas y festivos, órdenes en presentaciones, rehacer el catálogo |
| **Información** | Versiones de hojas de cálculo; órdenes impresas |
| **Ventas** | Pedidos que el tendero no hace entre visitas (por confirmar cuántos) |
| **Control** | Estado de las órdenes y de las cotizaciones sin un registro único |
| **Cumplimiento** | PQRSF sin registro ni respuesta; datos personales sin un proceso |

---

## 5. Hipótesis de solución

| Si… | Entonces… | Se comprueba con |
|-----|-----------|------------------|
| El tendero puede armar su pedido en el celular con el stock a la vista | Pide también entre visitas, y el asesor recibe la solicitud ordenada | % de cotizaciones por la plataforma en el piloto |
| El asesor tiene un catálogo que busca y funciona sin señal | Muestra más productos en la visita | Uso del catálogo de la app |
| Las rutas, el calendario y los festivos se calculan solos | La coordinación arma el mes en mucho menos tiempo y sin perder datos | Tiempo para armar el mes, antes y después |
| Las órdenes se firman electrónicamente y le llegan a tesorería al instante | Se firman el mismo día, sin papel, con verificación | Tiempo entre crear y aprobar una orden |
| Las PQRSF y postulaciones quedan registradas y asignadas | Todas tienen respuesta y evidencia | % de PQRSF respondidas |

---

## 6. Métrica principal (North Star)

**Porcentaje de las cotizaciones que pasan por la plataforma.**

- Es la misma que decide si el piloto se amplía a todas las agencias (70 % o más en la agencia piloto, [training-plan.md](../14-training/training-plan.md#para-pasar-a-todas-las-agencias)).
- Resume el valor para el tendero (pide más fácil), para el asesor (recibe ordenado) y para la empresa (registro único).
- Las demás métricas están en [vision.md](./vision.md#indicadores-de-éxito).

---

## 7. Riesgos de la hipótesis

| Riesgo | Por qué importa | Qué se hace |
|--------|-----------------|-------------|
| **Carga del asesor:** con cientos de cotizaciones al día, poner el precio a mano en cada una puede ser más trabajo, no menos | El precio lo pone el asesor en cada cotización ([entities-and-rules.md](../02-domain/entities-and-rules.md#reglas-1)) | Medirlo en el piloto. Si pesa, sugerir precios desde una lista del ERP ([Q-063](../15-project-control/open-questions.md#q-063)) |
| **La plataforma no reemplaza la visita**, la complementa | Hoy la venta pasa en la visita | El asesor también puede usar la plataforma en la visita; el canal del tendero es adicional ([Q-062](../15-project-control/open-questions.md#q-062)) |
| Los tenderos no la adoptan | Sin uso no hay valor | Piloto, asesor que enseña, videos cortos ([R-005](../15-project-control/risks.md#r-005)) |
| El stock no es real | Una reserva sobre lo que no hay rompe la confianza | [R-003](../15-project-control/risks.md#r-003) |

---

## 8. Lo que no resuelve

- **No reemplaza el ERP:** la facturación, el inventario y la contabilidad siguen ahí ([scope.md](../01-context/scope.md#fuera-de-alcance)).
- **No reemplaza al asesor ni la visita:** le da herramientas.
- **No cobra en línea** mientras no se decida ([Q-013](../15-project-control/open-questions.md#q-013)).
- **No resuelve la logística de entrega:** registra el estado del pedido, no planea las rutas de los camiones.
