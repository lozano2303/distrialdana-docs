# Versión local de las órdenes de compra

> Lo que ya está funcionando hoy en la oficina para las órdenes de compra, en qué se diferencia del diseño de la fase 2 y qué hay que hacer con ella cuando llegue el módulo de Compras.
>
> **Estado:** en uso en la oficina desde noviembre de 2026. Se separó del prototipo de la fase 1 porque la empresa quería usar las órdenes de compra ya, en local.

---

## Qué es

Es una aplicación web pequeña que corre en **un computador de la oficina**. Los demás equipos entran por la red local.

| Pieza | Cómo está hecha |
|-------|-----------------|
| Servidor | Un script de PowerShell 5.1, el que ya trae Windows. No hay que instalar nada: se arranca con doble clic |
| Página | HTML, CSS y JavaScript, con los mismos estilos del prototipo de la fase 1 |
| Datos | Archivos JSON en ese computador. No se sube nada a internet |
| Ingreso | Un PIN por persona, guardado en un archivo de configuración. Con 5 intentos fallidos el usuario queda bloqueado 5 minutos |
| Red | HTTP en un puerto de la red local, con una regla del firewall solo para redes privadas |
| Respaldo | Una copia diaria del estado en el mismo computador. Para sacarla de ahí, alguien copia la carpeta de datos a una USB |
| Registro | Un log de todo lo que pasa (ingresos, órdenes, cambios) y otro de errores del servidor y de las páginas |

---

## Qué hace

| Función | Detalle |
|---------|---------|
| Crear órdenes | Proveedor, categoría, productos o servicios con su IVA (19 %, 5 %, incluido, más IVA, exento o neto), agencia, forma de pago y periodicidad |
| Número de la orden | Lo pone el servidor al guardar, uno a la vez y sin repetirse. Es un **consecutivo por año que sigue el de las órdenes que se hacían en PowerPoint** (la primera de 2026 fue la 1). Código: iniciales de quien la elabora, año en dos dígitos y número sin ceros a la izquierda |
| Firmar | Una o varias órdenes a la vez, con la **firma dibujada** con el dedo o el mouse. La firma se guarda para usarla en las siguientes |
| Recurrentes | Se marca cada mes que se aprueba |
| Lápiz | Anotaciones a mano sobre la orden, que se pueden incluir o no al imprimir |
| Estados | Pendiente de firma, aprobada, recibida, pagada, archivada y anulada |
| Imprimir | Solo el original, o el original y la copia para el proveedor |
| Consultar | Todas las órdenes con filtros, historial de cada una, directorio de proveedores y exportar a CSV |
| Histórico | Trae como solo lectura las **1.180 órdenes** que estaban en PowerPoint. Sus categorías (vehículos, alimentación y viajes, papelería, tecnología, arriendos, vigilancia…) confirman que son gastos de la empresa ([Q-046](../15-project-control/open-questions.md#q-046)) |
| Soporte | Un usuario que no firma ni crea órdenes: corrige datos, quita firmas y cambia estados, siempre con un motivo que queda en el historial. Ve los reportes que mandan los usuarios y los errores |

### Quién usa qué

| Quién | Qué puede hacer |
|-------|-----------------|
| Administrador | Firma, marca los meses de las recurrentes, usa el lápiz, marca recibida y pagada, y anula |
| Quienes elaboran órdenes (tres personas) | Crean órdenes y anulan las suyas mientras esperan la firma |
| Soporte | Lo descrito arriba |

No hay un usuario de tesorería.

---

## Diferencias con el diseño de la fase 2

| Tema | Fase 2 (esta documentación) | Versión local | Qué se decide |
|------|-----------------------------|---------------|---------------|
| Firma | Aprobación electrónica sin imagen: se confirma la contraseña y se guarda la huella del contenido ([ADR-015](../05-architecture/decisions/ADR-015-electronic-approval.md)) | Firma dibujada, guardada como imagen y reutilizable | [Q-047](../15-project-control/open-questions.md#q-047) |
| Ingreso | Correo y contraseña, o Google ([ADR-006](../05-architecture/decisions/ADR-006-authentication.md)) | PIN por persona | Se queda como en la fase 2 |
| Número de la orden | Consecutivo por año, de cuatro dígitos ([09-purchasing.dbml](../06-data/models/09-purchasing.dbml)) | Consecutivo por año que sigue el del PowerPoint, sin ceros a la izquierda | [Q-048](../15-project-control/open-questions.md#q-048) |
| Roles | Aprobador, quien elabora y tesorería | Administrador, quienes elaboran y Soporte. Sin tesorería | [Q-049](../15-project-control/open-questions.md#q-049) |
| Correcciones | Una orden firmada no se edita | Soporte corrige datos y quita firmas con un motivo | [Q-049](../15-project-control/open-questions.md#q-049) |
| Correo a tesorería al firmar | Sí, con los PDF | No existe | Se queda como en la fase 2 |
| Datos | PostgreSQL en el servidor, con respaldos fuera del equipo ([backup-and-recovery.md](../13-operations/backup-and-recovery.md)) | Archivos JSON en un computador | Se migran ([Q-065](../15-project-control/open-questions.md#q-065)) |
| Lápiz | Anotaciones de texto | Dibujo a mano sobre la orden | Se revisa al construir la v0.3 |
| IVA | Si aplica, por confirmar en el modelo | Cada producto lleva su condición de IVA | La versión local ya muestra que sí aplica; se modela al construir la v0.3 |

---

## Qué pasa cuando llegue la fase 2

1. **Mientras tanto, se sigue usando.** La fase 2 no la reemplaza hasta la v0.3 ([roadmap.md](../15-project-control/roadmap.md#v03--compras)).
2. **Se aprende de su uso.** Lo que la gente pida o reporte en Soporte es la mejor fuente para ajustar las historias de Compras.
3. **Se migran sus datos.** El histórico del PowerPoint y todo lo creado en la versión local pasan a la base de la fase 2, con su número, sus estados y su historial.
4. **Las firmas ya hechas se conservan como evidencia.** Las órdenes firmadas antes de la migración quedan con su imagen de firma, marcadas como firmadas en la versión local. Las nuevas siguen la regla que se decida en [Q-047](../15-project-control/open-questions.md#q-047).
5. **Se apaga** cuando la v0.3 esté en producción y la migración esté comprobada.

Los riesgos de tenerla en uso mientras tanto están en [R-016](../15-project-control/risks.md#r-016).
