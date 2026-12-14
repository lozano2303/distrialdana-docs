# ADR-018 — Estructura interna de los módulos: hexagonal donde hay reglas, capas simples donde no

- **Fecha:** 2026-11-21
- **Estado:** Aceptada
- **Autor:** Cristofer Lozano

---

## Contexto

El [ADR-001](./ADR-001-modular-monolith.md) decide cómo se divide el sistema: un monolito modular con un módulo por contexto del [mapa del dominio](../../02-domain/domain-map.md). Falta decidir cómo se ordena el código **dentro** de cada módulo. Hoy solo aparece como borrador en la [guía de TDD](../../11-quality/tdd-guide.md#capas-de-un-módulo).

Los once módulos no pesan lo mismo:

- **Con reglas de verdad:**
  - En Cotizaciones, la toma con un solo ganador, los plazos y los estados.
  - En Catálogo, las reservas de stock con bloqueo ([ADR-012](./ADR-012-stock-reservations.md)).
  - En Compras, la aprobación por lote ([ADR-015](./ADR-015-electronic-approval.md)).
  - En Mercadeo, las rutas con festivos.
  - En Integración con el ERP, la traducción de un formato que puede cambiar.
- **Casi solo guardar y consultar:** PQRSF, hojas de vida, ubicaciones, avisos y archivos.

Restricciones:
- Hay un solo desarrollador, así que cada capa de más es código que alguien tiene que mantener.
- Las reglas del negocio se escriben con TDD y deben probarse rápido, sin base de datos ([testing-strategy.md](../../11-quality/testing-strategy.md)).
- Ningún módulo usa las tablas ni las clases internas de otro (`RNF-MAN-01`).
- Solo Integración con el ERP conoce los nombres y códigos del ERP (`RNF-MAN-02`).
- Hoy el ERP llega por reportes subidos a mano. Más adelante podría haber una conexión directa (por confirmar).

TuEvento usaba N capas con DDD y hexagonal en todos los módulos por igual. Funcionó, pero ese mismo ADR ya anotaba el costo: sobreingeniería en las operaciones que son solo guardar y consultar. Además, los límites dependían de la disciplina del equipo.

---

## Decisión

**Decidimos:** DDD estratégico en todo el sistema y dos formas de módulo. El **hexagonal** (puertos y adaptadores) va en los módulos con reglas, y las **capas simples** en los demás. Spring Modulith comprueba los límites en las pruebas.

**Por qué:** el dominio aislado se paga solo donde hay reglas que probar o integraciones que pueden cambiar. En el resto, las interfaces y los mapeos son ceremonia que frena a una sola persona sin evitar errores.

### Qué forma lleva cada módulo

| Forma | Módulos | Por qué |
|-------|---------|---------|
| **Hexagonal** | `quotes`, `catalog`, `purchasing`, `merchandising`, `erp_integration` | Estados y transiciones, reglas sobre varias entidades, concurrencia o un sistema externo que puede cambiar |
| **Capas simples** | `customers`, `customer_service`, `security`, `notifications`, `storage`, `locations` | Sobre todo guardar, consultar y validar. Lo difícil de `security` lo resuelve Spring Security |

La tabla es el punto de partida (por confirmar al empezar cada módulo). Un módulo **sube a hexagonal** cuando cumple al menos una de estas condiciones:

- Tiene estados con transiciones que dependen de reglas.
- Tiene una regla que abarca varias entidades.
- Necesita bloqueos o tiene carreras entre usuarios.
- Habla con un sistema externo que se puede reemplazar.

Por ejemplo, `customer_service` sube si los estados de la PQRSF terminan teniendo plazos y escalamientos.

No hace falta reescribir el módulo de una vez: las reglas se van sacando del servicio a clases del dominio.

### Paquetes de un módulo hexagonal

```
co.distrialdana.quotes/           ← API pública del módulo: fachada, eventos y DTO que ven los demás
├── domain/                       ← agregados, objetos de valor y reglas. Sin Spring ni JPA
├── application/                  ← casos de uso; definen los puertos que necesitan (repositorio, reloj, correo)
├── infrastructure/               ← adaptadores de salida: JPA, Outbox, RustFS, SMTP
└── api/                          ← adaptadores de entrada: controladores REST y mensajes STOMP
```

### Paquetes de un módulo de capas simples

```
co.distrialdana.locations/        ← API pública del módulo
├── web/                          ← controladores
├── service/                      ← lógica y transacciones
└── persistence/                  ← entidades JPA y repositorios de Spring Data
```

El paquete base es `co.distrialdana`, en el monorepo `distrialdana` ([ADR-017](./ADR-017-code-repository.md)).

### Reglas para las dos formas

- **Lo público está en la raíz del módulo.** Para Spring Modulith, todo lo que hay en los subpaquetes es interno. Si otro módulo necesita algo de un subpaquete, se expone con `@NamedInterface` y no se abre todo el paquete.
- **Entre módulos, solo la fachada o los eventos** ([ADR-002](./ADR-002-module-events-observer-outbox.md)). Nunca un repositorio ni una entidad de otro módulo.
- **DDD táctico ligero:** agregados y objetos de valor donde hay reglas, por ejemplo `Quote`, `StockReservation` y `Money`. No se fuerzan fábricas, especificaciones ni repositorios genéricos.
- **En los módulos hexagonales, el dominio no conoce la base.** Las entidades JPA viven en `infrastructure/` y se traducen al dominio y desde él. Es más código, pero es lo que permite probar las reglas sin base de datos.
- **Los DTO de la API se generan desde los contratos** de [07-api](../../07-api/README.md) o se escriben a mano en `api/` o `web/` (por confirmar la herramienta). El dominio no los usa.

### Cómo se comprueba

| Qué | Herramienta | Dónde |
|-----|-------------|-------|
| Ningún módulo usa clases internas de otro y no hay ciclos entre módulos | Spring Modulith, `ApplicationModules.verify()` | Pipeline de PR ([ci-cd.md](../../10-devops/ci-cd.md#pipeline-de-pull-request)) |
| En los módulos hexagonales, las dependencias van hacia el dominio | jMolecules, con sus anotaciones de arquitectura hexagonal en los paquetes, y la verificación `JMoleculesArchitectureRules.ensureHexagonal(…)` sumada a la de Spring Modulith | El mismo test |
| `domain/` no importa nada de Spring (`org.springframework`) ni de JPA (`jakarta.persistence`) | Una regla de ArchUnit | El mismo test |

### Actualización (2026-12-02): `catalog` empieza en capas simples

La revisión técnica del 2 de diciembre encontró que `catalog` no sigue la tabla: está en `service/` y `web/`, con el SQL en los servicios, y no tiene `domain/`. Se reconcilia así, con las reglas de este mismo ADR:

- **Lo que hay es guardar y consultar.** `catalog` tiene hoy el catálogo público (HU-CAT-001 a 003) y la administración: listas, filtros, búsqueda, crear, cambiar y desactivar. Ninguna de esas partes cumple una condición para subir a hexagonal, así que va en **capas simples**, como `locations`.
- **Sube a hexagonal con las reservas.** Las reservas de stock con bloqueo ([ADR-012](./ADR-012-stock-reservations.md)) cumplen la condición de bloqueos y carreras entre usuarios. Cuando se construyan (v0.2), las reglas de la reserva van a `catalog/domain/`, con sus puertos en `application/`, y lo que hoy está en capas se queda como está o se va moviendo, sin reescribirlo de una vez.
- **La verificación llega con el primer módulo hexagonal.** jMolecules y la regla de ArchUnit de la tabla "Cómo se comprueba" todavía no están en el monorepo porque no hay ningún `domain/`. Hoy solo corre `ApplicationModules.verify()`. Las dos se agregan en el mismo trabajo que cree el primer `domain/`, sea el de las reservas o el de `quotes`.
- **La cobertura del 90 % de `domain/` tampoco aplica todavía.** La regla de JaCoCo ya está en el `pom.xml`, pero no encuentra paquetes que medir. Empieza a contar sola con el primer `domain/`.

La tabla de arriba queda igual: es la forma a la que llega cada módulo, no la de su primer día.

### Actualización (2026-12-07): `erp_integration` es el primer módulo hexagonal

La importación de reportes (HU-ERP-001) llegó antes que las reservas, así que `erp_integration` estrena la forma hexagonal y su verificación:

- **Paquete `co.distrialdana.erp`.** El módulo se llama `erp_integration` en la documentación y en el esquema; el paquete de Java es `erp` porque Java no lleva guion bajo en los nombres de paquete por convención.
- **Las cuatro carpetas.** `domain/` lee el reporte y decide qué fila entra, sin Spring ni la librería de Excel; `application/` tiene los casos de uso y los puertos; `infrastructure/` guarda en PostgreSQL, lee el Excel con fastexcel ([ADR-020](./ADR-020-excel-reports-fastexcel.md)) y habla con los otros módulos por su interfaz pública; `api/` es el controlador y el trabajo del worker.
- **jMolecules y ArchUnit ya corren.** Las carpetas llevan las anotaciones de jMolecules y `ModularityTests` revisa la arquitectura hexagonal en modo `LENIENT`: los adaptadores pueden usar los tipos del dominio, pero el dominio no ve los adaptadores. Una regla aparte prohíbe que `domain/` dependa de Spring, de JPA o de la librería de Excel.
- **La cobertura del 90 % de `domain/` ya cuenta.** JaCoCo la mide desde este módulo.

### Actualización (2026-12-14): `quotes` y las reservas de `catalog`

Con la API del carrito (HU-QUO-001):

- **`quotes` nace hexagonal,** con las cuatro carpetas. Las sucursales y el stock le llegan por puertos, que se resuelven con la interfaz pública de `customers` y de `catalog`.
- **`catalog` sube solo en las reservas.** Sus reglas van en `domain/` y `application/`, con el SQL en `infrastructure/` y el trabajo del worker en `api/`. Las listas, el detalle y la administración siguen en capas simples, en `service/` y `web/`.
- **Las dependencias van en un solo sentido:** `quotes` usa `catalog` y `customers`; `catalog` usa `customers`, para saber si una agencia atiende al cliente; `customers` no usa a ninguno de los dos.

---

## Alternativas evaluadas

| Alternativa | A favor | En contra | Por qué no |
|-------------|---------|-----------|------------|
| Hexagonal donde hay reglas y capas simples en el resto, verificado con Spring Modulith | Esfuerzo donde importa; límites comprobados por las pruebas | Dos formas que conocer; hay que decidir cuándo un módulo sube | — (elegida) |
| Hexagonal en todos los módulos (como TuEvento) | Una sola forma; todo aislado | Puertos, adaptadores y mapeos también en los módulos de solo guardar y consultar | El costo ya se vio en TuEvento y aquí hay un solo desarrollador |
| Capas simples en todo (controlador, servicio y repositorio) | Lo más rápido al empezar; es lo estándar en Spring | Las reglas de cotizaciones y reservas terminan repartidas en servicios que necesitan base de datos para probarse; el formato del ERP se filtra | Choca con TDD y con `RNF-MAN-02` |
| Clean Architecture completa (entidades, casos de uso, gateways, presenters) | Muy aislada | Muchas capas y clases por cada caso de uso | Demasiada ceremonia para el tamaño del equipo |
| Límites solo por convención, sin verificarlos | Nada que configurar | Depende de la disciplina; se rompe sin que nadie lo note | Era el punto débil que anotaba TuEvento; una prueba lo atrapa antes del PR |

---

## Consecuencias

**Positivas:**
- Las reglas importantes se prueban en milisegundos, sin Spring ni base de datos ([tdd-guide.md](../../11-quality/tdd-guide.md)).
- Si el ERP llega a tener conexión directa, se agrega un adaptador nuevo en `erp_integration` y el resto no cambia.
- Un módulo que cruza los límites de otro rompe el pipeline, no la revisión de código.
- Los módulos simples se escriben rápido y con lo estándar de Spring.

**Negativas o costos:**
- En los módulos hexagonales hay que mantener mapeos entre las entidades JPA y el dominio.
- Hay dos formas de módulo, y alguien nuevo tiene que entender cuál lleva cada uno ([technical-onboarding.md](../../14-training/technical-onboarding.md)).
- Decidir que un módulo sube a hexagonal es un juicio. Se apoya en las condiciones de arriba y se anota en el CHANGELOG del monorepo.

**Documentos afectados:**
- [tdd-guide.md](../../11-quality/tdd-guide.md#capas-de-un-módulo): las capas dejan de estar "por confirmar" y se distinguen las dos formas.
- [ci-cd.md](../../10-devops/ci-cd.md#pipeline-de-pull-request): los límites entre módulos se verifican con Spring Modulith, y la forma hexagonal con jMolecules y ArchUnit.
- [overview.md](../overview.md#módulos): la forma de cada módulo.
