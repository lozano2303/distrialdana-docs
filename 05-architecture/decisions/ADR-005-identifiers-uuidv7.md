# ADR-005 — UUID v7 para lo expuesto, `bigint` para lo interno

- **Fecha:** 2026-11-19
- **Estado:** Aceptada
- **Autor:** Cristofer Lozano

---

## Contexto

Algunas entidades aparecen en la API y en las direcciones web (usuarios, clientes, cotizaciones, pedidos, órdenes de compra). Otras solo existen por dentro (historiales, registros, tokens, catálogos de valores). Un número consecutivo en una URL deja adivinar cuántos registros hay y probar los de otros.

---

## Decisión

**Decidimos:**
- **UUID v7** (`default uuidv7()`) para las entidades que se exponen en la API o en URLs: `app_user` y, después, clientes, cotizaciones, pedidos y órdenes de compra.
- **`bigint` identity** para las tablas internas: historiales, registros, tokens y catálogos de valores.

**Por qué:** UUID v7 no se puede adivinar y, al estar ordenado por tiempo, no fragmenta los índices como UUID v4. Para lo interno, `bigint` es más liviano y suficiente.

Los números que ve el usuario (número de cotización, de pedido, código de la orden) son otro dato, aparte del identificador.

---

## Alternativas evaluadas

| Alternativa | A favor | En contra | Por qué no |
|-------------|---------|-----------|------------|
| UUID v7 expuesto + `bigint` interno | Seguro en URLs; índices ordenados; liviano por dentro | Dos tipos de llave en el modelo | — (elegida) |
| Solo `bigint` | Simple y liviano | Se puede adivinar en las URLs | Expone el volumen y facilita probar registros ajenos |
| Solo UUID v4 | No se puede adivinar | Fragmenta los índices | UUID v7 resuelve lo mismo sin ese costo |

---

## Consecuencias

**Positivas:**
- Las URLs no revelan cuántos registros hay.

**Negativas o costos:**
- Hay que decidir en cada tabla nueva si es expuesta o interna.

**Documentos afectados:**
- Modelo de datos (`06-data`).
