# Sitio público: buscadores, redes, cookies y canales — Plataforma Distrialdana

> Lo que necesita la zona pública de la web para salir a internet: qué ven los buscadores y las redes, qué se indexa, qué cookies hay, cómo se llega a la empresa y cómo se comprueba.
>
> **Estado:** borrador. Lo que depende de la gerencia (número de WhatsApp, fichas de Google, analítica y dominio) va marcado con su pregunta.

---

## Lista de salida

Los veinte puntos de un sitio listo para publicar, frente a la web de hoy.

| # | Punto | Estado | Cómo se cumple o qué falta |
|:-:|-------|:------:|----------------------------|
| 01 | Aviso legal | ✅ | [`/aviso-legal`](#aviso-legal), con los datos de registro de la empresa, los canales y las cookies |
| 02 | Política de privacidad | 🟡 | `/politicas/datos-personales`, el texto de la propuesta. Falta quién responde por ella ([Q-050](../15-project-control/open-questions.md#q-050)) |
| 03 | Aviso de cookies | ✅ | No hace falta banner: solo hay una cookie necesaria y los mapas cargan al hacer clic ([Cookies](#cookies)) |
| 04 | Forzar HTTPS | ⬜ | Con el Caddyfile de producción: HTTPS automático, HSTS y CSP ([ADR-014](../05-architecture/decisions/ADR-014-infrastructure.md), [security-testing.md](../11-quality/security-testing.md)) |
| 05 | Títulos y descripciones | ✅ | [Por página](#títulos-y-descripciones) |
| 06 | Datos estructurados | ✅ | [JSON-LD](#datos-estructurados) de la empresa y de cada agencia |
| 07 | Sitemap y robots.txt | 🟡 | [Al construir](#robotstxt-y-sitemapxml). El sitemap necesita el dominio ([Q-004](../15-project-control/open-questions.md#q-004)) |
| 08 | Ficha de Google | 🟡 | Los mapas de Contacto ya apuntan a los lugares de la empresa en Google. Falta saber quién los administra ([Q-067](../15-project-control/open-questions.md#q-067)) |
| 09 | Favicon | ✅ | [Íconos](#íconos) con el isotipo de la propuesta |
| 10 | Texto alternativo | ✅ | La foto del producto lleva su nombre; lo decorativo, `alt=""` junto a su texto ([design-system.md](./design-system.md)) |
| 11 | Imágenes comprimidas | ✅ | Catálogo en WebP de máximo 700 px; logos propios en WebP al doble de su tamaño en pantalla |
| 12 | Velocidad de carga | ✅ | [Lighthouse](#cómo-se-comprueba) sobre el build; la API, con k6 ([performance-testing.md](../11-quality/performance-testing.md)) |
| 13 | Contraste | ✅ | Prueba de los tokens en los dos modos ([design-system.md](./design-system.md)) |
| 14 | Se ve bien en el celular | ✅ | Desde 390 px (`RNF-USA-01`), con menú propio |
| 15 | Página 404 | 🟡 | Hay pantalla y lleva `noindex`. Como la web es una SPA, el servidor responde 200: un 404 real necesita que Caddy conozca las rutas (por confirmar si vale la pena) |
| 16 | Enlaces rotos | ✅ | [Prueba de enlaces](#cómo-se-comprueba) de las páginas públicas |
| 17 | Formularios contra spam | 🟡 | El registro tiene límite por IP (TD-012). Turnstile llega con la cuenta de Cloudflare ([TD-011](../15-project-control/technical-backlog.md#decisiones-técnicas-pendientes)) |
| 18 | Botón de WhatsApp | 🟡 | [Listo y apagado](#whatsapp) hasta tener el número ([Q-066](../15-project-control/open-questions.md#q-066)) |
| 19 | Analítica | 🟡 | [No se instala](#analítica) hasta que la gerencia decida ([Q-068](../15-project-control/open-questions.md#q-068)) |
| 20 | Una sola llamada a la acción | ✅ | En el inicio, "Ver catálogo" es la principal; "Crear cuenta" va como secundaria y solo sin sesión |

**Estados:** ✅ hecho · 🟡 hecho en lo que depende del equipo; falta un dato o una decisión · ⬜ llega con la infraestructura de producción.

---

## Títulos y descripciones

- **Inicio:** "Distrialdana — Distribuidora mayorista desde 1972" y la descripción de la propuesta aprobada.
- **Las demás páginas:** "Página | Distrialdana" ("Contacto | Distrialdana"). Cada política usa su título y su resumen; el catálogo, el nombre de la línea, del aliado o del producto.
- **Sin JavaScript:** `index.html` trae el título, la descripción y las etiquetas Open Graph del inicio, para las redes y los buscadores que no ejecutan la página.
- **Cómo:** el hook `usePageMeta` de la web cambia esas mismas etiquetas al abrir cada página, sin duplicarlas ([TD-026](../15-project-control/technical-backlog.md#decisiones-técnicas-pendientes)).

### Qué se indexa

| Se indexa | No se indexa (`noindex` y fuera de `robots.txt`) |
|-----------|--------------------------------------------------|
| Inicio, Nosotros, Contacto, las políticas públicas, Aviso legal, catálogo, aliados y productos | Ingresar, registro, activar, recuperar, la cuenta, el panel, la búsqueda, la página que no existe, las políticas internas y la API |

### Políticas públicas e internas

- **Públicas:** tratamiento de datos personales, prevención del acoso laboral y seguridad y salud en el trabajo. Van en el pie (con nombre corto), en `/politicas`, en Nosotros y en el sitemap.
- **Internas:** uso de elementos de protección personal y prevención del consumo de alcohol, sustancias y tabaco. Solo las ve una cuenta interna con sesión; para los demás su página es la de no encontrada.
- Ocultarlas no las vuelve secretas: el texto viaja con la web. Si alguna llega a ser confidencial, se sirve desde la API con sesión (por confirmar si hace falta).

## Datos estructurados

JSON-LD de schema.org, armado con el mismo contenido de la web (`web/src/site/content.ts`):

- **Inicio:** `Organization` con el nombre, la razón social, el NIT, el año de fundación, el correo, el teléfono, la sede y los departamentos que atiende.
- **Contacto:** un `WholesaleStore` por agencia, con dirección, teléfono y horario.

## robots.txt y sitemap.xml

Se escriben al construir la web, desde la misma lista de páginas públicas:

- `robots.txt` siempre sale, y aparta lo que no se indexa.
- `sitemap.xml` y la línea `Sitemap:` solo salen con `SITE_URL`, la dirección pública de la web ([environments.md](../10-devops/environments.md#principales)). Sin dominio todavía ([Q-004](../15-project-control/open-questions.md#q-004)), no se anuncia nada a medias.
- Las páginas del catálogo con datos (líneas, aliados y productos) salen de la API y no van en el sitemap por ahora. Google las encuentra desde los enlaces.

## Íconos

Con el isotipo (la "A") de la propuesta aprobada: `favicon.ico` (16, 32 y 48 px), PNG de 192 y 512 px y `apple-touch-icon` de 180 px con fondo blanco. El de 512 es también el logo de los datos estructurados y, con dominio, la imagen para redes.

## Cookies

| Qué | Para qué | ¿Necesaria? |
|-----|----------|:-----------:|
| Cookie de renovación de la sesión | Mantener la sesión abierta; HttpOnly, solo para `/api/v1/security/auth` ([authentication.md](../07-api/authentication.md)) | Sí |
| `localStorage` del tema | Recordar el modo claro u oscuro | Preferencia, sin datos personales |
| Mapas de Google | Mostrar la sede | No: **cargan solo al hacer clic** ([TD-027](../15-project-control/technical-backlog.md#decisiones-técnicas-pendientes)). Antes, la agencia muestra su dirección y un enlace a Google Maps |

Mientras no haya analítica ni otros terceros, no hace falta un banner: no hay nada que aceptar. El aviso legal lleva esta misma tabla. Si se instala analítica con cookies, se agrega el banner en ese momento.

## Aviso legal

`/aviso-legal` dice quién es el titular del sitio, con los mismos datos de registro de Nosotros (razón social, NIT, tipo de sociedad, actividad, matrícula y sede, de la propuesta aprobada), los canales de atención, qué cookies usa y dónde están las políticas. Va en el pie, junto a las políticas. El NIT también va en los datos estructurados (`taxID`).

## WhatsApp

Un botón fijo abajo a la derecha en la zona pública (no en el panel ni en la cuenta), que abre `wa.me` con un saludo ya escrito. Sale solo si `VITE_WHATSAPP_NUMBER` tiene el número ([environments.md](../10-devops/environments.md#principales)). Sin número, no aparece. Qué número y quién lo atiende: [Q-066](../15-project-control/open-questions.md#q-066).

## Analítica

No se instala nada. La propuesta es **Cloudflare Web Analytics**: sin cookies, sin datos personales y dentro del plan gratuito que ya está en [ADR-014](../05-architecture/decisions/ADR-014-infrastructure.md). La decide la gerencia ([Q-068](../15-project-control/open-questions.md#q-068)).

## Cómo se comprueba

| Qué | Con qué | Cuándo |
|-----|---------|--------|
| Títulos, descripción, `noindex`, JSON-LD, robots.txt y sitemap | Pruebas de Vitest de la web (`seo.test.tsx`) | En cada PR |
| Enlaces rotos | Una prueba que abre cada página pública y revisa que cada enlace interno lleve a una ruta que existe | En cada PR |
| Velocidad, SEO, accesibilidad y buenas prácticas | Lighthouse sobre el build (`vite preview`), en modo celular | Antes de cada versión, con el resultado en el registro de QA ([qa-gate.md](../11-quality/qa-gate.md)) |

### Primera medición con Lighthouse

**Fecha:** 2026-12-04. **Versión:** rama `feat/web-seo-basics` del monorepo, construida con `vite build` y servida con `vite preview`. **Modo:** celular, con la red y la CPU lentas que simula Lighthouse 12, sin sesión.

| Página | Rendimiento | Accesibilidad | Buenas prácticas | SEO | Primer contenido | Mayor contenido | Salto de diseño (CLS) |
|--------|:-----------:|:-------------:|:----------------:|:---:|:----------------:|:---------------:|:---------------------:|
| Inicio | 90 | 100 | 96 | 100 | 2,4 s | 3,2 s | 0,006 |
| Contacto | 91 | 100 | 96 | 100 | 2,4 s | 3,0 s | 0,018 |
| Aviso legal | 87 | 100 | 96 | 100 | 2,4 s | 3,1 s | 0,006 |

- **Lo que se arregló al medir:** la primera corrida dio 65 de rendimiento por un salto de diseño de 0,9. Mientras la web pregunta si hay sesión, la página dice "Cargando…" y el pie quedaba arriba; al llegar el contenido, el pie bajaba. Ahora "Cargando…" ocupa la pantalla y el pie no salta.
- **Buenas prácticas, 96:** sin sesión, la renovación responde `401` y el navegador lo anota en la consola. Es lo esperado: así sabe la web que nadie ha ingresado.
- **Lo que queda para subir el rendimiento:** el JavaScript sale en un solo archivo, con el panel y la cuenta incluidos (Lighthouse estima 128 KB sin usar en el inicio). Cargar esas pantallas aparte bajaría el primer contenido (por confirmar si vale la pena antes del piloto).
- **El mejor caso:** sin Cloudflare ni Caddy delante, que comprimen y guardan en caché. Se repite en QA.
