# Changelog — 00-governance

Cambios de la carpeta `00-governance`.
Formato basado en [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/); las entradas más recientes van arriba.

## [Sin publicar]

### Cambiado

- 2026-12-11 — `git-conventions.md`: primer tag, `v0.1.0`.
- 2026-12-11 — `security-rules.md`: las rutas sin sesión no dan pistas sobre las cuentas, ni con el mensaje ni con el tiempo de respuesta (hallazgos S-02 y S-03).
- 2026-12-11 — `security-rules.md`: el tope de 5 intentos de los códigos de verificación resiste peticiones en paralelo, con la fila del código bloqueada al validarlo (hallazgo S-01 de la revisión de seguridad).
- 2026-12-09 — `security-rules.md`: los intentos al confirmar la contraseña cuentan para el bloqueo y, si lo causan, cierran esa sesión con aviso y correo al dueño.
- 2026-12-07 — `security-rules.md`: una sesión cerrada deja de servir al momento (revisión en cada petición y WebSocket cerrado con `4003`) y cerrar otras sesiones pide la contraseña; no hay "sesión principal" (ADR-006).
- 2026-12-07 — `tools.md`: fastexcel-reader para leer los reportes del ERP (ADR-020).
- 2026-12-05 — `security-rules.md`: `billing` como cartera (crea los clientes nuevos y descarga los cambios para el ERP) y un documento escrito por el cliente no revela nada del ERP (Q-017, Q-055).
- 2026-12-04 — `tools.md`: comparación de herramientas de carga (k6, JUnit 5, Gatling y JMeter); k6 remite a ADR-019.
- 2026-11-28 — `git-conventions.md`: un tag por versión de la plataforma en la documentación (TD-020).
- 2026-11-27 — `tools.md`: el registro de publicaciones de Spring Modulith como Outbox.
- 2026-11-27 — `security-rules.md`: la purga de Security ya corre en el worker (2:15 a. m., por tandas y con candado); los tokens se borran con su sesión.
- 2026-11-27 — `tools.md`: RustFS y el SDK de AWS para Java v2 en lugar de MinIO.
- 2026-11-26 — `security-rules.md`: cómo se crea el primer administrador (TD-021) y los límites de peticiones. `tools.md`: Bucket4j en la documentación consultada.
- 2026-11-26 — `security-rules.md`: nadie cambia su propio estado, suspender o desactivar cierra las sesiones, y a la última cuenta activa con `admin` tampoco se le puede suspender.
- 2026-11-26 — `security-rules.md`: las versiones legales sin aceptar se informan en `GET /me` sin bloquear, mientras se confirma si se exigen.
- 2026-11-26 — `security-rules.md`: ver y cerrar mis sesiones, y los cambios de contraseña o correo con la sesión abierta (piden la contraseña actual, cuentan para el bloqueo y avisan por correo).
- 2026-11-26 — `security-rules.md`: reglas de Google (qué valida la API, vínculo por el identificador de Google, una cuenta sin activar pierde su contraseña, el bloqueo no aplica y el límite por IP sí).
- 2026-11-26 — `security-rules.md`: reglas al asignar roles (cada rol a su tipo de usuario, siempre queda un `admin` activo, el cambio llega al token al renovarlo).
- 2026-11-26 — `security-rules.md`: los tokens de renovación se guardan con SHA-256; las contraseñas y los códigos, con Argon2id.
- 2026-11-25 — `security-rules.md`: la contraseña va de 12 a 128 caracteres, sin exigir mayúsculas ni símbolos (NIST SP 800-63B).
- 2026-11-25 — `git-conventions.md`: sección "Cuidar `main`". El plan gratuito de GitHub no aplica la protección en repositorios privados; se cuida con la regla de no fusionar en rojo y un hook `pre-push` local, con su código.
- 2026-11-21 — `tools.md`: los modelos DBML se validan solos con `@dbml/core` 11.1.0 en el workflow `docs` (antes, a mano en dbdiagram.io); son cuatro validaciones.
- 2026-11-21 — `tools.md`: jMolecules y ArchUnit para verificar la forma de los módulos hexagonales (ADR-018).
- 2026-11-21 — `README.md`: el equipo es una persona que diseña, desarrolla y opera; decía "por confirmar" (DD-015). `tools.md`: los diagramas que valida el workflow son 21 en 13 archivos (20 de 08-uml y el flujo de `ci-cd.md`).
- 2026-11-21 — `documentation-rules.md`: los diagramas son Mermaid. `security-rules.md`: enlaces al modelo de Security y al manejo de incidentes (DD-010, DD-011).
- 2026-11-21 — `git-conventions.md`: scope `product` agregado a la tabla.
- 2026-11-21 — `git-conventions.md`: scope `project-control` agregado a la tabla.
- 2026-11-21 — `git-conventions.md`: scope `training` agregado a la tabla.
- 2026-11-21 — `git-conventions.md`: scope `operations` agregado a la tabla.
- 2026-11-21 — `git-conventions.md`: scope `ux-ui` agregado a la tabla.
- 2026-11-20 — `tools.md`: SpotBugs con FindSecBugs entre las herramientas de seguridad.
- 2026-11-20 — `tools.md`: herramientas de pruebas de 11-quality (JUnit, AssertJ, JaCoCo, Spring Modulith, Playwright, Maestro y OWASP ASVS).
- 2026-11-20 — `git-conventions.md`: scope `quality` agregado a la tabla.
- 2026-11-20 — `tools.md`: revisión de enlaces internos; las tres validaciones corren en el workflow `docs`; herramientas de CI/CD, QA y seguridad de `10-devops`; documentación oficial consultada de Spring Boot y Expo.
- 2026-11-20 — `git-conventions.md`: scope `devops`; el workflow `docs` valida cada PR de este repositorio; reglas del monorepo del código (ramas cortas a `main`, scopes por módulo, protección de `main` y versiones con tags `vX.Y.Z`).
- 2026-11-20 — `tools.md`: Mermaid CLI para validar los diagramas de `08-uml`, con su constancia en el índice de diagramas.
- 2026-11-20 — `git-conventions.md`: scope `uml` agregado a la tabla.
- 2026-11-20 — `git-conventions.md`: scope `api` agregado a la tabla.
- 2026-11-20 — `security-rules.md`: rol `human_resources` (recursos humanos) con lo que puede y no puede hacer.
- 2026-11-20 — `security-rules.md`: rol `treasury` (tesorería) con lo que puede y no puede hacer.
- 2026-11-20 — `security-rules.md`: sección de firma de órdenes de compra; aprobación electrónica sin imagen, con contraseña al firmar y código de verificación (ADR-015).
- 2026-11-20 — `git-conventions.md`: scope `data` agregado a la tabla.
- 2026-11-19 — `git-conventions.md`: scope `architecture` agregado a la tabla.
- 2026-11-19 — `git-conventions.md`: scope `requirements` agregado a la tabla.
- 2026-11-19 — `git-conventions.md`: scope `domain` agregado a la tabla.
- 2026-11-19 — `git-conventions.md`: scope `context` agregado a la tabla.
- 2026-11-19 — `security-rules.md`: valores definidos para hash de contraseñas (Argon2id), historial, códigos de verificación, tokens, firma HS256, bloqueo, retención y ubicación del modelo de Security.
- 2026-11-19 — `git-conventions.md`: los PR se fusionan con merge commit.
- 2026-11-19 — `git-conventions.md`: se trabaja con una rama `tipo/scope` por paso y pull request a `main`, en vez de commits directos a `main`.

### Agregado

- 2026-11-20 — `tools.md`: herramientas de documentación, de diseño y validación (dbdiagram.io para DBML, Redocly CLI para OpenAPI), documentación oficial consultada y herramientas previstas para construir la plataforma.
- 2026-11-19 — `security-rules.md`: secretos, Ley 1581, autenticación, autorización, auditoría y retención.
- 2026-11-19 — `documentation-rules.md`: idioma, archivos, qué documentar, marca "(por confirmar)", formato y archivado.
- 2026-11-19 — `git-conventions.md`: formato de commits, scopes, changelogs y ramas.
- 2026-11-19 — `README.md` de la sección con las reglas base y el contexto del proyecto.
- 2026-11-19 — Este `CHANGELOG.md`.
