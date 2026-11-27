# 10-devops — Del código a producción

> Cómo se levanta la plataforma en un equipo nuevo, qué ambientes hay, qué pasa automáticamente con cada cambio y cómo una versión llega a producción.

---

## Principio

**Lo que se probó es exactamente lo que se despliega.** Cada imagen se construye una sola vez en el CI, se prueba en QA y la misma imagen sale a producción con un tag. Nada se construye en el servidor.

Esta sección describe el **monorepo del código** [`distrialdana`](https://github.com/lozano2303/distrialdana) ([ADR-017](../05-architecture/decisions/ADR-017-code-repository.md)). Ya existen el backend, la configuración local con PostgreSQL y Flyway, el pipeline de PR y el de `main` ([Workflows del monorepo](./ci-cd.md#workflows-del-monorepo)). RustFS y Mailpit también corren en local. Lo demás (web, app, QA y despliegue) sigue como propuesta y se confirma al construirlo.

---

## Documentos en esta sección

| Archivo | Responde | Estado |
|---------|----------|--------|
| [CHANGELOG.md](./CHANGELOG.md) | Registro de cambios de esta carpeta | ✅ |
| [local-setup.md](./local-setup.md) | ¿Cómo levanto todo en un equipo nuevo en menos de una hora? | Borrador |
| [environments.md](./environments.md) | ¿Qué ambientes hay, qué datos tienen y qué variables usa cada uno? | Borrador |
| [ci-cd.md](./ci-cd.md) | ¿Qué pasa con cada PR, con cada merge y con cada tag? ¿Cómo se despliega y cómo se vuelve atrás? | Borrador |
| [release-app.md](./release-app.md) | ¿Cómo se publica la app de campo y cómo se actualiza sin reinstalar? | Borrador |

---

## De dónde sale

| Viene de | Qué toma |
|----------|----------|
| [ADR-014](../05-architecture/decisions/ADR-014-infrastructure.md) y [deployment.md](../05-architecture/deployment.md) | VPS, Docker Compose, Cloudflare, Caddy y cuántas copias de cada proceso |
| [ADR-017](../05-architecture/decisions/ADR-017-code-repository.md) | Monorepo, `main` y tags |
| [migration-strategy.md](../06-data/migration-strategy.md) | Flyway en su propio contenedor, solo hacia adelante, respaldo antes de migrar |
| [security-rules.md](../00-governance/security-rules.md) | Secretos fuera del repositorio, solo HTTPS |
| TuEvento (`10-devops`) | Estructura de la sección, GitHub Actions, Maven, Dockerfile en dos etapas, checklist y registro de despliegues |

## Qué cambió frente a TuEvento

| En TuEvento | Aquí | Por qué |
|-------------|------|---------|
| Java 23 con la imagen `openjdk` | Java 25 LTS con Eclipse Temurin | Java 23 no es LTS y ya no recibe parches; la imagen `openjdk` está descontinuada |
| Kubernetes, canary o blue-green | Docker Compose en un VPS, desplegado por SSH con aprobación manual | Un solo servidor ([ADR-014](../05-architecture/decisions/ADR-014-infrastructure.md)) |
| Ramas `main` y `dev` | `main` y tags | [ADR-017](../05-architecture/decisions/ADR-017-code-repository.md) |
| Ambientes dev, staging y producción | Local, QA (local con los límites del VPS) y producción | Sin presupuesto para servidores extra |
| Revertir migraciones al volver atrás | Migraciones solo hacia adelante; se vuelve a la imagen anterior | Revertir la base en producción es lo más riesgoso |
| Vault o secretos de Kubernetes | Secretos de GitHub y `.env` en el VPS | Vault sobra para un servidor |
| Pruebas y build | Además: Testcontainers, k6, OWASP ZAP, Trivy, gitleaks y Dependabot | Encontrar vulnerabilidades antes de publicar |

---

## Lo que no está aquí

| Tema | Dónde |
|------|-------|
| Respaldos, monitoreo, alertas e incidentes | [13-operations](../13-operations/README.md) |
| Qué pruebas se escriben, metas de carga y criterios de QA | [11-quality](../11-quality/README.md) |
