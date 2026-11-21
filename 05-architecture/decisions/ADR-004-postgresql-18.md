# ADR-004 — Base de datos PostgreSQL 18 y sus convenciones

- **Fecha:** 2026-11-19
- **Estado:** Aceptada
- **Autor:** Cristofer Lozano

---

## Contexto

Hay que elegir el motor de base de datos y fijar convenciones antes de escribir el modelo de datos de cada módulo.

---

## Decisión

**Decidimos:** usar **PostgreSQL 18**, con estas convenciones para todo el modelo:

| Convención | Regla |
|------------|-------|
| Fechas | Siempre `timestamptz` (con zona horaria) |
| Correos | Tipo `citext`, para que no importen mayúsculas y minúsculas |
| Códigos y tokens | Se guardan solo como hash |
| Llaves foráneas | Cada una con su índice explícito, porque PostgreSQL no los crea solo |
| Identificadores | Según [ADR-005](./ADR-005-identifiers-uuidv7.md) |
| Nombres | Tablas y columnas en inglés, según [ADR-008](./ADR-008-language.md) |

**Por qué:** PostgreSQL es libre, el equipo lo conoce y tiene lo que se necesita: `uuidv7()` nativo desde la versión 18, `citext`, `jsonb` para la auditoría y transacciones sólidas para el Outbox.

---

## Alternativas evaluadas

| Alternativa | A favor | En contra | Por qué no |
|-------------|---------|-----------|------------|
| PostgreSQL 18 | `uuidv7()` nativo; `citext`; `jsonb`; experiencia previa | — | — (elegida) |
| MySQL | Muy difundido | Sin `citext` ni `uuidv7()` nativos | Menos ajustado a las convenciones |
| Base de datos documental | Esquema flexible | Las reglas del dominio son relacionales | No encaja con el dominio |

También se descartó el particionado de tablas: el volumen esperado no lo necesita.

---

## Consecuencias

**Positivas:**
- Una sola base de datos para todos los módulos, con transacciones locales.

**Negativas o costos:**
- Cada módulo debe ser dueño de sus tablas aunque compartan base de datos (`RNF-MAN-01`). Se separan con **un schema por módulo** y sin llaves foráneas entre módulos ([modeling-conventions.md](../../06-data/modeling-conventions.md)).

**Documentos afectados:**
- Modelo de datos (`06-data`).
