# ADR-001 — Monolito modular en lugar de microservicios

- **Fecha:** 2026-11-19
- **Estado:** Aceptada
- **Autor:** Cristofer Lozano

---

## Contexto

La plataforma tiene diez contextos de negocio ([mapa del dominio](../../02-domain/domain-map.md)). Hay que decidir si cada uno es un servicio aparte o un módulo dentro de una sola aplicación.

Restricciones:
- Equipo pequeño.
- Una sola empresa usa la plataforma.
- El volumen esperado es el de una distribuidora regional, no el de una plataforma masiva.
- Hace falta tiempo real (chat, stock) y tareas en segundo plano (vencer reservas, purgas, importaciones).

---

## Decisión

**Decidimos:** construir un **monolito modular**: una sola base de código con un módulo por contexto, que se ejecuta como tres procesos: API, worker (tareas en segundo plano) y tiempo real.

**Por qué:** da la separación por contextos que pide el dominio sin el costo de operar, desplegar y monitorear diez servicios. Si un módulo llega a necesitarlo, se puede separar después, porque los límites ya están trazados.

---

## Alternativas evaluadas

| Alternativa | A favor | En contra | Por qué no |
|-------------|---------|-----------|------------|
| Monolito modular | Un despliegue; transacciones locales; límites claros entre módulos | Exige disciplina para no cruzar módulos | — (elegida) |
| Microservicios | Escalar y desplegar cada servicio por separado | Mucha infraestructura, red entre servicios, datos distribuidos | Sobredimensionado para el equipo y el volumen |
| Monolito sin módulos | Lo más rápido al empezar | Todo termina acoplado con todo | Difícil de mantener y de separar después |

También se descartaron por sobreingeniería: varias empresas en la misma instalación (multi-tenant), jerarquía de roles y control de acceso por atributos (ABAC/ACL).

---

## Consecuencias

**Positivas:**
- Un solo repositorio de código y un solo despliegue.
- Las operaciones dentro de un módulo usan transacciones normales de base de datos.

**Negativas o costos:**
- Hay que vigilar que ningún módulo lea las tablas de otro (`RNF-MAN-01`).
- Los tres procesos comparten base de código: un error en un módulo puede afectar a los demás en el mismo despliegue.

**Documentos afectados:**
- [Mapa del dominio](../../02-domain/domain-map.md): cada contexto es un módulo.
- La carpeta 09 del SDD base (microservicios) no aplica: el detalle de cada módulo está en el dominio, los modelos de datos y los contratos de la API ([estado de la documentación](../../15-project-control/documentation-status.md)).
