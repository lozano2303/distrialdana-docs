# Catálogo web como el prototipo — Plataforma Distrialdana

> Especificación de diseño de la entrega E de las pruebas E2E: la tarjeta de producto, la página del aliado, el detalle del producto y las tarjetas de las líneas en el inicio. Se aprueba antes de programar.
>
> **Estado:** aprobado (2026-12-10). Lo que sigue abierto va con "(por confirmar)".

---

## De dónde sale

- **Pruebas E2E del catálogo (parte 2):** la tarjeta muestra poca información (2.6) y las marcas deberían servir de filtro (2.3).
- **Comparación del prototipo con la web de hoy:** las capturas quedan fuera del repositorio porque muestran marcas y productos reales ([README](./README.md#decisiones-de-esta-sección)). Aquí van wireframes con datos ficticios.

| Pantalla | Prototipo | Web de hoy |
|----------|-----------|------------|
| Tarjeta de producto | Fondo verde claro detrás de la imagen, "N presentaciones" y categoría. Gira para mostrar las presentaciones (aquí no se adopta) | Imagen sobre blanco, nombre y marca. No muestra las miniaturas que la API ya manda |
| Página del aliado | Franja verde con el logo y una descripción. Aliados de la línea a la izquierda, líneas a la derecha y filtros en etiquetas | Título, marcas en texto, buscador y un botón por categoría |
| Detalle del producto | Imagen y fichas de las presentaciones; la escogida se ve en verde oscuro | Imagen con miniaturas y la lista de presentaciones, sin relación entre las dos |
| Líneas en el inicio | Cada tarjeta lleva una tira con imágenes de productos de varios aliados | Tarjeta con ícono y texto |

**Vocabulario:** lo que el prototipo llama "categoría" (Confitería, Comida, Aseo) en la plataforma es la **línea**. La categoría es el nivel de abajo (por ejemplo "Dulces"), y el segmento, el siguiente.

---

## E1. Tarjeta de producto

```
┌──────────────────────────────┐
│ ┌──────────────────────┬───┐ │
│ │                      │ ▫ │ │  ← fondo verde claro (accent-pale)
│ │     [ imagen ]       │ ▫ │ │  ← miniaturas de las presentaciones: hasta 3,
│ │                      │+2 │ │    o 2 y "+N" (la misma regla de la app de campo)
│ └──────────────────────┴───┘ │
│  DULCES · GOMITAS            │  ← categoría · segmento, en etiqueta
│  Gomitas surtidas Marca X    │
│  Marca X · Caja × 24         │  ← marca y caja de la presentación principal
│  4 presentaciones   Agotado  │  ← "Agotado" solo si no hay ninguna con cajas
└──────────────────────────────┘
```

- **Fondo verde claro:** las imágenes no tienen fondo, así que la tarjeta pone el suyo con el token `accent-pale`, que también existe en modo oscuro.
- **Miniaturas de las demás referencias** sobre la imagen principal, como en la app de campo. La API ya las manda en `presentationImages`.
- **Más información a la vista (2.6):** la categoría y el segmento, la caja de la presentación principal y cuántas presentaciones hay.
- **Toda la tarjeta lleva al detalle, como hoy.** Tocar una miniatura abre el detalle en esa presentación.
- **La tarjeta no gira.** Se descartó el giro del prototipo:
  - Lo de atrás era casi lo mismo que el detalle, que queda a un toque.
  - Cada giro costaba una petición de detalle más, y la base de datos es lo primero que se satura ([Carga](#carga-con-k6)).
  - Así se mantiene lo decidido en [prototype-to-platform.md](./prototype-to-platform.md#cambia): un solo enlace por tarjeta, cómodo en el celular y con lector de pantalla.

## E2. Página del aliado

```
┌─────────────────────────────────────────────────────────────────────┐
│ Catálogo › Confitería › Aliado A                       (franja verde)│
│ ┌──────┐  ALIADO · CONFITERÍA                                       │
│ │ logo │  Aliado A                                                  │
│ └──────┘  Dulces y gomitas para distribución mayorista.             │
└─────────────────────────────────────────────────────────────────────┘
┌────────────┐ ┌────────────────────────────────────────┐ ┌──────────┐
│ CONFITERÍA │ │ [Todos 24] [Dulces 10] [Chicles 14]    │ │ LÍNEAS   │
│ Aliado A ◀ │ │ Marcas: [Marca X] [Marca Y] [Marca Z]  │ │ Confit. ◀│
│ Aliado B   │ │ [buscar en este aliado            ]    │ │ Comida   │
│            │ │ ┌────┐ ┌────┐ ┌────┐                   │ │ Aseo     │
│            │ │ │    │ │    │ │    │   tarjetas (E1)   │ │          │
└────────────┘ └────────────────────────────────────────┘ └──────────┘
```

- **Franja verde** con el logo en un recuadro blanco, "Aliado · Línea", el nombre y una **descripción corta**. Si el aliado no tiene descripción, salen sus marcas, como hoy.
- **Columnas:**
  - A la izquierda, los aliados de la misma línea, cada uno con su logo pequeño, con el actual marcado. Los logos ya vienen en `GET /partners`: no hay peticiones nuevas.
  - A la derecha, las tres líneas, con la actual marcada.
  - Desde 1100 px se ven las tres columnas. Las dos de los lados quedan fijas por debajo del encabezado al bajar; si la de aliados no cabe en la pantalla, se desplaza por dentro.
  - Por debajo de 1100 px, los aliados pasan a una fila que se desplaza de lado encima de los filtros, y debajo va otra fila igual con las líneas. Antes las líneas se quitaban, pero en el celular no quedaba cómo pasar a otra línea (repaso de las pruebas E2E, F.2).
- **Filtros en etiquetas, como en el prototipo:**
  - Primera fila: "Todos" y cada categoría, con su número de productos. El número sale de `productCount` en `GET /lines?partnerId`, que va en caché, y no de una petición por categoría.
  - Segunda fila: **las marcas, que también filtran (2.3)**. Se escoge una marca a la vez y otro toque la quita.
  - Los dos filtros se combinan y quedan en la URL (`?categoria=…&marca=…`) para poder compartir o volver.
- La etiqueta escogida se ve en verde oscuro con texto blanco y lleva `aria-pressed`.

## E3. Detalle del producto

- Cada miniatura es una presentación (más las imágenes generales del producto). **Al tocar una, cambian a la vez la imagen grande y la ficha escogida**, y al revés: tocar una ficha cambia la imagen.
- **La miniatura escogida se ve oscura:** borde y fondo en verde oscuro. **Su ficha también**, como en el prototipo.
- La presentación escogida queda en la URL (`?presentacion={referencia}`); así abren el detalle desde la tarjeta y el buscador. La tarjeta solo conoce el id de la presentación, así que el detalle acepta también el id. Al escoger una, la URL queda con la referencia.
- Una presentación sin imagen propia muestra la principal del producto, y su ficha igual se marca.

## E4. Las líneas en el inicio

- Cada tarjeta de línea ("Nuestras líneas") lleva arriba una **tira con 6 a 8 imágenes de productos de varios aliados de esa línea**, sobre fondo verde claro.
- La tira avanza despacio sola y se detiene al pasar el mouse o con el foco. Con "reducir movimiento" se queda quieta y se puede desplazar de lado.
- **De dónde salen las imágenes:** solas. Son productos activos con imagen, turnándose entre aliados para que no salgan todos de uno solo, y cambian cada día. Que el administrador marque destacados queda para después, si hace falta.

---

## Datos y API que hacen falta

| Cambio | Para | Detalle |
|--------|------|---------|
| `catalog.partner.description` | E2 | `varchar(200)`, opcional. Se edita en Panel → Catálogo → Aliados. Va en `Partner` y `PartnerInput` |
| `brandId` en `GET /products` | E2 | Un filtro más, como `categoryId`. La marca tiene que ser del aliado escogido; si no, sale la lista vacía |
| `categoryName`, `segmentName` y `mainUnitsPerBox` en `ProductSummary` | E1 | Lo que el frente muestra sin pedir el detalle |
| `productCount` en `Category` | E2 | Solo al pedir las líneas de un aliado: cuántos productos suyos tiene cada categoría |
| `GET /lines/showcase` | E4 | Por línea, hasta 8 `{slug, name, imageUrl}` de varios aliados. Público y con caché de un día |

- **Una migración nueva en `catalog`:** la columna de la descripción. Lo demás sale de tablas que ya existen.
- **No hace falta un campo de imágenes extra:** las imágenes por presentación ya están en `product_image`.
- **Los contratos (`07-api/contracts/05-catalog.yaml`) y el modelo (`06-data/models/05-catalog.dbml`)** se actualizan en la misma entrega, antes del código.

## Accesibilidad y modos

- El contraste se comprueba en los dos modos: el texto sobre el verde claro y el blanco sobre el verde oscuro.
- Las etiquetas de filtro son botones con `aria-pressed`. La fila de aliados es una lista de enlaces con `aria-current="page"` en el actual.
- La tira de E4 es decorativa (`aria-hidden`). La tarjeta de la línea mantiene su texto y su enlace.
- Nada se mueve solo con "reducir movimiento" (`RNF-USA-05`).

## Pruebas que se escriben primero

- **Tarjeta:**
  - Muestra la categoría, la caja y las miniaturas.
  - Toda la tarjeta es un solo enlace y la miniatura abre el detalle en esa presentación.
- **Aliado:**
  - La categoría y la marca filtran juntas, quedan en la URL y piden `brandId`.
  - Sin descripción se ven las marcas.
- **Detalle:** tocar la miniatura marca la ficha y tocar la ficha cambia la imagen. `?presentacion=` abre en esa presentación.
- **Backend:**
  - `brandId` filtra.
  - `showcase` turna entre aliados y no trae productos inactivos ni productos sin imagen.
  - La descripción se guarda y queda en la auditoría.

## Carga con k6

Lo que cambia en las pruebas de carga ([performance-testing.md](../11-quality/performance-testing.md)). En las dos mediciones del catálogo, lo primero que se saturó fue PostgreSQL. Cada petición del catálogo cuenta.

| Qué | Cómo se prueba | Qué se espera |
|-----|----------------|---------------|
| Antes y después | El mismo escenario de la [segunda medición](../11-quality/performance-testing.md#segunda-medición-catálogo-optimizado) (catálogo optimizado), sobre la rama de la entrega | El p95 no empeora más de un 20 % sin una razón conocida. Resultado en la [tercera medición](../11-quality/performance-testing.md#tercera-medición-catálogo-rediseñado) |
| La lista con los campos nuevos (categoría, segmento y caja) | Es la petición más frecuente. Antes de medir, `EXPLAIN` de la consulta | Sin consultas de más por tarjeta, y la misma meta de p95 (menos de 500 ms) |
| El filtro por marca | El flujo "recorrer el catálogo" suma visitas que filtran por categoría y marca | La consulta usa índice |
| La tira de las líneas (`/lines/showcase`) | Va en cada visita al inicio | Sale de la caché: casi no toca la base |
| El detalle en una presentación (`?presentacion=`) | El mismo `GET /product-pages/{slug}` de hoy | Sin cambio |
| Las imágenes | Las sirve Caddy o Cloudflare, no la API | Se cuentan aparte |

## Fuera de esta entrega

- El carrito y "+ caja" en la tarjeta, que llegan con las cotizaciones.
- La app de campo: su tarjeta ya tiene miniaturas. Si se quiere el fondo verde también allá, va aparte (por confirmar).

## Para aprobar

Aprobado el 2026-12-10, con estas decisiones:

1. La tarjeta no gira. Muestra la imagen, las miniaturas de las demás referencias y los datos de arriba.
2. Las marcas filtran de a una.
3. Las imágenes de las líneas se escogen solas, turnándose entre aliados, y van con caché de un día.
4. Se agrega la descripción corta del aliado, editable en el panel.
