# Sistema de diseño — Plataforma Distrialdana

> Los colores, la tipografía, los espacios y los componentes que usan la web y la app de campo. Un solo lenguaje para toda la plataforma.
>
> **Estado:** borrador. Parte de la identidad del prototipo de la fase 1 (paleta verde, Inter, modo claro y oscuro) y corrige lo que su crítica de diseño encontró ([prototype-to-platform.md](./prototype-to-platform.md)).

---

## De dónde salen los tokens

Los valores viven en **un solo paquete del monorepo**, `packages/design-tokens` (por confirmar el nombre), y de ahí salen:

| Destino | Formato |
|---------|---------|
| Web (React + Vite) | Variables CSS: `--color-accent`, `--space-4`… con un bloque para el modo oscuro |
| App de campo (Expo) | Constantes de TypeScript que usan los estilos de React Native |

Cambiar un color es cambiarlo en un lugar. Así la web y la tablet no se desalinean (`RNF-USA-02`).

---

## Color

Los contrastes están calculados con la fórmula de WCAG 2.2 sobre el fondo donde se usa cada color. Texto normal: **4.5:1** o más. Texto grande, íconos y bordes de controles: **3:1** o más.

### Modo claro

| Token | Valor | Uso | Contraste |
|-------|-------|-----|:---------:|
| `bg` | `#f4f6f4` | Fondo de la página | — |
| `surface` | `#ffffff` | Tarjetas, paneles, encabezado, diálogos | — |
| `text` | `#1a1a1a` | Texto principal | 17.4:1 |
| `text-soft` | `#444444` | Párrafos y etiquetas | 9.7:1 |
| `text-muted` | `#555555` | Datos secundarios: referencia, fecha | 7.5:1 |
| `accent` | `#2e7d32` | Botón principal, enlaces, íconos activos | 5.1:1 |
| `accent-strong` | `#1b5e20` | Títulos, navegación, **anillo de foco** | 7.9:1 |
| `accent-pale` | `#e8f5e9` | Fondo de chips, filas seleccionadas, insignia "disponible" | `accent` encima: 4.6:1 |
| `accent-pale-2` | `#c8e6c9` | Segundo tono de los fondos de producto | — |
| `border` | `#e0e0e0` | Separadores (decorativos) | — |
| `border-control` | `#8a8a8a` | Borde de campos, casillas y selectores | 3.5:1 |
| `on-accent` | `#ffffff` | Texto sobre el botón principal | 5.1:1 |

### Modo oscuro (solo web)

| Token | Valor | Contraste sobre `surface` |
|-------|-------|:-------------------------:|
| `bg` | `#0b160d` | — |
| `surface` | `#132416` | — |
| `text` | `#e3ece4` | 13.5:1 |
| `text-soft` | `#c4d2c6` | 10.4:1 |
| `text-muted` | `#a5b8a7` | 7.8:1 |
| `accent` | `#66bb6a` | 6.9:1 |
| `accent-strong` | `#e8f5e9` | 14:1 |
| `accent-pale` | `#1a361e` | `accent` encima: 5.6:1 |
| `border-control` | `#6f8a73` | 4.3:1 |
| `on-accent` | `#0b160d` | 7.8:1 sobre `accent` |

- El modo sigue la preferencia del sistema y se puede cambiar a mano; la elección se guarda en el navegador.
- En la app de campo, por ahora, solo modo claro (por confirmar después de probar en la calle).

### Estados

| Token | Claro | Oscuro | Uso |
|-------|-------|--------|-----|
| `success` | `#2e7d32` | `#66bb6a` | Guardado, enviado, disponible |
| `error` | `#c62828` (5.6:1); fondo `#ffebee` | `#ef9a9a` (7.6:1) | Errores de campos, agotado al entrar, cancelada |
| `warning` | `#8d5a00` (5.8:1); fondo `#fff8e1` | `#ffcc80` (11:1) | La reserva está por vencer, datos del ERP viejos |
| `info` | `#1565c0` (5.7:1) | `#90caf9` (9.3:1) | En revisión, avisos informativos |
| `highlight` | `#ffca28` con texto `#3e2c00` (8.8:1) | Igual | **Solo** el contador del carrito (por confirmar) |

