# ADR-009 — Catálogo sin internet en la app de Expo

- **Fecha:** 2026-11-20
- **Estado:** Aceptada
- **Autor:** Cristofer Lozano

---

## Contexto

Los asesores comerciales y los mercaderistas muestran el catálogo en el negocio del cliente, muchas veces sin internet. Hoy usan presentaciones de PowerPoint. La plataforma debe permitir descargar el catálogo para asesores, verlo y buscarlo sin conexión, y después actualizar solo lo que cambió (`HU-CAT-005`, `RNF-OFF-01` a `RNF-OFF-04`).

---

## Decisión

**Decidimos:** que el catálogo sin internet viva en la **app de Expo** ([ADR-013](./ADR-013-frontend.md)):

| Pieza | Cómo |
|-------|------|
| Imágenes | Se descargan con `expo-file-system` a la carpeta de **documentos** de la app, que el sistema no borra por su cuenta (la caché sí puede borrarla) |
| Descargas largas | Tareas de descarga con progreso, pausa y reanudación; si se corta la red, se retoma |
| Datos del catálogo | Base local con `expo-sqlite` |
| Búsqueda sin internet | Búsqueda de texto completo de SQLite en Android e iOS |
| "Actualizar" | La app pide al módulo `storage` la lista de archivos con su huella y descarga solo los que cambiaron ([ADR-011](./ADR-011-file-storage.md)) |
| Copia anterior | Sigue usable mientras se descarga la nueva; solo se reemplaza cuando la nueva está completa |

**Por qué:** en una app nativa el almacenamiento es del dispositivo y no del navegador, las descargas se pueden reanudar y la búsqueda local ya viene resuelta. El equipo ya tiene experiencia con apps y builds de Expo.

---

## Alternativas evaluadas

| Alternativa | A favor | En contra | Por qué no |
|-------------|---------|-----------|------------|
| App de Expo con archivos y SQLite | Almacenamiento estable; descargas reanudables; búsqueda local | Hay que distribuir la app | — (elegida) |
| Web instalable (PWA) | Sin tiendas; un solo código con la web | El navegador limita el espacio y, en iPad, puede borrar lo guardado | Menos confiable para una descarga grande |
| PDF o ZIP descargable | Lo más simple | Sin búsqueda ni actualización parcial | Repite el problema del PowerPoint |

---

## Consecuencias

**Positivas:**
- La descarga grande aguanta cortes de red (`RNF-OFF-03`).
- La búsqueda funciona igual con o sin conexión.

**Negativas o costos:**
- El catálogo sin internet solo existe en la app, no en la web.
- El tamaño máximo de la descarga y las tablets que se usan (por confirmar).

**Documentos afectados:**
- [HU-CAT-005](../../04-requirements/user-stories.md) y requisitos `RNF-OFF`.

---

## Actualización: cómo se construye

- **Fecha:** 2026-12-04

**Qué pasó:** antes de programar HU-CAT-005 faltaba decidir cómo se detectan los cambios, cómo se cambia la copia de la tablet sin dejarla a medias y qué pasa con la sesión sin internet.

**Decidimos:**

| Pieza | Cómo |
|-------|------|
| Qué cambió | `GET /catalog/offline/changes` junta las tablas del catálogo por `updated_at`. Nada se borra: lo desactivado (`is_active = false`) o retirado (`removed_at`) sale como `remove`. La primera descarga (sin `since`) trae solo lo activo |
| Cambios que se cruzan | La API devuelve como `serverTime` su hora menos 2 minutos, y la app la guarda de la **primera página**. Un cambio que se estaba guardando mientras se descargaba llega en la próxima actualización; los repetidos no hacen daño, porque aplicar un `upsert` dos veces da lo mismo |
| Copia anterior usable | La app copia su base (`catalog.db`) a `catalog-next.db`, aplica ahí los cambios y bajas de imágenes, y solo al terminar la deja como la vigente. Si se corta, `catalog-next.db` guarda hasta qué página llegó y la próxima vez sigue desde ahí |
| Imágenes | Con `GET /files/changes` (categoría `catalog_image`) la app sabe la huella de cada archivo, pero baja solo los que usa el catálogo guardado: las imágenes vigentes y los logos de los aliados. Una imagen ya bajada con la misma huella no se vuelve a bajar. Cada imagen pesa como mucho 2 MB (TD-013), así que retomar es saltarse las que ya están, no partir un archivo |
| Imágenes que fallan | Si los datos ya bajaron y fallan algunas imágenes, el catálogo nuevo igual queda en uso, sin esas imágenes, y Descargas dice cuántas faltan. "Reintentar" pide solo esas. Una imagen sola no deja a la persona sin catálogo (cambio del 4 dic, al probar en un celular) |
| Lo inactivo arriba | Si se desactiva un aliado, una marca, una línea, una categoría o un segmento, la tablet lo quita y deja de mostrar sus productos aunque sigan guardados. Si se reactiva, vuelven sin bajarlos de nuevo |
| De dónde lee la app | Con el catálogo descargado, las pantallas del catálogo leen siempre la copia de la tablet, con o sin internet: un solo camino y sin saltos al perder la señal. Sin descargar, siguen usando la API como hoy |
| Actualizar | Lo pide la persona desde Descargas. Actualizar solo, en segundo plano, queda para después |
| Sesión sin internet | Al ingresar, la app guarda el último perfil (nombre y roles) junto al token de renovación. Si al abrir no hay red y hay sesión guardada, entra con ese perfil: el catálogo descargado funciona y lo que necesita internet se deshabilita. La API sigue validando todo cuando vuelve la red |
| Búsqueda | Una tabla FTS5 de SQLite con el nombre del producto, la marca, el aliado y las referencias, sin tildes, como la búsqueda de la web |

| Alternativa | A favor | En contra | Por qué no |
|-------------|---------|-----------|------------|
| Por `updated_at` y desactivados | Ya está en el modelo: cada tabla tiene su `updated_at` con índice y nada se borra | Un cambio que se guarda mientras se lee podría quedar por fuera | — (elegida, con el margen de 2 minutos) |
| Tabla de cambios del catálogo, llenada con triggers | Orden exacto, sin margen | Otra tabla que crece sin parar y triggers en todas las tablas | Más piezas para el mismo resultado |
| Leer de la API con internet y de la tablet sin internet | Siempre lo más nuevo con señal | Dos caminos para cada pantalla; con señal débil, saltos entre uno y otro | Más fallas posibles en la visita |
| Bajar todas las imágenes públicas | Más simple | Baja lo de productos inactivos y lo que no es del catálogo | Gasta espacio en la tablet (`RNF-OFF-04`) |

**Sigue por confirmar:** el tamaño máximo de la descarga (`RNF-OFF-04`). Descargas muestra lo que ocupa el catálogo guardado para medirlo con el catálogo real.
