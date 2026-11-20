# Índice de diagramas — Plataforma Distrialdana

> Registro de todos los diagramas: qué muestra cada uno, de qué documento sale y cuándo se revisó.
>
> **Se actualiza** cada vez que se agrega o cambia un diagrama.

---

## Cuándo hacer un diagrama

- Cuando un flujo pasa por tres o más actores, procesos o módulos.
- Cuando algo tiene un ciclo de vida con varios estados.
- Cuando hay que explicarle la plataforma a alguien que no es técnico.

No se hace un diagrama para un flujo de dos pasos, ni para "tener documentación": si nadie lo va a mantener, mejor no existe.

---

## Nombres

```
[tipo]-[nombre].md

  c4-…     arquitectura (contexto, contenedores, módulos)
  uc-…     casos de uso
  state-…  ciclo de vida de una entidad
  seq-…    secuencia de un flujo
```

---

## Registro

| Diagrama | Tipo | Muestra | Sale de | Revisado | Valida |
|----------|------|---------|---------|----------|:------:|
| [c4-context](./diagrams/c4-context.md) | C4 nivel 1 | Usuarios por rol y sistemas externos | [overview.md](../05-architecture/overview.md#contexto-del-sistema) | 2026-11-20 | ✅ |
| [c4-containers](./diagrams/c4-containers.md) | C4 nivel 2 | Web, app, API, tiempo real, worker, PostgreSQL, MinIO y cómo se hablan | [overview.md](../05-architecture/overview.md#contenedores), ADR-014, ADR-016 | 2026-11-20 | ✅ |
| [c4-modules](./diagrams/c4-modules.md) | Módulos | Los 11 módulos y los eventos entre ellos | [domain-events.md](../02-domain/domain-events.md) | 2026-11-20 | ✅ |
| [uc-by-role](./diagrams/uc-by-role.md) | Casos de uso | Qué hace cada rol, en seis diagramas por área, con el código de cada historia | [user-stories.md](../04-requirements/user-stories.md) | 2026-11-20 | ✅ |

---

## Validación

Cada bloque `mermaid` se dibuja con **Mermaid CLI** (`mmdc`). Un diagrama válido genera su imagen sin errores; la imagen no se guarda en el repositorio, solo sirve para comprobar.
