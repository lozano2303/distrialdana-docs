# Changelog — 10-devops

Cambios de la carpeta `10-devops`.
Formato basado en [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/); las entradas más recientes van arriba.

## [Sin publicar]

### Cambiado

- 2026-12-16 — `environments.md`: la pasarela de prueba en el perfil `payments` con su imagen publicada, y las variables `DISTRIALDANA_PAYMENTS_SANDBOX_URL`, `_PUBLIC_URL`, `_KEY` y `DISTRIALDANA_PAYMENTS_WEBHOOK_SECRET`.
- 2026-12-11 — `environments.md`: reinicio y salud de los contenedores (`restart: unless-stopped` y healthcheck contra `/actuator/health/liveness`), la base fuera del readiness (por confirmar), Hikari con 3 s de espera y las variables `DISTRIALDANA_METRICS_EXPORT_*` y `DISTRIALDANA_AUTH_BULKHEAD_MAX_CONCURRENT` (pruebas de ruptura).
- 2026-12-04 — `ci-cd.md`: Trivy no cuenta las dependencias de desarrollo, pero las de Expo en la app sí cuentan; cómo subir una transitiva que bloquea.
- 2026-12-04 — `environments.md`: `VITE_WHATSAPP_NUMBER` (botón de WhatsApp) y `SITE_URL` (sitemap y robots.txt al construir la web).
- 2026-12-03 — `local-setup.md`: el `.env` de la app de campo con `EXPO_PUBLIC_API_URL` y cómo correr sus pruebas, tipos y lint, también desde WSL.
- 2026-12-02 — `local-setup.md`: correr la web desde WSL cuando el Control inteligente de aplicaciones bloquea los binarios de Vite, y dos problemas comunes.
- 2026-11-30 — `environments.md`: los límites de QA pasan al reparto del KVM 4, con más CPU para PostgreSQL, tras la prueba de carga.
- 2026-11-28 — `ci-cd.md`: la prueba de rutas contra los contratos (TD-003). `local-setup.md`: sin Swagger UI, porque el código no publica su OpenAPI.
- 2026-11-28 — `ci-cd.md`: el job del backend trae los contratos de este repo (TD-002). `local-setup.md`: clonar los docs al lado del monorepo y dos problemas comunes de la validación.
- 2026-11-28 — `local-setup.md`: puertos de Grafana Alloy (perfil `observability`). `environments.md`: `MANAGEMENT_OPENTELEMETRY_TRACING_EXPORT_OTLP_ENDPOINT`.
- 2026-11-28 — `local-setup.md`: la imagen de PostgreSQL se construye con pgBackRest; el archivado va apagado en local. `environments.md`: `POSTGRES_ARCHIVE_MODE` y `PGBACKREST_CIPHER_PASS`.
- 2026-11-28 — `local-setup.md`: `VITE_GOOGLE_CLIENT_ID` para el botón de Google de la web, tres problemas comunes (no aparece el botón, origen no permitido, PowerShell sin `pnpm`) y la web ya no es propuesta. `environments.md`: `VITE_GOOGLE_CLIENT_ID`.

