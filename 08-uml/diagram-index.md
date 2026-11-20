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
| _Se llena a medida que se agregan._ | | | | | |

---

## Validación

Cada bloque `mermaid` se dibuja con **Mermaid CLI** (`mmdc`). Un diagrama válido genera su imagen sin errores; la imagen no se guarda en el repositorio, solo sirve para comprobar.
