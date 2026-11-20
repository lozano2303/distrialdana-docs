# 04-requirements — Requisitos

> Qué debe hacer la plataforma y con qué calidad. Sin requisitos claros no hay forma de saber
> si el sistema está completo, ni contra qué se prueba.

---

## Documentos en esta sección

| Archivo | Propósito | Estado |
|---------|-----------|--------|
| [CHANGELOG.md](./CHANGELOG.md) | Registro de cambios de esta carpeta | ✅ |
| [user-stories.md](./user-stories.md) | Historias de usuario con sus criterios de aceptación | Borrador |
| [non-functional.md](./non-functional.md) | Requisitos de calidad medibles: rendimiento, disponibilidad, seguridad | Borrador |
| [traceability-matrix.md](./traceability-matrix.md) | Relación entre historias, requisitos y pruebas | Borrador |

---

## Convenciones

- **Identificador:** `HU-[CONTEXTO]-[NNN]`. Ejemplo: `HU-QUO-001`.

| Prefijo | Contexto |
|---------|----------|
| `CAT` | Catálogo |
| `QUO` | Cotizaciones |
| `CUS` | Clientes |
| `MER` | Mercadeo |
| `PUR` | Compras |
| `SER` | Atención al cliente |
| `SEC` | Seguridad |
| `ERP` | Integración con el ERP |
| `NOT` | Notificaciones |
| `STO` | Archivos |
| `LOC` | Ubicaciones |

- **Formato:** "Como [rol], quiero [acción], para [beneficio]".
- **Criterios de aceptación:** "Dado [contexto], cuando [acción], entonces [resultado verificable]". Al menos uno debe cubrir un caso de error.
- **Estimación y prioridad:** se asignan al planear el trabajo, no en este documento (por confirmar el método).
- Los términos siguen el [glosario](../01-context/glossary.md) y las reglas siguen [entities-and-rules.md](../02-domain/entities-and-rules.md).

---

## Si cambias algo aquí, revisa también

| Si cambia... | Revisar... |
|--------------|------------|
| Una historia de usuario | Las reglas del dominio (`02-domain`) y las pruebas (`11-quality`) |
| Un requisito no funcional | La arquitectura (`05-architecture`) |
