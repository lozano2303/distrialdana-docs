# Herramientas del proyecto — Distrialdana

> Qué herramientas se usan para escribir, diseñar y validar la documentación, y cuáles se usarán al construir la plataforma.
> Sirve como constancia de con qué se hizo y cómo se comprueba cada cosa.

---

## Documentación

| Herramienta | Para qué | Dónde se ve |
|-------------|----------|-------------|
| Markdown | Todos los documentos | Todo el repositorio |
| [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) | Formato de los `CHANGELOG.md` | Un changelog por carpeta |
| Conventional Commits | Mensajes de commit | [git-conventions.md](./git-conventions.md) |
| Git y GitHub | Versiones, ramas por carpeta y pull requests con merge commit | [git-conventions.md](./git-conventions.md) |

---

## Diseño y validación

| Qué se valida | Formato | Herramienta | Cómo | Constancia |
|---------------|---------|-------------|------|------------|
| Modelos de datos (11 y el completo) | DBML | **`@dbml/core`** `11.1.0` con el script [build-dbml.mjs](../.github/scripts/build-dbml.mjs); [dbdiagram.io](https://dbdiagram.io) para verlos | `node .github/scripts/build-dbml.mjs --check`: valida los 11 modelos, arma el completo, revisa que cada referencia entre módulos apunte a una tabla que existe y que el completo guardado esté al día | La marca del workflow `docs` en cada PR. Las reglas de formato están en [modeling-conventions.md](../06-data/modeling-conventions.md#formato-de-los-modelos) |
| Diagramas (21 en 13 archivos: 20 de 08-uml y 1 de ci-cd.md) | Mermaid dentro de Markdown | **Mermaid CLI** `12.2.0` | `npx -p @mermaid-js/mermaid-cli mmdc`, que dibuja cada bloque `mermaid` del archivo | [08-uml/diagram-index.md](../08-uml/diagram-index.md#validación): fecha, versión y resultado de cada archivo. Hoy los 12 válidos |
| Enlaces internos | Markdown | Script propio [check-links.mjs](../.github/scripts/check-links.mjs) | `node .github/scripts/check-links.mjs` desde la raíz: cada enlace relativo apunta a un archivo y a un título que existen | La marca del workflow `docs` en cada PR |
| Contratos de la API (11) | OpenAPI 3.1 | **Redocly CLI** `2.82.0` | `npx @redocly/cli lint`, con las reglas de [redocly.yaml](../07-api/redocly.yaml) | [07-api/validation.md](../07-api/validation.md): fecha, versión y resultado de cada contrato. Hoy los 11 válidos, sin errores ni advertencias |

Las cuatro validaciones corren solas en cada pull request con el workflow [`docs`](../.github/workflows/docs.yml) de GitHub Actions ([ci-cd.md](../10-devops/ci-cd.md#repositorio-de-documentación)).

---

## Documentación oficial consultada

Para no escribir de memoria, las decisiones técnicas se revisaron contra la documentación vigente de cada herramienta.

| Tema | Fuente | Dónde se usó |
|------|--------|--------------|
| Contraseñas con Argon2 | Spring Security | [security-rules.md](./security-rules.md) |
| Autenticación en WebSocket, destinos de usuario y latidos | Spring Framework y Spring Security | [ADR-010](../05-architecture/decisions/ADR-010-realtime-websocket-stomp.md), [realtime.md](../07-api/realtime.md) |
| Errores con Problem Details (RFC 9457) | Spring Boot | [guidelines.md](../07-api/guidelines.md) |
| Límites de peticiones (token bucket) | Bucket4j | [guidelines.md](../07-api/guidelines.md#límites) |
| Flyway con un usuario propio | Spring Boot | [migration-strategy.md](../06-data/migration-strategy.md) |
| Catálogo sin internet y almacenamiento seguro | Expo (`expo-file-system`, `expo-sqlite`, `expo-secure-store`) | [ADR-009](../05-architecture/decisions/ADR-009-offline-catalog.md), [authentication.md](../07-api/authentication.md) |
| Protección y WebSocket | Cloudflare | [ADR-014](../05-architecture/decisions/ADR-014-infrastructure.md) |
| Límites de envío de correo | Ayuda de Google (Gmail y Google Workspace) | [deployment.md](../05-architecture/deployment.md) |
| `CHECK`, schemas y relaciones opcionales | DBML | [modeling-conventions.md](../06-data/modeling-conventions.md) |
| Referencias entre archivos | Especificación OpenAPI | [07-api/README.md](../07-api/README.md) |
| Imágenes en capas y `jarmode` | Spring Boot | [ci-cd.md](../10-devops/ci-cd.md#dockerfile-del-backend) |
| APK, canales y política `fingerprint` | Expo (EAS Build y EAS Update) | [release-app.md](../10-devops/release-app.md) |

---

## Para construir la plataforma

Decididas en los ADR; se usarán cuando empiece el código.

| Herramienta | Para qué | Decisión |
|-------------|----------|----------|
| Java + Spring | Backend: API, tiempo real y worker | [ADR-003](../05-architecture/decisions/ADR-003-java-spring.md) |
| PostgreSQL 18 | Base de datos | [ADR-004](../05-architecture/decisions/ADR-004-postgresql-18.md) |
| Flyway | Migraciones de la base | [migration-strategy.md](../06-data/migration-strategy.md) |
| React + Vite | Web | [ADR-013](../05-architecture/decisions/ADR-013-frontend.md) |
| Expo | App de campo | [ADR-013](../05-architecture/decisions/ADR-013-frontend.md) |
| RustFS y el SDK de AWS para Java v2 | Almacén de archivos compatible con S3 y su cliente | [ADR-011](../05-architecture/decisions/ADR-011-file-storage.md) |
| Docker Compose, Caddy y Cloudflare | Despliegue, proxy y protección | [ADR-014](../05-architecture/decisions/ADR-014-infrastructure.md) |
| k6 | Pruebas de carga y de estrés en QA | [ADR-019](../05-architecture/decisions/ADR-019-load-testing-k6.md) |
| fastexcel-reader | Leer los reportes del ERP en Excel (`.xlsx`); fastexcel arma los Excel ficticios de las pruebas | [ADR-020](../05-architecture/decisions/ADR-020-excel-reports-fastexcel.md) |
| GitHub Actions y GHCR | CI/CD e imágenes de contenedores | [ci-cd.md](../10-devops/ci-cd.md) |
| Testcontainers | Pruebas de integración con PostgreSQL 18 real | [ci-cd.md](../10-devops/ci-cd.md#pipeline-de-pull-request) |
| OWASP ZAP, Trivy, SpotBugs con FindSecBugs, gitleaks y Dependabot | Seguridad: la aplicación en QA, las imágenes, los secretos y las dependencias | [ci-cd.md](../10-devops/ci-cd.md) |
| JUnit, AssertJ, JaCoCo y Spring Modulith | Pruebas del backend, cobertura y límites entre módulos | [testing-strategy.md](../11-quality/testing-strategy.md) |
| Spring Modulith (registro de publicaciones) | Outbox de los eventos entre módulos | [ADR-002](../05-architecture/decisions/ADR-002-module-events-observer-outbox.md#cómo-quedó-el-outbox) |
| jMolecules y ArchUnit | Que los módulos hexagonales respeten sus capas y que el dominio no importe Spring ni JPA | [ADR-018](../05-architecture/decisions/ADR-018-module-internal-structure.md) |
| Playwright y Maestro | Flujos de punta a punta en la web y en la app | [qa-gate.md](../11-quality/qa-gate.md) |
| OWASP ASVS | Lista de verificación de seguridad | [security-testing.md](../11-quality/security-testing.md#asvs) |
| Mailpit | Atrapar los correos en local y QA | [environments.md](../10-devops/environments.md) |
| EAS Build y EAS Update | Publicar la app de campo | [release-app.md](../10-devops/release-app.md) |
| CapySoft Payment Sandbox | Pagos de prueba | [ADR-007](../05-architecture/decisions/ADR-007-payment-sandbox.md) |

---

## Pruebas de carga: por qué k6

La carga y la concurrencia responden preguntas distintas: k6 dice **cuánto aguanta** la plataforma y JUnit 5 dice si **queda bien** cuando muchos llegan a la vez. La decisión completa está en [ADR-019](../05-architecture/decisions/ADR-019-load-testing-k6.md).

| Herramienta | Simula usuarios con rampas | Percentiles y umbrales | Corre aparte de la API | Lenguaje | Resultado |
|-------------|:--------------------------:|:----------------------:|:----------------------:|----------|-----------|
| **k6** | ✅ | ✅ | ✅ | JavaScript | **Elegida** para carga, estrés, pico y resistencia |
| **JUnit 5** | ❌ | ❌ | ❌ | Java | Elegida para la concurrencia exacta (ráfagas, la última caja), no para la carga |
| Gatling | ✅ | ✅ | ✅ | Java, Scala o Kotlin | Sirve, pero cuesta más montarla para una sola persona |
| Apache JMeter | ✅ | ✅ | ✅ | XML con interfaz gráfica | Pesada y difícil de revisar en un PR |

---

## Si se agrega una herramienta

Se anota aquí con para qué sirve y dónde se decidió. Si sirve para validar algo, también se dice dónde queda la constancia de su resultado.
