# ADR-020 — Leer los reportes del ERP con fastexcel-reader

- **Fecha:** 2026-12-07
- **Estado:** Aceptada
- **Autor:** Cristofer Lozano

---

## Contexto

El ERP exporta sus reportes en Excel (`.xlsx`), no en CSV ([Q-035](../../15-project-control/open-questions.md#q-035)). El worker los lee para cargar el maestro de clientes y, después, el inventario (HU-ERP-001).

Los archivos reales:
- **Maestro de clientes:** unas 15.000 filas y 35 columnas, unos 3 MB.
- **Inventario por agencia:** unas 3.000 filas y 16 columnas.
- **Base de mercadeo:** hay otra exportación de unos 25 MB.

Restricciones:
- El worker corre en el mismo VPS que la API y la base de datos ([ADR-014](./ADR-014-infrastructure.md)). Leer un reporte no puede llevarse la memoria del resto.
- Solo se leen valores. No hace falta escribir Excel, ni leer fórmulas, estilos o gráficos.
- Un `.xlsx` es un ZIP con XML por dentro. Leerlo tiene que ser seguro frente a un archivo armado para gastar memoria o para leer entidades externas (XXE).

---

## Decisión

**Decidimos:** leer los reportes con **fastexcel-reader** (`org.dhatim:fastexcel-reader`). Las pruebas generan los Excel ficticios con **fastexcel** (`org.dhatim:fastexcel`), solo en el alcance de pruebas.

**Por qué:** lee la hoja fila por fila (StAX), sin cargar el libro completo en memoria. Su API es corta (`ReadableWorkbook`, `Sheet.openStream()`, `Row.getCellAsString`) y no trae nada más de lo que se usa.

**Cómo se usa:**
- La lectura vive solo en `erp_integration`, la capa anticorrupción. Ningún otro módulo ve la librería ni las columnas del ERP.
- Se lee la primera hoja. La primera fila son los encabezados, que se reconocen por su nombre sin tildes ni mayúsculas, no por su posición.
- Los tamaños los limita storage antes de leer nada: 20 MB por archivo (TD-013). El worker también corta si el reporte pasa de un tope de filas.

---

## Alternativas evaluadas

| Alternativa | A favor | En contra | Por qué no |
|-------------|---------|-----------|------------|
| **fastexcel-reader** | Lee por partes con poca memoria; pocas dependencias; API corta; el mismo proyecto tiene el escritor para las pruebas | Menos conocida que POI; no lee `.xls` (Excel viejo) ni fórmulas sin calcular | — (elegida) |
| **Apache POI (`XSSFWorkbook`)** | La más conocida; lee y escribe casi todo | Carga el libro completo en memoria: varias veces el tamaño del archivo. Muchas dependencias | Gasta demasiada memoria en el VPS para lo que se necesita |
| **Apache POI (lectura por eventos SAX)** | Poca memoria | API larga y de bajo nivel; las mismas dependencias de POI | Mucho código para leer valores |
| **Pedir CSV al ERP** | Sin librería | El ERP de la empresa exporta en Excel; quien sube el reporte tendría que convertirlo a mano, con riesgo de dañar códigos y tildes | Agrega un paso manual propenso a errores |

---

## Consecuencias

**Positivas:**
- La memoria del worker no crece con el tamaño del reporte.
- Las pruebas arman sus propios Excel con las mismas columnas y datos ficticios. Ningún archivo real entra al repositorio.

**Negativas o costos:**
- Si el ERP exporta en `.xls`, este lector no sirve. Hoy exporta `.xlsx`.
- Los códigos que el ERP guarda como número llegan como número: se leen como texto sin el `.0` y sin notación científica.

**Documentos afectados:**
- [tools.md](../../00-governance/tools.md)
- [11-erp-integration.dbml](../../06-data/models/11-erp-integration.dbml)
- [erp-reports.md](../../06-data/erp-reports.md)
