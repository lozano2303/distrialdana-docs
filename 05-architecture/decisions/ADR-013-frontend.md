# ADR-013 — App de Expo para el personal de campo; web para todos los demás

- **Fecha:** 2026-11-20
- **Estado:** Aceptada
- **Autor:** Cristofer Lozano

---

## Contexto

La plataforma tiene usuarios muy distintos:
- Mercaderistas y asesores en campo, muchas veces sin internet, con tablet o celular.
- Clientes (tenderos) que cotizan desde su negocio.
- Visitantes que ven el catálogo público, que debe aparecer en los buscadores.
- Personal interno que trabaja en computador con pantallas de tablas grandes: compras, mercadeo, atención al cliente y administración.

---

## Decisión

**Decidimos:** un modelo **mixto**:

| Para quién | Qué | Tecnología |
|------------|-----|------------|
| Mercaderistas y asesores en campo | **App** con el catálogo sin internet, "Mi ruta" y la planilla | **Expo** (React Native), distribución interna sin tienda |
| Clientes (tenderos) | **Web**: catálogo, carrito, cotizaciones, chat y pedidos | **React + Vite** |
| Visitantes | **Web**: sitio público con el catálogo | **React + Vite** |
| Personal interno | **Web**: panel de compras, mercadeo, atención al cliente y administración | **React + Vite** |

La app es sobre todo el catálogo para el personal de campo. Lo que el prototipo llamaba "app del tendero" pasa a ser la **web del cliente**.

Si el asesor responde las cotizaciones y el chat desde la web, desde la app o desde ambas (por confirmar).

**Por qué:** lo más difícil es el catálogo sin internet, y una app nativa lo resuelve mejor que el navegador ([ADR-009](./ADR-009-offline-catalog.md)). El cliente cotiza con internet, así que una web le basta y no tiene que instalar nada. El sitio público necesita buscadores y el panel interno se usa en computador. El equipo ya tiene experiencia con Expo y con React y Vite.

---

## Alternativas evaluadas

| Alternativa | A favor | En contra | Por qué no |
|-------------|---------|-----------|------------|
| Expo para campo + web para los demás | Sin internet confiable donde hace falta; el cliente no instala nada | Dos frontends | — (elegida) |
| Expo también para el cliente | Push nativo para el cliente | El cliente tendría que instalar una app; publicarla en tiendas | El cliente no necesita trabajar sin internet |
| Todo web instalable (PWA) | Un solo código; sin tiendas | Sin internet poco confiable, sobre todo en iPad | Falla en lo más importante |
| Todo Expo, incluida la web | Un solo código | El sitio público queda débil en buscadores; el panel de escritorio es incómodo | No sirve bien al público ni al personal interno |

---

## Consecuencias

**Positivas:**
- La app solo se reparte al personal de la empresa, sin publicar en tiendas.
- El código de la app que no es nativo se actualiza al aire con EAS Update.
- El cliente usa la plataforma desde el navegador, sin instalar nada.

**Negativas o costos:**
- Hay que mantener dos frontends. Para no duplicar, se comparten los tipos y el cliente de la API en TypeScript, en un monorepo ([ADR-017](./ADR-017-code-repository.md)).
- Un cambio nativo en la app exige un build nuevo.
- Si el personal usa iPad, se necesita una cuenta de desarrollador de Apple, incluso para la distribución interna.
- El cliente no recibe notificaciones push: le llegan dentro de la web y por correo.

**Documentos afectados:**
- [overview.md](../overview.md)
- [scope.md](../../01-context/scope.md) y [glossary.md](../../01-context/glossary.md): la "app del tendero" del prototipo pasa a ser la web del cliente.