- **El color nunca va solo:** cada estado lleva además un ícono y una palabra ("Cancelada", "Por vencer"). Así lo entiende quien no distingue colores.
- **El amarillo** del prototipo se salía de la paleta. Propuesta: se queda solo en el contador del carrito, como única excepción documentada; los botones de acción van en verde (por confirmar con la gerencia).

---

## Tipografía

**Inter**, servida desde el propio servidor (no desde Google Fonts, por privacidad y para que funcione sin internet en la app). Pesos 400, 500, 600, 700 y 800.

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
- El error va **debajo de su campo**, en `error`, con ícono y un texto que dice cómo arreglarlo: "Escriba un correo como nombre@correo.com".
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

### Otros

| Componente | Nota |
|------------|------|
| Tabla de datos (panel) | Encabezado fijo, filtros arriba, paginación abajo; en celular pasa a tarjetas |
| Filtros del catálogo | Una sola fila con desplazamiento horizontal, fija bajo el encabezado |
| Chat de la cotización | Mensajes del cliente a la derecha, del asesor a la izquierda, del sistema centrados; opciones rápidas como botones |
| Contador de la reserva | En el carrito: "Reservado por 4:32"; cambia a `warning` en el último minuto |
| Estado vacío | Ícono, una frase y la acción siguiente: "Su carrito está vacío. Explore el catálogo" |
| Esqueleto de carga | Bloques grises con la forma del contenido, no un círculo girando a pantalla completa |

### Iconos

Un solo set de íconos SVG en toda la plataforma (por confirmar cuál, por ejemplo Lucide). **Sin emojis en la interfaz.** Cada ícono que es un botón tiene un nombre accesible.

---

## Accesibilidad (WCAG 2.2, nivel AA)

| Regla | Valor |
|-------|-------|
| Contraste | 4.5:1 en texto normal; 3:1 en texto grande, íconos y bordes de controles |
| Foco visible | Anillo de 2 px en `accent-strong` con 2 px de separación (7.2:1 sobre el fondo). El del prototipo, `#66bb6a` sobre claro, no llegaba a 3:1 |
| Teclado | Todo se puede usar con el teclado, en un orden lógico; los diálogos atrapan el foco y vuelven a donde estaba al cerrarse |
| Zonas táctiles | 44 × 44 px o más |
| Movimiento | Se respeta "reducir movimiento": sin animaciones infinitas, como el "escribiendo…" del chat del prototipo |
| Lector de pantalla | Nombres únicos por tarjeta (no "Ver detalle" dos veces); los avisos en tiempo real se anuncian con una región `aria-live` educada |
| Formularios | Etiqueta asociada a cada campo; errores anunciados y enlazados al campo |
| Idioma | `lang="es"` en todo (`RNF-USA-03`) |

Se prueba con axe en los flujos de Playwright ([testing-strategy.md](../11-quality/testing-strategy.md#cómo-se-comprueba-cada-requisito-no-funcional)).

---

## Tono de los textos

- **Usted**, cercano y claro, como en el prototipo: "Agregue las cajas que necesita".
- **Cajas**, no unidades. "La cotización no es un pedido": nunca se dice "comprar" antes de confirmar.
- **Honesto con los tiempos:** "Su asesor le responde en horario hábil", no "en segundos".
- **Sin jerga interna:** nada de "ERP", "fase 2", "id" ni códigos de error a la vista del usuario.
- Los mensajes de error dicen qué pasó y qué hacer ([interaction-patterns.md](./interaction-patterns.md#errores-de-la-api)).
