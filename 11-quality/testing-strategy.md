# Estrategia de pruebas — Plataforma Distrialdana

> Qué pruebas se escriben, con qué herramienta, cuánta cobertura se exige, en qué momento corre cada una y cómo se comprueba cada requisito no funcional.
>
> **Estado:** borrador. Las herramientas se confirman al crear el monorepo ([ADR-017](../05-architecture/decisions/ADR-017-code-repository.md)); sus versiones son las que traiga Spring Boot o las últimas estables en ese momento.

---

## La pirámide de la plataforma

```
                   ┌───────────────┐
                   │ E2E           │  pocas: los flujos críticos (qa-gate.md)
                   │ Playwright,   │  en QA, antes de cada versión
                   │ Maestro       │
               ┌───┴───────────────┴───┐
               │ Contrato y permisos   │  cada ruta contra su contrato
               │ respuestas vs OpenAPI │  y contra cada rol (x-roles)
           ┌───┴───────────────────────┴───┐
           │ Módulo                        │  un módulo arrancado solo,
           │ Spring Modulith               │  con sus eventos
       ┌───┴───────────────────────────────┴───┐
       │ Integración                           │  PostgreSQL 18, RustFS y Mailpit
       │ Testcontainers                        │  reales, en contenedores
   ┌───┴───────────────────────────────────────┴───┐
   │ Unitarias                                     │  muchas, rápidas:
   │ JUnit+AssertJ, Vitest (web), jest-expo (app)  │  reglas del dominio
   └───────────────────────────────────────────────┘

   Al costado, fuera de la pirámide, en QA: carga y estrés (k6) y seguridad (OWASP ZAP)
```

Como la plataforma es un monolito modular ([ADR-001](../05-architecture/decisions/ADR-001-modular-monolith.md)), se agrega un nivel que TuEvento no tenía: **pruebas por módulo**. En lugar de Pact, el contrato se prueba validando las respuestas reales contra los contratos de [07-api](../07-api/README.md), porque el productor y los consumidores viven en el mismo monorepo.

---

## Tipos de prueba

### 1. Unitarias

