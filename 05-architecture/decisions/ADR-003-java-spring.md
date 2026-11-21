# ADR-003 — Backend en Java con Spring

- **Fecha:** 2026-11-19
- **Estado:** Aceptada
- **Autor:** Cristofer Lozano

---

## Contexto

Hay que elegir el lenguaje y el framework del backend: la API, el worker y el proceso de tiempo real.

---

## Decisión

**Decidimos:** usar **Java con Spring** (Spring Boot, Spring Security y Spring Data).

**Por qué:** es el stack que el equipo ya domina, por el proyecto anterior, y cubre lo que pide la plataforma: seguridad con JWT y Google, acceso a PostgreSQL, eventos dentro del proceso, tareas programadas y conexiones en tiempo real.

**Versiones:** Java 25 LTS (Eclipse Temurin) y Spring Boot 4, la última estable al crear el monorepo ([local-setup.md](../../10-devops/local-setup.md#requisitos)).

---

## Alternativas evaluadas

| Alternativa | A favor | En contra | Por qué no |
|-------------|---------|-----------|------------|
| Java + Spring | Experiencia previa del equipo; ecosistema maduro | Más configuración que otros stacks | — (elegida) |
| Node.js + TypeScript | Mismo lenguaje en frontend y backend | Sin experiencia previa del equipo en este tipo de backend | El equipo ya domina Spring |
| Python + FastAPI | Rápido de escribir | Sin experiencia previa del equipo | El equipo ya domina Spring |

---

## Consecuencias

**Positivas:**
- Se reutiliza lo aprendido en el proyecto anterior.
- Spring trae soporte para Argon2id, OAuth2 con Google y eventos dentro de la aplicación.

**Negativas o costos:**
- El frontend se eligió por separado: [ADR-013](./ADR-013-frontend.md).

**Documentos afectados:**
- Guía del stack: [local-setup.md](../../10-devops/local-setup.md) y [tdd-guide.md](../../11-quality/tdd-guide.md).
