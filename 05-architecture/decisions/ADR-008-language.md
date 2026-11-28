# ADR-008 — Documentación en español; código y modelo en inglés

- **Fecha:** 2026-11-19
- **Estado:** Aceptada
- **Autor:** Cristofer Lozano

---

## Contexto

La empresa y los usuarios hablan español. El código, las librerías y las convenciones técnicas están en inglés. Mezclar idiomas en una misma categoría genera confusión, como tener `cliente` y `customer` para lo mismo.

---

## Decisión

**Decidimos:**

| Artefacto | Idioma |
|-----------|--------|
| Documentación | Español |
| Interfaz, avisos y correos | Español |
| Modelo de datos (tablas, columnas, enums) | Inglés |
| Nombres de módulos y eventos | Inglés |
| Commits | Inglés |
| Nombres de archivos y carpetas | Inglés |
| Código fuente (nombres de clases, métodos y variables) | Inglés |
| Registros (logs) y mensajes de error de la API | Español (TD-014): los lee quien opera y quien usa la plataforma |

**Por qué:** cada lector recibe su idioma. Quien usa o revisa el negocio lee en español; quien programa encuentra nombres en inglés, coherentes con Spring y PostgreSQL.

---

## Alternativas evaluadas

| Alternativa | A favor | En contra | Por qué no |
|-------------|---------|-----------|------------|
| Español en documentos, inglés en lo técnico | Cada lector recibe su idioma | Hay que mantener el glosario para traducir | — (elegida) |
| Todo en español | Un solo idioma | Choca con las convenciones de Spring y SQL | Nombres técnicos forzados |
| Todo en inglés | Un solo idioma | Los usuarios y la gerencia no leen inglés | Deja fuera al negocio |

---

## Consecuencias

**Positivas:**
- El [glosario](../../01-context/glossary.md) y las notas de los documentos conectan los términos en español con sus nombres en inglés.

**Negativas o costos:**
- Hay que cuidar que el mismo concepto no tenga dos nombres en inglés.

**Documentos afectados:**
- [documentation-rules.md](../../00-governance/documentation-rules.md)