| Aspecto | Valor |
|---------|-------|
| Qué prueban | Agregados, objetos de valor, reglas y casos de uso: el carrito, la cotización, el código de la orden, los plazos en horario laboral |
| Aislamiento | Total: sin base de datos, sin red, sin Spring |
| Velocidad | Milisegundos por prueba |
| Herramientas | JUnit (Jupiter) y AssertJ en el backend; Vitest y Testing Library en la web; jest-expo y Testing Library de React Native en la app (TD-023) |
| Dobles | Fakes en memoria antes que mocks ([tdd-guide.md](./tdd-guide.md#dobles-de-prueba)) |
| Cuándo corren | En el equipo al guardar y en cada PR |

### 2. Integración

| Aspecto | Valor |
|---------|-------|
| Qué prueban | Repositorios contra PostgreSQL 18 real, migraciones de Flyway, almacén de archivos contra RustFS, correo contra Mailpit, bloqueos y concurrencia en la base |
| Aislamiento | Bajo: servicios reales en contenedores con **Testcontainers** |
| Velocidad | Segundos por prueba; los contenedores se reutilizan entre pruebas |
| Cubren | El camino feliz y los errores principales de cada adaptador |
| Cuándo corren | En cada PR (`./mvnw verify`); en el equipo antes de abrir el PR |

### 3. Módulo

| Aspecto | Valor |
|---------|-------|
| Qué prueban | Un módulo arrancado solo, con sus dependencias simuladas: que haga su trabajo y publique los eventos esperados ([domain-events.md](../02-domain/domain-events.md)) |
| Herramientas | **Spring Modulith**: `@ApplicationModuleTest` y `Scenario` para los eventos; `ApplicationModules.verify()` para que ningún módulo use clases internas de otro (`RNF-MAN-01`) |
| Cuándo corren | En cada PR |

### 4. Contrato y permisos

| Aspecto | Valor |
|---------|-------|
| Contrato | Cada respuesta de las pruebas de la API se valida contra el contrato OpenAPI de su módulo: campos, tipos, códigos y Problem Details. Si el código cambia una respuesta sin cambiar el contrato, la prueba falla |
| Permisos | Por cada operación de los contratos, una prueba por rol: los roles de `x-roles` entran; los demás reciben `403` (o `401` sin sesión). Se generan desde los contratos ([security-testing.md](./security-testing.md#matriz-de-permisos)) |
| Herramientas | MockMvc. Cada respuesta pasa por `ContractValidator` (TD-002), que busca la operación y el status en el contrato del módulo y valida el cuerpo con **json-schema-validator** de networknt, en el dialecto de OpenAPI 3.1. Ver [Validación contra el contrato](#validación-contra-el-contrato) |
| Cuándo corren | En cada PR |

### Validación contra el contrato

Decidido en TD-002. Vive en las pruebas del backend (`ContractValidationConfiguration` y `ContractValidator`), no en la aplicación.

- **Qué revisa:** que la ruta y el método estén en el contrato, que el status esté declarado (siguiendo los `$ref` a `_common.yaml`), que el tipo de contenido sea el declarado y que el cuerpo cumpla su esquema. Si el contrato no tiene cuerpo, la respuesta tampoco puede tenerlo.
- **Las rutas (TD-003):** `ContractRoutesTests` revisa que cada ruta del código esté en su contrato y que cada operación del contrato tenga código. Las que todavía no se construyen van en `NOT_BUILT_YET`, cada una con la versión en que llega; al construirla se borra de ahí, y la prueba avisa si se olvida.
- **Qué no revisa:** las peticiones. Muchas pruebas mandan peticiones inválidas a propósito para revisar los `400`.
- **Dónde están los contratos:** la variable `DISTRIALDANA_DOCS`, o `distrialdana-docs` clonado al lado del monorepo, igual que `pnpm api:generate`. En CI, el job del backend trae `07-api/contracts` del `main` de este repo. Por eso, si un PR de código necesita un cambio de contrato, **el PR de docs se mezcla primero**.
- **Una prueba que simula a propósito una respuesta que el contrato no tiene** (por ejemplo, un `503` para revisar las trazas) la apaga con `distrialdana.test.contract-validation=false` y lo explica en un comentario.
- **Por qué no springdoc con oasdiff para las rutas:** pedía agregar springdoc a la aplicación y un paso más al CI. Comparar las rutas en una prueba, más la validación de cada respuesta, cubre lo mismo sin dependencias en producción.
- **Por qué no swagger-request-validator:** se probó y no entiende OpenAPI 3.1. Deja pasar un número donde va `type: [string, 'null']` (60 campos de los contratos), toma `type: 'null'` como "cualquier cosa" y rechaza las propiedades de un `allOf` en cada parte. networknt implementa JSON Schema 2020-12, que es el de 3.1, y `ContractValidatorTests` cubre esos casos.

### 5. De punta a punta (E2E)

| Aspecto | Valor |
|---------|-------|
| Qué prueban | Los flujos críticos completos, con toda la plataforma levantada ([qa-gate.md](./qa-gate.md#flujos-de-punta-a-punta)) |
| Herramientas | **Playwright** para la web; **Maestro** para la app de Expo, incluido el catálogo sin internet |
| Dónde | En QA, con la imagen candidata ([ci-cd.md](../10-devops/ci-cd.md#qa)) |
| Cuándo | Antes de cada versión. Son pocas a propósito: son lentas y frágiles |

### 6. Carga, estrés y seguridad

Fuera de la pirámide porque no prueban una función, sino cómo se comporta la plataforma completa. Corren en QA:

- Carga, estrés, pico, resistencia, concurrencia y tiempo real con k6: [performance-testing.md](./performance-testing.md).
- Escaneo de la aplicación, de las imágenes y de las dependencias: [security-testing.md](./security-testing.md).

---

## Cobertura

Se mide con **JaCoCo** en el backend, con la cobertura de Vitest en la web y con la de jest-expo en la app (TD-023).

| Capa | Líneas | Ramas |
|------|:------:|:-----:|
| Dominio (`domain`) | 90 % o más | 85 % o más |
| Aplicación (casos de uso) | 80 % o más | 75 % o más |
| Infraestructura y API | 60 % o más | — |
| Web y app (lógica, no estilos) | 70 % o más | — |

- **La cobertura nunca baja.** Si un PR baja la cobertura general, el CI falla y se agregan pruebas en el mismo PR. Todavía no está en el CI: hace falta comparar el reporte de JaCoCo del PR con el de `main` (por confirmar cómo, sin un servicio de pago).
- Las metas por capa ya las revisa JaCoCo en `./mvnw verify`. Los paquetes se reconocen por su nombre: `domain`; `application` o `service`; `infrastructure`, `persistence`, `api` o `web` ([ADR-018](../05-architecture/decisions/ADR-018-module-internal-structure.md)).
- La cobertura es una señal, no la meta: una prueba sin aserciones da cobertura y no prueba nada. Por eso quien revisa mira las pruebas ([code-review.md](./code-review.md)).
- Las capas dentro de cada módulo siguen la [guía de TDD](./tdd-guide.md#capas-de-un-módulo) (por confirmar en el código).

---

## Qué corre en cada momento

| Momento | Unitarias | Integración | Módulo | Contrato y permisos | E2E | Carga y estrés | Seguridad |
|---------|:---------:|:-----------:|:------:|:-------------------:|:---:|:--------------:|:---------:|
| En el equipo, al guardar | ✓ | | | | | | |
| En el equipo, antes del PR | ✓ | ✓ | ✓ | ✓ | | | |
| Pull request | ✓ | ✓ | ✓ | ✓ | | | Dependencias y archivos (Trivy), código (SpotBugs con FindSecBugs) y secretos (gitleaks) |
| Merge a `main` | ✓ | ✓ | ✓ | ✓ | | | Imágenes (Trivy) |
| QA, antes del tag | | | | | ✓ | ✓ | OWASP ZAP |

Detalle de cada pipeline en [ci-cd.md](../10-devops/ci-cd.md).

---

## Cómo se comprueba cada requisito no funcional

| Requisito | Prueba | Nivel |
|-----------|--------|-------|
| `SEG-01` Contraseñas con Argon2id | El hash guardado usa Argon2id con los parámetros exigidos | Unitaria |
| `SEG-02` Códigos y tokens solo como hash | Después de crear un código o token, la base no tiene el valor en texto plano | Integración |
| `SEG-03` Token de acceso de 15 minutos | El token vence a los 15 minutos (reloj controlado); la llave tiene 256 bits o más | Unitaria |
| `SEG-04` Rotación del token de renovación | Reusar un token ya cambiado revoca la sesión completa | Integración |
| `SEG-05` Bloqueo por intentos | El sexto intento en 15 minutos responde `423`; el intento 21 por IP responde `429` | Integración |
| `SEG-06` Solo HTTPS | Caddy redirige HTTP a HTTPS; ZAP no encuentra contenido sin cifrar | Seguridad en QA |
| `SEG-07` Permiso en el servidor | Matriz de permisos generada desde `x-roles` | Contrato y permisos |
| `SEG-08` Sin secretos en el código | gitleaks en cada PR | Pipeline |
| `SEG-09` Archivos solo con cuenta verificada | Sin correo verificado, `403`; pasado el límite de envíos, `429` | Integración |
| `SEG-10` Formularios públicos | Límite por IP y verificación contra bots en contacto y registro | Integración |
| `SEG-11` Denegación de servicio | Límite por IP responde `429` con `Retry-After`; la plataforma se recupera después del pico | Integración y estrés |
| `SEG-12` Firma con identidad | Sin token de reautenticación o con uno vencido, `401`; no se guarda imagen de firma; la verificación detecta un contenido cambiado | Integración |
| `PRI-01` Autorización antes de guardar | Sin aceptar la política, no se crea la cuenta ni la PQRSF | Integración |
| `PRI-02` Evidencia de la autorización | La aceptación guarda usuario, versión, fecha e IP | Integración |
| `PRI-03` Registros sin datos sensibles | Una prueba revisa que los registros de un flujo completo no tengan contraseñas, tokens ni códigos | Integración |
| `PRI-04` Documentos personales privados | Matriz de permisos sobre hojas de vida y soportes; enlace firmado vencido no descarga | Contrato y permisos |
| `PRI-05` Borrado a los 90 días | El proceso nocturno, con reloj adelantado, borra el archivo y conserva el registro | Integración |
| `REN-01` Catálogo en menos de 3 s | Lighthouse sobre el build, en modo celular, antes de cada versión ([public-site.md](../12-ux-ui/public-site.md#cómo-se-comprueba)). Dentro de Playwright, por confirmar | E2E |
| `REN-02` API p95 menor a 500 ms | Umbral de k6 | Carga |
| `REN-03` Buscador en menos de 1 s | Umbral de k6 en la búsqueda | Carga |
| `REN-04` Usuarios simultáneos | Escenarios de carga y pico | Carga |
| `DIS-01` Disponibilidad | Chequeo externo y SLO en Grafana Cloud ([observability.md](../13-operations/observability.md#metas-de-disponibilidad-slo)) | Producción |
| `DIS-02` Respaldos | Prueba de restauración mensual ([backup-and-recovery.md](../13-operations/backup-and-recovery.md#prueba-de-restauración)) | Producción |
| `TRE-01` Chat en menos de 2 s | Tiempo entre enviar y recibir por STOMP, bajo carga | Carga (tiempo real) |
| `TRE-02` Mensaje no se pierde | Mensaje a alguien desconectado queda guardado y genera aviso | Módulo |
| `TRE-03` Stock al día | Una reserva llega a otro usuario suscrito en segundos | Integración y carga |
| `OFF-01` Catálogo sin internet | Descargar, cortar la red y navegar | E2E (Maestro) |
| `OFF-02` Solo lo que cambió | La segunda descarga trae solo lo modificado | Integración |
| `OFF-03` Descarga cortada | Cortar a la mitad: el catálogo anterior sigue usable y la descarga se retoma | E2E (Maestro) |
| `OFF-04` Tamaño máximo | Se mide el tamaño de la descarga con el catálogo completo de QA | E2E |
| `CON-01` Nunca más cajas de las que hay | Muchos clientes a la vez por la última caja: solo uno la reserva | Integración y concurrencia (k6) |
| `CON-02` Reservas que vencen | Con reloj controlado: 5 minutos en el carrito; 2 horas laborales en revisión y cotizada; fuera del horario no cuenta | Unitaria e integración |
| `CON-03` Eventos sin duplicar efectos | Entregar el mismo evento dos veces no repite el efecto | Módulo |
| `CON-04` Eventos que no se pierden | Fallo simulado después de guardar: el worker entrega el evento al reintentar | Integración |
| `CON-05` Contra el acaparamiento | Sin cuenta vinculada no reserva; tope por presentación, sumando las cotizaciones abiertas; máximo 2 cotizaciones abiertas y 3 cancelaciones al día | Integración |
| `USA-01` Sin desborde desde 390 px | Playwright en 390, 768 y 1280 px | E2E |
| `USA-02` Un solo catálogo y carrito | Revisión de diseño | `12-ux-ui` |
| `USA-03` Todo en español | Revisión de textos y plantillas de correo | Revisión |
| `USA-04` Navegadores | Playwright en Chromium, Firefox y WebKit (por confirmar la lista) | E2E |
| `USA-05` Accesibilidad | axe en las pruebas de Playwright contra WCAG 2.2 AA, más revisión con teclado | E2E |
| `MAN-01` Cada módulo con sus datos | `ApplicationModules.verify()` en `ModularityTests` (TD-001). Un solo usuario de base para la aplicación (TD-006) | Módulo |
| `MAN-02` El formato del ERP no se filtra | Prueba de arquitectura: solo `erp_integration` conoce los nombres del ERP | Módulo |
| `MAN-03` Fechas con zona | Prueba sobre el esquema: ninguna columna de fecha sin zona horaria | Integración |
| `AUD-01` Acciones sensibles registradas | Cada acción sensible deja quién, qué, antes, después y cuándo | Integración |
| `AUD-02` Archivos con historia | Reemplazar crea versión y registro; la imagen vieja se borra a los 45 días | Integración |
| `AUD-03` Purga de seguridad | El proceso nocturno borra a los 90 y 30 días | Integración |
| `AUD-04` Evidencia que no se borra | La purga no toca auditoría, historiales ni aceptaciones | Integración |

---

## Reglas para las pruebas

- **El tiempo se controla.** Los plazos (reservas, recordatorios, horario laboral, purgas) dependen de la hora: el código recibe un `Clock` y las pruebas lo fijan o lo adelantan. Ninguna prueba espera minutos reales.
- **Los festivos de Colombia** se prueban con fechas conocidas, incluidos los que se mueven al lunes.
- **Datos de prueba:** constructores de objetos de prueba (*builders*) en el código de pruebas; la semilla de local y QA, aparte ([environments.md](../10-devops/environments.md#datos-de-cada-ambiente)). Nunca datos reales.
- **Cada prueba deja la base como la encontró**, o usa su propio schema o transacción.
- **Una prueba que falla a veces** (*flaky*) se arregla o se aísla esa misma semana. No se vuelve a correr hasta que pase.
- **Un error encontrado en QA o en producción** se reproduce primero con una prueba que falla; después se arregla.
