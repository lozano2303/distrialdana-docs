# Sistema de diseño — Plataforma Distrialdana

> Los colores, la tipografía, los espacios y los componentes que usan la web y la app de campo. Un solo lenguaje para toda la plataforma.
>
> **Estado:** borrador. Los colores y la tipografía salen del **manual de marca** de la empresa. El prototipo de la fase 1 usaba otra paleta verde (la de Material Design), que no coincide con la de la marca. De él se conserva la estructura de roles, el modo claro y oscuro y lo que corrigió su crítica de diseño ([prototype-to-platform.md](./prototype-to-platform.md)).
>
> **Ya implementado en el monorepo:** `packages/tokens`, que usa la web.

---

## De dónde salen los tokens

Los valores viven en **un solo paquete del monorepo**, `packages/tokens` (`src/tokens.json`), y de ahí salen:

| Destino | Formato |
|---------|---------|
| Web (React + Vite) | Variables CSS: `--color-accent`, `--space-4`… con un bloque para el modo oscuro |
| App de campo (Expo) | Constantes de TypeScript que usan los estilos de React Native: `@distrialdana/tokens/native`, con los espacios, los radios y los tamaños de letra en números |

Cambiar un color es cambiarlo en un lugar. Así la web y la tablet no se desalinean (`RNF-USA-02`). El CSS se genera desde el JSON, y una prueba recalcula cada contraste de esta página en los dos modos: si alguien cambia un color y rompe AA, la prueba falla.

---

## Color

Los contrastes están calculados con la fórmula de WCAG 2.2 sobre el fondo donde se usa cada color. Texto normal: **4.5:1** o más. Texto grande, íconos y bordes de controles: **3:1** o más.

### De dónde salen los verdes

| Color de la marca | Valor | Uso en la plataforma |
|-------------------|-------|----------------------|
| Verde institucional (Pantone 7743 C) | `#44693d` | `accent`: botones, enlaces, íconos activos |
| Verde claro (Pantone 7737 C) | `#6ba539` | `accent-light`: solo decorativo en modo claro (2.97:1 sobre blanco); `accent` en modo oscuro |

Los demás verdes son derivados de esos dos, oscurecidos o aclarados sin cambiar el matiz. Los dos verdes de la marca no contrastan entre sí (2.1:1): nunca se usa uno como texto sobre el otro.

### Modo claro

| Token | Valor | Uso | Contraste |
|-------|-------|-----|:---------:|
| `bg` | `#f4f6f4` | Fondo de la página | — |
| `surface` | `#ffffff` | Tarjetas, paneles, encabezado, diálogos | — |
| `text` | `#1a1a1a` | Texto principal | 17.4:1 |
| `text-soft` | `#444444` | Párrafos y etiquetas | 9.7:1 |
| `text-muted` | `#555555` | Datos secundarios: referencia, fecha | 7.5:1 |
| `accent` | `#44693d` | Botón principal, enlaces, íconos activos | 6.3:1 |
| `accent-strong` | `#2e4a29` | Títulos, navegación, hover del botón principal | 9.9:1 |
| `accent-mid` | `#557f42` | Gradientes y estados intermedios | 4.7:1 |
| `accent-light` | `#6ba539` | Solo decorativo: textura del inicio, punto de "en vivo" | — |
| `accent-pale` | `#eef5e6` | Fondo de chips, filas seleccionadas, avisos sin leer | `accent-strong` encima: 8.9:1 |
| `accent-pale-2` | `#dce8cf` | Segundo tono de los fondos | `accent` encima: 5:1 |
| `border` | `#e0e0e0` | Separadores (decorativos) | — |
| `border-control` | `#8a8a8a` | Borde de campos, casillas y selectores | 3.5:1 |
| `on-accent` | `#ffffff` | Texto sobre el botón principal | 6.3:1 |
| `focus` | `#2e4a29` | **Anillo de foco** | 9.9:1 |