- 2026-11-27 — `local-setup.md`: la web con `pnpm dev`, el proxy de Vite a la API y al tiempo real, los comandos de pnpm y `packages/tokens` en la estructura del monorepo.
- 2026-11-27 — `environments.md`: `DISTRIALDANA_REALTIME_ALLOWED_ORIGINS`.
- 2026-11-27 — `local-setup.md`: RustFS en `infra/compose.yaml` (puertos 9000 y 9001, consola y buckets). `environments.md`: RustFS y las variables `DISTRIALDANA_STORAGE_SIGNED_URL_ENDPOINT` y `DISTRIALDANA_STORAGE_PUBLIC_URL`.
- 2026-11-26 — `environments.md`: `DISTRIALDANA_BOOTSTRAP_ADMIN_EMAIL` (TD-021). `local-setup.md`: el SQL del admin es solo para local, y qué hacer con un `429`.
- 2026-11-26 — `environments.md`: la variable es `DISTRIALDANA_SECURITY_GOOGLE_CLIENT_ID` (decía `DISTRIALDANA_GOOGLE_CLIENT_ID`), acepta varios separados por coma. `local-setup.md`: cómo crear el client ID de desarrollo.
- 2026-11-26 — `local-setup.md`: SQL para volver administradora una cuenta en local.
- 2026-11-26 — `environments.md` y `local-setup.md`: la llave del JWT, cómo generarla y qué pasa si falta.
- 2026-11-25 — `local-setup.md`: Mailpit ya está en el compose; la semilla trae documentos legales ficticios; JSON en UTF-8 desde Git Bash. `environments.md`: `DISTRIALDANA_MAIL_FROM` y el correo desde el equipo.
- 2026-11-25 — `ci-cd.md`, `README.md`, `local-setup.md` y `environments.md`: al día con el monorepo. Los cuatro workflows que ya corren; SpotBugs bloquea desde prioridad media; nombre de la imagen en GHCR y su límite de 500 MB; Trivy lee las dependencias del caché de Maven; reglas de Dependabot para Flyway y PostgreSQL; comandos de compose con `--env-file`; `POSTGRES_PORT` y la URL de la base desde el equipo.
- 2026-11-25 — `ci-cd.md`: los checks no los exige GitHub en el plan gratuito; se cuidan a mano.
- 2026-11-25 — `local-setup.md` y `ci-cd.md`: comandos de la web y la app con pnpm; pnpm en los requisitos; el monorepo se llama `distrialdana`.
- 2026-11-21 — `ci-cd.md`: el workflow de este repositorio suma el check de modelos de datos (DBML).
- 2026-11-21 — `ci-cd.md`: los límites entre módulos se verifican con Spring Modulith; en los módulos hexagonales, además con jMolecules y ArchUnit (ADR-018). Decía "por confirmar cuál".
- 2026-11-21 — `ci-cd.md`: los despliegues van fuera del horario comercial (antes de las 7:00 a. m. o después de las 6:00 p. m., o el domingo), igual que la ventana de mantenimiento; antes decía el horario de los asesores (hallazgo de la auditoría).
- 2026-11-21 — `README.md`, `ci-cd.md` y `environments.md`: enlaces a 13-operations para restaurar datos dañados y para un secreto filtrado.
- 2026-11-20 — `ci-cd.md`: el pipeline de PR revisa dependencias con Trivy y el código del backend con SpotBugs y FindSecBugs, sin costo aunque el repositorio sea privado (la revisión de dependencias de GitHub y CodeQL son de pago en privados).
- 2026-11-20 — `README.md` y `ci-cd.md`: enlaces a 11-quality para la estrategia de pruebas, los flujos E2E con Playwright y Maestro, las metas de carga y lo que bloquea en seguridad.

### Agregado

- 2026-11-20 — `release-app.md` (borrador): APK nuevo con EAS Build cuando cambia la parte nativa y actualizaciones con EAS Update para lo demás (política `fingerprint`); perfiles `development`, `preview` y `production`; cómo encaja con `main`, QA y los tags; cómo se reparte un APK.
- 2026-11-20 — `ci-cd.md` (borrador): pipeline de PR por carpeta (Testcontainers, límites entre módulos, gitleaks, revisión de dependencias, Trivy), pipeline de `main` que construye una sola imagen y la publica en GHCR, Dockerfile en capas con Java 25, QA local con k6 y OWASP ZAP, pipeline de versión con aprobación, respaldo y Flyway, volver atrás, checklist, registro de despliegues, Dependabot y el workflow de este repositorio.
- 2026-11-20 — `local-setup.md` (borrador): requisitos (JDK 25 LTS, Node.js 26 LTS, Docker), estructura propuesta del monorepo, una imagen del backend que corre como API, tiempo real o worker, puertos, pasos de instalación, día a día y problemas comunes.
- 2026-11-20 — `environments.md` (borrador): local, QA (local con los límites del plan del VPS, reparto de CPU y memoria por contenedor) y producción; diferencias entre ambientes (perfil, imagen, correo con Mailpit fuera de producción); nombres y valores de las variables; dónde vive cada secreto; datos de cada ambiente.
- 2026-11-20 — `README.md` de la sección: lo que se probó es lo que se despliega; de dónde sale cada decisión; qué cambió frente a TuEvento y por qué.
- 2026-11-20 — Este `CHANGELOG.md`.
