# ADR-019 — Pruebas de carga con k6; JUnit 5 para la concurrencia

- **Fecha:** 2026-12-04 (registra la elección de k6 del 2026-11-20)
- **Estado:** Aceptada
- **Autor:** Cristofer Lozano

---

## Contexto

Antes de contratar el VPS hay que saber cuánta carga aguanta la plataforma con los límites del plan ([ADR-014](./ADR-014-infrastructure.md)). Varios requisitos solo se comprueban con carga:

- Tiempo de respuesta y búsqueda (`RNF-REN-02`, `RNF-REN-03`).
- Usuarios simultáneos (`RNF-REN-04`).
- Volver a las metas al bajar la carga (`RNF-SEG-11`).
- Chat y stock en tiempo real con muchas conexiones (`RNF-TRE-01`, `RNF-TRE-03`).
- Nunca reservar más cajas de las que hay (`RNF-CON-01`).

Hace falta una herramienta que simule cientos o miles de usuarios y mida percentiles. El backend ya se prueba con JUnit 5 ([testing-strategy.md](../../11-quality/testing-strategy.md)), y la pregunta es si alcanza con él o hace falta otra.

Restricciones:
- Una sola persona escribe y corre las pruebas.
- Sin presupuesto para herramientas pagas.
- El generador de carga no puede competir por CPU con la plataforma: los límites del plan quedarían falseados.

---

## Decisión

**Decidimos:** usar **k6** para las pruebas de carga, estrés, pico y resistencia, y **JUnit 5** para la concurrencia que tiene que dar un resultado exacto.

**Por qué:** son dos preguntas distintas.

| Pregunta | Herramienta | Ejemplo |
|----------|-------------|---------|
| ¿Cuánto aguanta y qué tan rápido responde? | **k6** | 1.200 usuarios en el pico con p95 menor a 500 ms |
| ¿Queda bien cuando muchos llegan a la vez? | **JUnit 5** | Una ráfaga de contraseñas solo prueba 5 antes del bloqueo; de 10 cajas, nunca se reservan 11 |

k6 corre fuera de la plataforma, le pega por HTTP como un cliente y trae lo que la carga necesita:
- Usuarios virtuales con rampas (`ramping-vus`).
- Metas como umbrales (`thresholds`) que hacen fallar la corrida.
- Percentiles y un resumen en JSON.

---

## Alternativas evaluadas

| Alternativa | A favor | En contra | Por qué no |
|-------------|---------|-----------|------------|
| **k6** | Scripts cortos en JavaScript; umbrales que fallan la corrida; corre en un contenedor aparte; consume poco por usuario virtual; WebSocket incluido. Ya se usó en TuEvento | Otro lenguaje fuera del stack de Java; no entra en `./mvnw verify`; STOMP hay que armarlo sobre WebSocket a mano | — (elegida) |
| **JUnit 5** (con hilos o JUnitPerf) | Ya está en el proyecto, mismo lenguaje y mismo `verify` | No simula usuarios con rampas ni da percentiles; corre en la misma JVM o al lado y le roba CPU a la API medida; JUnitPerf solo repite una prueba | Responde si algo queda bien, no cuánto aguanta. Sí se usa para la concurrencia exacta |
| **Gatling** | JVM, con DSL en Java; plugin de Maven; buenos reportes HTML | Más pesado de montar y de correr; la versión con más funciones es paga | k6 hace lo mismo con menos montaje para una sola persona |
| **Apache JMeter** | Muy conocido; interfaz gráfica | Planes en XML difíciles de revisar en un PR; un hilo por usuario: necesita más máquina para generar la misma carga | Pesado y poco legible en Git |
| **Locust** | Scripts en Python; interfaz web | Otro lenguaje más; menos eficiente por usuario | No suma nada frente a k6 |

---

## Consecuencias

**Positivas:**
- La primera medición respondió la pregunta del plan: el KVM 2 no alcanza y el KVM 4 sí, con el catálogo optimizado ([performance-testing.md](../../11-quality/performance-testing.md)).
- Las metas son umbrales: "pasó la carga" significa lo mismo cada vez.
- La concurrencia exacta queda en JUnit 5, dentro del CI de cada PR.

**Negativas o costos:**
- k6 no corre en el CI de cada PR, sino a mano en QA ([ci-cd.md](../../10-devops/ci-cd.md#qa)). Una regresión de rendimiento se ve tarde.
- Hay que mantener scripts en JavaScript aparte del backend (`load-tests/` del monorepo).
- `RNF-CON-01` necesita las dos herramientas: JUnit 5 prueba que nunca haya stock negativo, y k6 (`K6-06`) que eso se cumpla con 500 clientes a la vez.

**Documentos afectados:**
- [tools.md](../../00-governance/tools.md)
- [performance-testing.md](../../11-quality/performance-testing.md)
- [testing-strategy.md](../../11-quality/testing-strategy.md)
- [ADR-014](./ADR-014-infrastructure.md)