### Verde de la marca fijo (igual en los dos modos)

Para lo que se ve verde en claro y en oscuro, como el hero del inicio. No cambian con el modo, a diferencia de `accent`.

| Token | Valor | Uso | Contraste de `on-brand` encima |
|-------|-------|-----|:---------:|
| `brand-dark` | `#2e4a29` | Inicio del degradado; texto del botón blanco del hero | 9.9:1 |
| `brand` | `#44693d` | Pantone 7743 C | 6.3:1 |
| `brand-mid` | `#557f42` | Final del degradado | 4.7:1 |
| `on-brand` | `#ffffff` | Texto, bordes y círculos (con transparencia) sobre el verde | — |

### Modo oscuro (solo web)

| Token | Valor | Contraste sobre `surface` |
|-------|-------|:-------------------------:|
| `bg` | `#0b160d` | — |
| `surface` | `#132416` | — |
| `text` | `#e3ece4` | 13.5:1 |
| `text-soft` | `#c4d2c6` | 10.4:1 |
| `text-muted` | `#a5b8a7` | 7.8:1 |
| `accent` | `#6ba539` (el verde claro de la marca) | 5.5:1 |
| `accent-strong` | `#eef5e6` | 14.6:1 |
| `accent-mid` | `#8bc25a` | 7.7:1 |
| `accent-pale` | `#1f3319` | `accent` encima: 4.6:1 |
| `border-control` | `#6f8a73` | 4.3:1 |
| `on-accent` | `#0b160d` | 6.2:1 sobre `accent` |
| `focus` | `#8bc25a` | 7.7:1 |

- La primera vez, el modo sigue la preferencia del sistema. El botón del encabezado cambia entre claro y oscuro (no vuelve a "sistema") y la elección se guarda en el navegador.
- En la app de campo, por ahora, solo modo claro (por confirmar después de probar en la calle).

### Estados

| Token | Claro | Oscuro | Uso |
|-------|-------|--------|-----|
| `success` | `#44693d` | `#6ba539` | Guardado, enviado, disponible |
| `error` | `#c62828` (5.6:1); fondo `#ffebee` | `#ef9a9a` (7.6:1) | Errores de campos, agotado al entrar, cancelada |
| `warning` | `#8d5a00` (5.8:1); fondo `#fff8e1` | `#ffcc80` (11:1) | La reserva está por vencer, datos del ERP viejos |
| `info` | `#1565c0` (5.7:1) | `#90caf9` (9.3:1) | En revisión, avisos informativos |
| `highlight` | `#ffca28` con texto `#3e2c00` (8.8:1) | Igual | **Solo** el contador del carrito (por confirmar) |

- **El color nunca va solo:** cada estado lleva además un ícono y una palabra ("Cancelada", "Por vencer"). Así lo entiende quien no distingue colores.
- **El amarillo** del prototipo se salía de la paleta. Propuesta: se queda solo en el contador del carrito, como única excepción documentada; los botones de acción van en verde (por confirmar con la gerencia).

---

## Tipografía

Dos familias, servidas desde la propia web (no desde Google Fonts, por privacidad y para que funcionen sin internet en la app):

| Familia | Dónde | Pesos | Por qué |
|---------|-------|-------|---------|
| **Blinker** | Títulos (`display`, `h1`, `h2`, `h3`) y botones | 600, 700 y 800 | Es la tipografía complementaria del manual de marca |
| **Inter** | Párrafos, campos, tablas y datos | 400, 500 y 600 | Blinker es estrecha: en textos largos y pequeños cansa más. Inter se lee mejor en formularios y tablas |

