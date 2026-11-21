# 00-governance — Reglas del proyecto Distrialdana

> Acuerdos que aplican a **todo** el repositorio: todas las carpetas y todos los documentos.
> Si una regla de aquí choca con una convención local, gana governance, salvo que una decisión nueva la cambie.

---

## Documentos en esta sección

| Archivo | Propósito | Estado |
|---------|-----------|--------|
| [CHANGELOG.md](./CHANGELOG.md) | Registro de cambios de esta carpeta | ✅ |
| [git-conventions.md](./git-conventions.md) | Commits, scopes, changelogs y ramas | ✅ |
| [documentation-rules.md](./documentation-rules.md) | Cómo escribir, actualizar y archivar documentos | ✅ |
| `definition-of-ready.md` | Cuándo una historia de usuario puede entrar a trabajo | Pendiente |
| `definition-of-done.md` | Cuándo una historia de usuario está terminada | Pendiente |
| [security-rules.md](./security-rules.md) | Reglas de seguridad: secretos, datos personales, autenticación | ✅ |
| [tools.md](./tools.md) | Herramientas del proyecto y cómo se valida cada cosa | ✅ |

---

## Reglas base (ya acordadas)

- **Idioma:** la documentación va en español; el modelo de datos (tablas, columnas, enums) va en inglés.
- **Commits:** Conventional Commits en inglés y cortos: `tipo(scope): descripción`.
  Ejemplo: `feat(governance): add changelog`.
- **Changelogs:** cada carpeta base tiene su `CHANGELOG.md` con el detalle de sus cambios.
  El [`CHANGELOG.md` de la raíz](../CHANGELOG.md) solo resume y remite a cada carpeta.
- **Codificación:** todos los archivos de texto en UTF-8.
- **Datos:** el repositorio no contiene datos reales de la empresa (Excel del ERP, precios, clientes, NIT). Solo datos ficticios.

---

## Contexto del proyecto

- **Empresa:** Distribuciones Aldana y Cía. S. en C., distribuidora mayorista del Huila.
- **Fase 1:** prototipo web estático (catálogo, carrito → cotización, app del tendero, catálogo para asesores, órdenes de compra a proveedores). En revisión por la gerencia.
- **Fase 2:** plataforma real; este repositorio documenta su diseño. Aprobación de la gerencia (por confirmar).
- **Metodología:** SDD (Software Design Documentation); diseño antes que código.
- **Equipo:** una persona diseña, desarrolla y opera la plataforma ([R-004](../15-project-control/risks.md#r-004)).
