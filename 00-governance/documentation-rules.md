# Reglas de documentación — Distrialdana

> Cómo se escribe, se actualiza y se archiva la documentación de este repositorio.

---

## Principio

> **Si el sistema cambió y el documento no, el documento está roto.**

Se diseña antes de construir: lo que no está documentado todavía no existe.

---

## Idioma

| Artefacto | Idioma |
|-----------|--------|
| Documentación Markdown | Español |
| Modelo de datos (tablas, columnas, enums) | Inglés |
| Commits | Inglés (ver [git-conventions.md](./git-conventions.md)) |
| Nombres de archivos y carpetas | Inglés |
| Código fuente, logs y mensajes de error (fase 2) | (por confirmar) |

---

## Archivos y carpetas

- Cada carpeta base tiene un `README.md` (qué contiene) y un `CHANGELOG.md` (qué cambió).
- Nombres en `kebab-case`: `git-conventions.md`, `01-security.dbml`.
- Las plantillas empiezan con `_` para que salgan primero: `_template-adr.md`.
- Los ADR se numeran en orden: `ADR-001-titulo-corto.md`.
- Las carpetas base se crean **solo cuando se necesitan**, no por adelantado.

---

## Qué documentar y qué no

**Sí:**

- Decisiones técnicas que no son obvias (ADR).
- Reglas del negocio confirmadas por la empresa.
- El modelo de datos y sus cambios.
- Contratos de la API.

**No:**

- Datos reales de la empresa: Excel del ERP, precios, clientes, NIT. Solo se usan datos ficticios.
- Datos personales de personas reales (teléfonos, correos, documentos).
- Requisitos inventados: lo que la empresa no ha confirmado se marca **(por confirmar)**.
- Lo que la documentación oficial de una librería ya explica.

---

## Lo que falta confirmar

- Se escribe **(por confirmar)** justo al lado del dato pendiente, no en una lista aparte.
- Cuando se confirma, se quita la marca y se anota en el `CHANGELOG.md` de la carpeta.

---

## Formato

- **Encabezados:** un solo `#` por archivo (el título), `##` para secciones y `###` para subsecciones. No más profundo.
- **Tablas:** para comparaciones, registros y matrices. No para listas simples.
- **Bloques de código:** siempre con el lenguaje indicado (`sql`, `dbml`, `yaml`).
- **Enlaces internos:** con rutas relativas, por ejemplo `[CHANGELOG](./CHANGELOG.md)`.
- **Codificación:** UTF-8.

---

## Cómo se actualiza un documento

1. Identificar qué documentos afecta el cambio.
2. Actualizarlos en el mismo commit.
3. Anotar el cambio en el `CHANGELOG.md` de la carpeta y, si es el último, en el de la raíz.

---

## Cómo se archiva un documento

Los documentos que ya no aplican no se borran: se archivan en `99-archive/` (la carpeta se crea cuando haga falta el primero).

1. Agregar al inicio del archivo:

   ```markdown
   > ⚠️ ARCHIVADO — AAAA-MM-DD
   > Reemplazado por: [enlace al documento nuevo]
   > Motivo: [explicación corta]
   ```

2. Mover el archivo a `99-archive/`.
3. Actualizar los enlaces que apuntaban a él.
4. Anotarlo en los changelogs de la carpeta de origen y de `99-archive/`.

Los ADR no se editan una vez aceptados: se crea uno nuevo que reemplaza al anterior.

---

## Herramientas

- **Documentos:** Markdown.
- **Modelo de datos:** DBML.
- **Diagramas:** Mermaid dentro de Markdown ([08-uml](../08-uml/README.md)).