| Nivel | Tamaño | Peso | Altura de línea | Uso |
|-------|--------|:----:|:---------------:|-----|
| `display` | `clamp(1.75rem, 5vw, 2.5rem)` | 800 | 1.15 | Título del inicio |
| `h1` | `clamp(1.5rem, 4vw, 2rem)` | 700 | 1.2 | Título de cada pantalla |
| `h2` | 1.375rem (22 px) | 700 | 1.3 | Secciones |
| `h3` | 1.125rem (18 px) | 600 | 1.35 | Tarjetas, grupos |
| `body` | 1rem (16 px) | 400 | 1.6 | Texto general |
| `small` | 0.875rem (14 px) | 400 | 1.5 | Datos secundarios |
| `caption` | 0.75rem (12 px) | 500 | 1.4 | Lo más pequeño permitido en la web |
| `number` | Igual que su nivel | 600 | — | Cantidades, precios y códigos, con cifras de ancho fijo (`tabular-nums`) |

- **Mínimo:** 12 px en la web y **14 px en la app de campo**, que se lee a un brazo de distancia.
- **En la app de campo** las dos familias van dentro de la app, con los mismos pesos (TD-025), y los tamaños salen de `@distrialdana/tokens/native` en números, porque React Native no entiende `rem` ni `clamp`.
- Los controles heredan la fuente (`button, input, select, textarea { font: inherit; }`): en el prototipo salían en Arial.
- Los títulos no se saltan niveles: `h1` → `h2` → `h3`.

---

## Espacios, bordes y sombras

| Token | Valor | | Token | Valor |
|-------|-------|-|-------|-------|
| `space-1` | 4 px | | `radius-sm` | 6 px |
| `space-2` | 8 px | | `radius` | 8 px |
| `space-3` | 12 px | | `radius-lg` | 16 px |
| `space-4` | 16 px | | `radius-pill` | 999 px |
| `space-6` | 24 px | | `shadow-sm` | `0 2px 8px rgba(0,0,0,.08)` |
| `space-8` | 32 px | | `shadow-md` | `0 6px 20px rgba(0,0,0,.12)` |
| `space-12` | 48 px | | Ancho máximo del contenido | 1140 px |
| | | | `shadow-bar` | `0 2px 12px rgba(0,0,0,.1)`: debajo del encabezado |
| | | | `shadow-bar-top` | `0 -2px 12px rgba(0,0,0,.06)`: encima del pie |

| Punto de quiebre | Ancho | Diseño |
|------------------|-------|--------|
| Celular | Menos de 600 px | Una columna; catálogo en 2 columnas; barra inferior en la zona de cliente |
| Tablet | 600 a 1024 px | Catálogo en 3 o 4 columnas; panel con menú plegable |
| Computador | Más de 1024 px | Panel con menú lateral fijo |

Desde **390 px** de ancho nada se desborda horizontalmente (`RNF-USA-01`).

---

## Componentes

Un solo componente para cada cosa, en la web y en la app. Cada uno define sus estados: normal, encima (*hover*), foco, presionado, deshabilitado y cargando.

### Botones

| Variante | Aspecto | Uso |
|----------|---------|-----|
| Principal | Fondo `accent`, texto `on-accent` | Una sola acción principal por pantalla: "Agregar 1 caja", "Solicitar cotización", "Firmar" |
| Secundario | Borde `accent`, fondo transparente | Acciones alternativas: "Ver carrito", "Exportar" |
| Texto | Solo texto `accent` | Acciones menores: "Vaciar carrito", "Cancelar" |
| Peligro | Fondo `error` | Acciones que no se deshacen: "Anular orden", confirmadas con un diálogo |

- **Zona táctil mínima de 44 × 44 px**, aunque el ícono sea más pequeño (en el prototipo el "+" medía 32 × 32).
- Un botón que espera la respuesta muestra que está cargando y no se puede presionar dos veces.

### Campos de formulario

