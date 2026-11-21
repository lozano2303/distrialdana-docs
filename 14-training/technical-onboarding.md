# Onboarding técnico — Plataforma Distrialdana

> Guía para quien llega a desarrollar la plataforma: qué leer, en qué orden, cómo levantar todo y cómo hacer la primera contribución.
>
> **Estado:** borrador. La parte del código supone el monorepo propuesto ([ADR-017](../05-architecture/decisions/ADR-017-code-repository.md)); se ajusta cuando exista.

---

## Los dos repositorios

| Repositorio | Qué tiene | Cuándo se toca |
|-------------|-----------|----------------|
| `distrialdana-docs` (este) | El diseño: contexto, dominio, requisitos, arquitectura, datos, API, diagramas, devops, calidad, UX y operación | Cuando cambia una regla, un contrato, un modelo o una decisión |
| Monorepo del código (nombre por confirmar) | Backend, web, app, infraestructura y pruebas de carga | Al implementar |

**Regla:** si el código cambia una regla del negocio, un contrato o el modelo de datos, el documento cambia en el mismo trabajo ([code-review.md](../11-quality/code-review.md#reglas-del-negocio)).

---

## Día 1 — Contexto y entorno

### Mañana: accesos y entorno

- [ ] Acceso a los dos repositorios en GitHub.
- [ ] Herramientas instaladas: [local-setup.md](../10-devops/local-setup.md#requisitos).
- [ ] La plataforma corriendo en local: [local-setup.md](../10-devops/local-setup.md#pasos).
- [ ] `./mvnw verify` en verde en el equipo.

### Tarde: lo esencial (en este orden)

| # | Documento | Para entender | Tiempo |
|:-:|-----------|---------------|:------:|
| 1 | [git-conventions.md](../00-governance/git-conventions.md) | Commits, ramas, PR y versiones | 20 min |
| 2 | [01-context/overview.md](../01-context/overview.md) y [glossary.md](../01-context/glossary.md) | Qué es Distrialdana, quién usa la plataforma, qué significa cada palabra | 40 min |
| 3 | [05-architecture/overview.md](../05-architecture/overview.md) | Monolito modular, tres procesos, módulos y cómo se hablan | 40 min |
| 4 | [c4-containers](../08-uml/diagrams/c4-containers.md) y [c4-modules](../08-uml/diagrams/c4-modules.md) | Lo mismo, en dibujo | 15 min |
| 5 | [security-rules.md](../00-governance/security-rules.md) | Lo que nunca se hace: secretos, datos reales, datos personales | 20 min |

---

## Día 2 — El dominio

| # | Documento | Para entender |
|:-:|-----------|---------------|
| 1 | [domain-map.md](../02-domain/domain-map.md) | Los 11 módulos y cuál es principal |
| 2 | [entities-and-rules.md](../02-domain/entities-and-rules.md) | Las reglas: cajas, reservas de 5 minutos, plazos en horario laboral, firma de órdenes |
| 3 | [state-quote](../08-uml/diagrams/state-quote.md) y [seq-quote-flow](../08-uml/diagrams/seq-quote-flow.md) | El flujo principal: del carrito al pedido |
| 4 | [domain-events.md](../02-domain/domain-events.md) | Qué módulo avisa a cuál |
| 5 | [user-stories.md](../04-requirements/user-stories.md) | Lo que pide cada rol, con sus criterios de aceptación |
| 6 | Los ADR del módulo en el que vas a trabajar | Por qué está hecho así ([decisiones](../05-architecture/README.md#decisiones-registradas)) |

Después de leer, recorrer el código del módulo `quotes`: `domain/`, `application/`, `infrastructure/`, `api/` ([capas de un módulo](../11-quality/tdd-guide.md#capas-de-un-módulo)).

---

## Día 3 — Primera contribución

### La tarea

Algo pequeño y completo: una regla de validación, un mensaje de error, una consulta con su prueba. Marcada como "primera tarea" en el tablero (por confirmar la herramienta en `15-project-control`).

### Cómo

1. Rama corta desde `main`: `feat/HU-QUO-007-filtro-estado` ([git-conventions.md](../00-governance/git-conventions.md#repositorio-del-código)).
2. Prueba primero, después el código ([tdd-guide.md](../11-quality/tdd-guide.md)).
3. Si toca la API: el contrato en [07-api](../07-api/README.md) y su `x-roles`.
4. Si toca la base: una migración nueva ([migration-strategy.md](../06-data/migration-strategy.md)).
5. Antes del PR, la lista de [code-review.md](../11-quality/code-review.md) como autorrevisión.
6. PR con el CI en verde.

---

## Semana 1 — Profundizar

- [ ] Leer el modelo de datos del módulo ([06-data/models](../06-data/README.md)) y su contrato ([07-api/contracts](../07-api/README.md#contratos-por-módulo)).
- [ ] Entender el tiempo real: [realtime.md](../07-api/realtime.md) y [ADR-016](../05-architecture/decisions/ADR-016-realtime-event-delivery.md).
- [ ] Entender el Outbox: [ADR-002](../05-architecture/decisions/ADR-002-module-events-observer-outbox.md).
- [ ] Levantar QA con límites y correr el escenario de humo de k6 ([performance-testing.md](../11-quality/performance-testing.md)).
- [ ] Leer los patrones de interacción ([interaction-patterns.md](../12-ux-ui/interaction-patterns.md)): explican muchas decisiones del backend.

## Semana 2 — Con autonomía

- [ ] Una historia completa: dominio, caso de uso, API, migración, pruebas y, si aplica, pantalla.
- [ ] Revisar un PR de otra persona con la guía de revisión.
- [ ] Leer los runbooks ([runbooks.md](../13-operations/runbooks.md)): qué se hace cuando lo que escribiste falla en producción.

---

## Los 5 conceptos que hay que entender primero

| # | Concepto | En esta plataforma | Dónde |
|:-:|----------|--------------------|-------|
| 1 | **Monolito modular** | Un solo código, 11 módulos con límites estrictos; corre como API, tiempo real o worker | [ADR-001](../05-architecture/decisions/ADR-001-modular-monolith.md) |
| 2 | **Un módulo no toca los datos de otro** | Un schema de PostgreSQL por módulo, sin llaves foráneas entre módulos; se consulta por la interfaz pública o se escucha un evento | [modeling-conventions.md](../06-data/modeling-conventions.md) |
| 3 | **Eventos con Observer y Outbox** | Lo que no se puede perder se guarda en la misma transacción y lo entrega el worker | [ADR-002](../05-architecture/decisions/ADR-002-module-events-observer-outbox.md) |
| 4 | **El tiempo real solo avisa** | Se escribe siempre por REST; el socket entrega avisos y la pantalla vuelve a pedir el dato | [realtime.md](../07-api/realtime.md) |
| 5 | **El tiempo es un dato** | Reservas, plazos y purgas dependen de un `Clock` y del horario laboral; nada de `now()` directo | [tdd-guide.md](../11-quality/tdd-guide.md#probar-el-tiempo) |

### El recorrido de una petición

```
Web o app ─HTTPS─► Cloudflare ─► Caddy ─► API (controlador)
                                            │
                                            ▼
                                     Caso de uso (application)
                                            │  reglas del dominio (domain)
                                            ▼
                                     Repositorio (infrastructure) ─► PostgreSQL
                                            │  misma transacción: evento al Outbox
                                            ▼
                              NOTIFY realtime ─► Tiempo real ─► avisos a quien corresponde
                                            │
                              Worker ◄──────┘  entrega el Outbox a otros módulos, correos
```

---

## Preguntas frecuentes

| Pregunta | Respuesta |
|----------|-----------|
| ¿Cómo agrego una ruta? | Primero el contrato en [07-api](../07-api/README.md) con su `x-roles`, siguiendo [guidelines.md](../07-api/guidelines.md); después el código y su prueba de contrato y permisos |
| ¿Cómo agrego una tabla o columna? | Primero el modelo DBML en [06-data/models](../06-data/README.md); después una migración nueva, compatible con la versión anterior ([migration-strategy.md](../06-data/migration-strategy.md)) |
| ¿Cómo aviso a otro módulo? | Con un evento de dominio; si no se puede perder, por Outbox. Se agrega a [domain-events.md](../02-domain/domain-events.md) |
| ¿Puedo usar datos reales para probar? | **No.** Nunca salen de producción. Usa la semilla o el generador de QA ([environments.md](../10-devops/environments.md#datos-de-cada-ambiente)) |
| ¿Dónde están las contraseñas de la semilla? | En el `.env.example` del monorepo |
| ¿Cómo pruebo un plazo de 2 horas? | Con un `Clock` fijo o adelantado ([tdd-guide.md](../11-quality/tdd-guide.md#probar-el-tiempo)) |
| ¿Cómo veo los correos en local? | Mailpit, en `http://localhost:8025` |
| ¿Qué hago si algo dice "(por confirmar)"? | No inventarlo: preguntar y, cuando se decida, actualizar el documento |
| ¿Cómo valido un cambio en esta documentación? | El workflow `docs` lo hace en el PR; en local, [ci-cd.md](../10-devops/ci-cd.md#repositorio-de-documentación) |
