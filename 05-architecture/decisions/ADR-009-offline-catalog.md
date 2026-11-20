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
