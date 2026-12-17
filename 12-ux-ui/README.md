# 12-ux-ui — Experiencia y diseño

> Cómo se ve la plataforma, cómo se navega y cómo se comporta desde el punto de vista de quien la usa: el tendero, el asesor, el mercaderista y el personal interno.

---

## Principio

**Cambiar un wireframe toma minutos; cambiar el código, horas; cambiarlo en producción, días.** Por eso el diseño va antes del código.

Y una segunda regla, que sale del prototipo: **un solo lenguaje de diseño para toda la plataforma.** El prototipo de la fase 1 se siente "por partes" porque cada vista se hizo con su propio estilo. Esta sección parte de lo que mejor funcionó ahí y lo vuelve la base de todo.

---

## Documentos en esta sección

| Archivo | Responde | Estado |
|---------|----------|--------|
| [CHANGELOG.md](./CHANGELOG.md) | Registro de cambios de esta carpeta | ✅ |
| [navigation-map.md](./navigation-map.md) | ¿Qué pantallas hay, cómo se llega a cada una y qué rol entra? | Borrador |
| [design-system.md](./design-system.md) | ¿Qué colores, tipografía, espacios y componentes usa la plataforma? | Borrador |
| [wireframes.md](./wireframes.md) | ¿Cómo se organiza cada pantalla clave? | Borrador |
| [interaction-patterns.md](./interaction-patterns.md) | ¿Cómo se muestra lo que pasa en tiempo real, sin internet o con errores? | Borrador |
| [prototype-to-platform.md](./prototype-to-platform.md) | ¿Qué del prototipo se conserva, qué cambia y qué es nuevo? | Borrador |
| [catalog-redesign.md](./catalog-redesign.md) | ¿Cómo queda el catálogo web como el prototipo: tarjeta, aliado, detalle y líneas? | Aprobado |
| [my-business.md](./my-business.md) | ¿Cómo ve y actualiza el cliente su negocio, y cómo se suspende su cuenta o se deshabilita una sucursal desde Clientes? | Aprobado |
| [cart.md](./cart.md) | ¿Cómo arma el cliente su carrito para una sucursal, y cómo se apartan las cajas de su agencia? | Aprobado |
| [quote-request.md](./quote-request.md) | ¿Cómo envía el cliente su carrito para cotizar, cómo ve en qué va y cómo cancela? | Aprobado |
| [quote-pricing.md](./quote-pricing.md) | ¿Cómo toma el asesor una solicitud, cómo le pone precios y qué ve el cliente? | Borrador |
| [quote-confirm.md](./quote-confirm.md) | ¿Cómo confirma el cliente una cotización, cómo paga y qué ve el asesor? | Borrador |
| [quote-deadlines.md](./quote-deadlines.md) | ¿Cuándo recuerda y vence la plataforma una cotización que nadie atiende, y en qué horario? | Borrador |
| [quote-adjust.md](./quote-adjust.md) | ¿Cómo devuelve el cliente una cotización a su carrito para ajustar las cantidades? | Borrador |
| [quote-chat.md](./quote-chat.md) | ¿Cómo conversan el cliente y el asesor dentro de una cotización, y cuándo se avisa? | Borrador |
| [quote-advisor-cancel.md](./quote-advisor-cancel.md) | ¿Cuándo y cómo cancela el asesor una cotización porque el cliente no responde o parece una orden falsa? | Borrador |
| [public-site.md](./public-site.md) | ¿Qué le falta a la zona pública para salir a internet: buscadores, redes, cookies, aviso legal y WhatsApp? | Borrador |

---

## Decisiones de esta sección

| Decisión | Valor |
|----------|-------|
| Identidad visual | La del **manual de marca**: los verdes Pantone 7743 C y 7737 C y la tipografía Blinker, con Inter para el texto. La estructura de roles y el modo oscuro vienen del prototipo |
| Modo oscuro | Sí en la web. En la app de campo, por confirmar: se usa en la calle y con sol el modo claro suele leerse mejor |
| Accesibilidad | **WCAG 2.2, nivel AA** (`RNF-USA-05`) |
| Wireframes | En ASCII dentro del repositorio, con datos ficticios. Si hace falta alta fidelidad, Figma más adelante (por confirmar) |
| Tokens | Un solo paquete en el monorepo que sale como variables CSS para la web y como constantes para la app ([design-system.md](./design-system.md#de-dónde-salen-los-tokens)) |
| Datos en los ejemplos | Siempre ficticios: "Aliado A", "Galletas 12 × 24 g". Ni capturas del prototipo, ni marcas, ni nombres reales |

---

## De dónde sale

| Viene de | Qué toma |
|----------|----------|
| Prototipo de la fase 1 y su crítica de diseño | Identidad, lo que funcionó (la app del tendero y el catálogo para asesores) y la lista de problemas |
| [user-stories.md](../04-requirements/user-stories.md) | Qué pantallas y flujos hacen falta |
| [non-functional.md](../04-requirements/non-functional.md) | `RNF-USA-01` a `USA-05`, `RNF-OFF` y `RNF-TRE` |
| [07-api](../07-api/README.md) | Qué datos llegan a cada pantalla y qué rol la ve (`x-roles`) |
| [08-uml](../08-uml/README.md) | Los estados de la cotización, el pedido y la orden, que se ven en pantalla |
| TuEvento (`12-ux-ui`) | Mapa de navegación, sistema de diseño y la idea de los wireframes |

## Qué cambió frente a TuEvento

| En TuEvento | Aquí | Por qué |
|-------------|------|---------|
| Paleta y componentes de plantilla | Colores y tipografía del manual de marca; componentes a partir del prototipo que la gerencia ya vio | Que la plataforma se vea como la empresa, sin partir de cero |
| `wireframes.md` mencionado pero no escrito | Wireframes de las pantallas clave | Es lo que más ayuda antes del código |
| — | Patrones de interacción | Reservas que vencen, tomas que se pierden y trabajo sin internet son lo más delicado de esta plataforma |
| — | Del prototipo a la plataforma | Que quede escrito qué se conserva y qué no |
| Tokens solo en CSS | Un paquete para la web y la app | `RNF-USA-02`: un solo catálogo y un solo carrito |