- Etiqueta siempre visible encima del campo, nunca solo el texto de ejemplo.
- El error va **debajo de su campo**, en `error`, con ícono y un texto que dice cómo arreglarlo: "Escribe un correo como nombre@correo.com".
- Los errores de la API que se refieren a un campo también van ahí, aunque lleguen sin `errors[].field`: la contraseña actual equivocada, el documento de otra cuenta, el mismo correo de hoy. Arriba del formulario solo queda lo que no es de un campo.
- Los obligatorios se marcan; los opcionales dicen "(opcional)".
- Cantidad de cajas: campo numérico con botones − y +, solo enteros mayores que cero.

### Tarjeta de producto

La de la app del tendero del prototipo, **una sola para la web, la zona de cliente y la app de campo**:

- Imagen, nombre comercial, marca y presentación ("Caja × 12").
- Toda la tarjeta lleva al detalle; el botón "+ caja" agrega sin salir.
- Sin la tarjeta que gira del prototipo.
- Variante para la app de campo: **sin precio, sin carrito y sin stock**.

### Avisos

| Tipo | Cuándo | Comportamiento |
|------|--------|----------------|
| Notificación breve (*snackbar*) | Confirmar una acción: "Agregado al carrito" | Abajo; se cierra sola en 4–6 s; no tapa la barra inferior |
| Banner | Algo que sigue vigente: "Sin conexión", "La reserva vence en 1 min" | Arriba del contenido; se va cuando deja de aplicar |
| Diálogo de confirmación | Antes de algo que no se deshace | Reemplaza los `confirm()` del navegador del prototipo |
| Aviso en la campana | Lo que llega de `notifications` | Número de no leídos; lista en `/avisos` |
| Resultado en su sección | Guardar algo en una página con varias secciones: "Guardamos los roles" | Dentro de la sección donde se hizo, no arriba de la página, donde no se ve |

### Insignias de estado

Una para cada estado de los ciclos de vida ([08-uml](../08-uml/diagram-index.md)), con color, ícono y texto:

| Estado | Color | Texto |
|--------|-------|-------|
| `in_review` | `info` | En revisión |
| `priced` | `accent` | Cotizada |
| `ordered` / `confirmed` | `success` | Pedido / Confirmado |
| `cancelled` | `error` | Cancelada |
| `returned_to_cart` | `text-muted` | Devuelta al carrito |
| `pending_signature` | `warning` | Por firmar |

### Encabezado, hero y pie (web)

Siguen el prototipo de la propuesta (`styles/header.css`, `hero.css` y `footer.css`), con los tokens de esta página:

| Pieza | Cómo se ve |
|-------|------------|
| Encabezado | Blanco (`surface`), borde inferior de 2 px en `accent` y `shadow-bar`. Logo de 42 px de alto; desde 900 px hacia abajo, hasta 34 px, y se encoge para dejar espacio a la sesión. La página actual va con fondo `accent` y texto `on-accent`. Desde 900 px hacia abajo, las páginas de la empresa (y "Ingresar" sin sesión) pasan a un menú: botón de 44 × 44 px con tres rayas que se vuelven una X, con `aria-expanded`, y un panel `surface` a todo el ancho con borde inferior `accent` y `shadow-md`; cada enlace mide 48 px de alto |
| Hero del inicio | A todo el ancho, sin radio. Degradado de `brand-dark` a `brand-mid` con dos círculos de `on-brand` al 5 % y al 3 %. Título `clamp(2.2rem, 4.5vw, 3.2rem)` en 800; eyebrow en píldora de 0.75rem en mayúsculas. El botón principal es blanco con texto `brand-dark` y `shadow-md`, y sube 3 px al pasar el mouse |
| Pie | `surface` con borde superior de 3 px en `accent` y `shadow-bar-top`, el logo de 40 px y una línea de texto. Sin sedes, teléfonos ni redes hasta que haya datos aprobados |

### Otros

