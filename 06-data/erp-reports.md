# Reportes del ERP

> Qué columnas de cada reporte del ERP lee la plataforma, a dónde van y qué pasa si vienen mal. Solo `erp_integration` conoce este formato ([11-erp-integration.dbml](./models/11-erp-integration.dbml)); los demás módulos reciben los datos ya traducidos.
>
> Los reportes son Excel (`.xlsx`) y se leen con fastexcel-reader ([ADR-020](../05-architecture/decisions/ADR-020-excel-reports-fastexcel.md)). Aquí solo van los nombres de las columnas, nunca datos reales: las pruebas usan archivos ficticios con las mismas columnas.

---

## Cómo se lee un reporte

- **Hoja y encabezados:** se lee la primera hoja. La primera fila son los encabezados, y se reconocen por su nombre sin tildes, sin mayúsculas y sin espacios de más; el orden no importa.
- **Columnas de más:** se ignoran. El ERP ya cambió las columnas de una exportación a otra.
- **Rechazo (`rejected`):** si el archivo no es un Excel que se pueda leer, si no tiene filas o si le falta alguna columna obligatoria, se rechaza y no cambia nada. El motivo nombra las columnas que faltan.
- **Error (`error`):** la fila no se carga y el resto sí.
- **Aviso (`warning`):** la fila se carga, pero algo no cuadra.
- **Inconsistencias:** cada una guarda el número de fila, la columna y qué pasó, sin copiar los datos de la fila.
- **Transacción:** todo se carga en una sola transacción. Si falla a mitad de camino (`failed`), no cambia nada.
- **Tope:** hasta 50.000 filas por reporte (propuesta); si pasa, se rechaza.

---

## Maestro de clientes (`customers_master`)

Una fila por cliente del ERP. Cada sucursal de un negocio es un cliente aparte, con su propio código y el mismo NIT.

### Columnas que se cargan

| Columna del ERP | Va a `customers.customer` | Si viene mal |
|-----------------|---------------------------|--------------|
| Código | `erp_code`: con él se crea o se actualiza el cliente | Error si viene vacío. Si se repite en el archivo, la segunda fila es error |
| Nombre Común | `business_name` | Error si viene vacío |
| Identificación | `tax_id` | Aviso si viene vacía: se carga sin documento |
| Agencia | `agency_id`: el nombre se cruza, sin tildes ni mayúsculas, con las agencias de `locations` | Error si no hay una agencia con ese nombre |
| Ciudad y Departamento | `municipality_id`: se cruzan con los municipios del DANE | Aviso si no se encuentra: se carga sin municipio |
| Dirección | `address` | — |
| Barrio | `zone` | — |
| Latitud y Longitud | `latitude`, `longitude` | Aviso si vienen vacías, en cero o fuera de Colombia: se carga sin ubicación |
| Canal | `sales_channel_id`: si el canal es nuevo, se crea con ese nombre | — |
| Estado | `is_active`: activo o inactivo. Al pasar a inactivo se guarda `deactivated_at` | Error si trae otro valor |

### Columnas que no se cargan

| Columnas | Por qué |
|----------|---------|
| Contacto, Teléfono | Datos personales que la plataforma no usa: el teléfono y el correo los da el cliente en su registro |
| Razón Social, Tipo Documento | El revisor los ve en el registro del cliente; del ERP no hacen falta todavía |
| Asesor Principal | La cartera del asesor, para "Mis clientes" (HU-CUS-004); se cargará cuando se sepa cómo unirlo con la cuenta ([Q-070](../15-project-control/open-questions.md#q-070)) |
| Zona, Zona Alternativa, Zona Distribución, Macrozona | Para mercadeo y rutas (v0.4) |
| Lista Precios, Cupo, Forma Pago, Vencimiento | Para cotizaciones y cartera (v0.2) |
| Fecha Última Venta, Valor Última Venta | Mercadeo usará el reporte de ventas ([Q-026](../15-project-control/open-questions.md#q-026)) |
| Las demás (Segmento, Fidelización, AppMovil, Página Web, Aniversario, Fecha Creación, Otro, Código Integración) | No se usan |

### La plataforma como fuente

El cliente registra su negocio desde cero, y la plataforma contrasta esos datos con los del ERP. Cartera carga los cambios en el ERP con la lista de cambios (`customers.erp_change`, [Q-055](../15-project-control/open-questions.md#q-055)). Por eso, al importar:

| Cliente | Qué hace la importación |
|---------|-------------------------|
| **Sin registro aprobado** | Carga todo lo de la tabla de arriba |
| **Unido a un registro aprobado** | Del ERP toma el código, el nombre, el documento, la agencia, el municipio, el canal y el estado. **No pisa** la dirección, el barrio ni la ubicación: ahí manda el registro |
| **Unido a un registro y el ERP trae otra dirección u otra ubicación** | Si no tiene un cambio pendiente, crea uno nuevo (`data_update`) con lo del ERP y lo del registro, y deja un aviso: el ERP sigue sin actualizarse |
| **El revisor decidió no llevar ese dato al ERP** (HU-CUS-005) | No crea el cambio ni deja el aviso: la diferencia es a propósito |
| **Su sucursal está deshabilitada** (HU-CUS-007) | Carga lo de siempre, pero la sucursal sigue deshabilitada |
| **De la plataforma que no viene en el archivo** | No se desactiva. Queda un aviso de todo el archivo con cuántos son |

- **Ubicación:** se compara con 4 decimales, unos 11 metros.
- **Dirección:** se compara sin mayúsculas ni espacios de más.
- **Un cliente inactivo en el ERP** queda inactivo, tenga o no registro: el estado, el código y la agencia siempre son los del ERP.

---

## Inventario a la fecha (`stock`)

Por confirmar en la siguiente tajada de HU-ERP-001. Columnas que trae: Agencia, Marca, Proveedor, Estado, EAN, Código Artículo, Artículo, Embalaje, Línea, Categoría, Segmento, Peso, costo Actual, Inventario, Costo Inventario y Cajas.

Pendiente de decidir:
- **Líneas:** el ERP trae 8 líneas y el catálogo tiene 3 (`catalog.product_line`).
- **Cajas:** vienen con decimales y `boxes_in_stock` es entero.
- **Costos:** no se cargan; no son para el cliente.
- **Agencias:** el stock se guarda por agencia, porque cada una despacha solo lo suyo ([cart.md](../12-ux-ui/cart.md)). El archivo trae una sola agencia, y falta saber si se puede exportar todo junto ([Q-031](../15-project-control/open-questions.md#q-031)).
