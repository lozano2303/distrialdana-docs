# 02-domain — Dominio del negocio

> El modelo mental del negocio, antes de cualquier tecnología. Sale de Domain-Driven Design (DDD).
> Aquí no hay tablas ni columnas: eso va en `06-data`, y se construye **a partir** de esta carpeta.

---

## Documentos en esta sección

| Archivo | Propósito | Estado |
|---------|-----------|--------|
| [CHANGELOG.md](./CHANGELOG.md) | Registro de cambios de esta carpeta | ✅ |
| [domain-map.md](./domain-map.md) | Contextos del negocio (módulos del monolito) y cómo se relacionan | Borrador |
| [entities-and-rules.md](./entities-and-rules.md) | Entidades, objetos de valor y reglas que siempre se cumplen | Borrador (Catálogo y Cotizaciones) |
| `domain-events.md` | Hechos del negocio que otros módulos deben conocer | Pendiente |

---

## Conceptos clave

| Concepto | Qué es | Ejemplo en Distrialdana |
|----------|--------|-------------------------|
| Contexto delimitado | Área del negocio con su propio modelo y vocabulario. En el monolito modular, cada contexto es un **módulo** | Cotizaciones |
| Entidad | Objeto con identidad propia, que se sigue aunque cambien sus datos | Una cotización |
| Objeto de valor | Objeto sin identidad, definido solo por sus datos | Una cantidad en cajas |
| Agregado | Grupo de entidades que se modifica como una unidad, a través de su raíz | La cotización con sus líneas |
| Evento de dominio | Algo que ya pasó y que otros módulos deben saber. Se nombra en pasado | Cotización confirmada |

---

## Si cambias algo aquí, revisa también

| Si cambia... | Revisar... |
|--------------|------------|
| Un contexto o su responsabilidad | La arquitectura (`05-architecture`) y el modelo de datos (`06-data`) |
| Una entidad o una regla | El modelo de datos (`06-data`) y los contratos de la API (`07-api`) |
| Un término | El [glosario](../01-context/glossary.md) |