| Componente | Nota |
|------------|------|
| Tabla de datos (panel) | Encabezado fijo, filtros arriba, paginación abajo; en celular pasa a tarjetas |
| Filtros del catálogo | Una sola fila con desplazamiento horizontal, fija bajo el encabezado. En la app de campo la fila va arriba de los productos y se va con ellos al bajar; no vuelve hasta llegar arriba, aunque se suba un poco. Pasada la fila, en el borde derecho aparece una pestaña con el segmento actual que abre una barra lateral con los segmentos en lista, encima de las tarjetas y sin moverlas. La barra se cierra al escoger (y la lista vuelve arriba), con la X, tocando fuera o al volver arriba; desplazarse no la cierra. La pestaña aparece en el hilo nativo, siguiendo el dedo. En horizontal el catálogo de la app va en 4 columnas |
| Encabezados de lista (app de campo) | El buscador y el título de "Aliados" van dentro de la lista y se van con ella al desplazarse |
| Pestañas de la app de campo | Abajo en vertical, con ícono y nombre; en horizontal pasan a un riel angosto a la izquierda, solo con íconos (el nombre queda para el lector de pantalla), porque ahí sobra ancho y falta alto. No hay botón para esconderlas: el aviso de "Sin conexión" siempre queda a la vista |
| Chat de la cotización | Mensajes del cliente a la derecha, del asesor a la izquierda, del sistema centrados; opciones rápidas como botones |
| Contador de la reserva | En el carrito: "Reservado por 4:32"; cambia a `warning` en el último minuto |
| Estado vacío | Ícono, una frase y la acción siguiente: "Tu carrito está vacío. Explora el catálogo" |
| Esqueleto de carga | Bloques grises con la forma del contenido, no un círculo girando a pantalla completa |

### Iconos

Un solo set de íconos SVG en toda la plataforma: **Lucide** (`lucide-react` en la web, TD-009; `lucide-react-native` en la app, TD-025). Solo se importan los íconos que se usan, así que no pesa de más. **Sin emojis en la interfaz.** Cada ícono que es un botón tiene un nombre accesible.

---

## Accesibilidad (WCAG 2.2, nivel AA)

| Regla | Valor |
|-------|-------|
| Contraste | 4.5:1 en texto normal; 3:1 en texto grande, íconos y bordes de controles |
| Foco visible | Anillo de 3 px en `focus` con 2 px de separación (9.9:1 sobre blanco; 7.7:1 en oscuro). El del prototipo, `#66bb6a` sobre claro, no llegaba a 3:1 |
| Teclado | Todo se puede usar con el teclado, en un orden lógico; los diálogos atrapan el foco y vuelven a donde estaba al cerrarse |
| Zonas táctiles | 44 × 44 px o más |
| Movimiento | Se respeta "reducir movimiento": sin animaciones infinitas, como el "escribiendo…" del chat del prototipo |
| Lector de pantalla | Nombres únicos por tarjeta (no "Ver detalle" dos veces); los avisos en tiempo real se anuncian con una región `aria-live` educada |
| Formularios | Etiqueta asociada a cada campo; errores anunciados y enlazados al campo |
| Idioma | `lang="es"` en todo (`RNF-USA-03`) |

Se prueba con axe en los flujos de Playwright ([testing-strategy.md](../11-quality/testing-strategy.md#cómo-se-comprueba-cada-requisito-no-funcional)).

---

## Tono de los textos

- **Tú**, cercano y claro: "Agrega las cajas que necesitas". Así quedó la web desde el principio, y así hablan también los mensajes de la API y los correos. El prototipo trataba de usted.
- **Cajas**, no unidades. "La cotización no es un pedido": nunca se dice "comprar" antes de confirmar.
- **Honesto con los tiempos:** "Tu asesor te responde en horario hábil", no "en segundos".
- **Sin jerga interna:** nada de "ERP", "fase 2", "id" ni códigos de error a la vista del usuario.
- Los mensajes de error dicen qué pasó y qué hacer ([interaction-patterns.md](./interaction-patterns.md#errores-de-la-api)).
