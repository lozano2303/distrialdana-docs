# Dependencias — Plataforma Distrialdana

> De quién y de qué depende el proyecto que no está bajo su control: personas, sistemas, servicios y decisiones.
>
> **Revisado:** 2026-11-21. **Documento vivo.**

---

## Personas y decisiones

| Dependencia | Qué se necesita | Para | Estado |
|-------------|-----------------|------|--------|
| **Gerencia** | Aprobar la fase 2, el presupuesto y responder la agenda de preguntas | Todo ([open-questions.md](./open-questions.md#agenda-para-la-reunión-con-la-gerencia)) | ⏳ Esperando |
| **Comercial** (supervisores y asesores) | Horario real, plazos, formas de pago, IVA, ciclo del pedido | v0.2 | ⏳ Esperando |
| **Mercadeo** (coordinación) | Qué entra de mercadeo y cómo usan las ventas | v0.4 | ⏳ Esperando |
| **Compras y tesorería** | Validar el flujo de firma y el correo a tesorería | v0.3 | ⏳ Esperando |
| **Recursos humanos** | Estados y plazos de las PQRSF | v0.5 | ⏳ Esperando |
| **Asesoría legal** | Política de datos, supresión de datos, reporte a la SIC, firma electrónica | v0.1 y v0.3 | ⏳ Sin contactar |
| **Agencia piloto** | Asesores y tenderos dispuestos a usarla primero | Piloto | ⏳ Sin definir |

## Sistemas de la empresa

| Dependencia | Qué se necesita | Para | Estado |
|-------------|-----------------|------|--------|
| **ERP** (y su proveedor) | Qué exporta y con qué formato; si tiene API o avisos; muestras de los reportes | v0.1 | ⏳ Esperando ([R-002](./risks.md#r-002)) |
| **Tablets** del personal de campo | Cuántas, Android o iPad | v0.4 | ⏳ Esperando |

## Servicios externos

| Servicio | Para qué | Plan | Si falla o cambia | Decisión |
|----------|----------|------|-------------------|----------|
| **Hostinger** | VPS y dominio | KVM 4, recomendado tras la prueba de carga (por confirmar con la gerencia) | Otro VPS con Docker Compose; la configuración está en el monorepo | [ADR-014](../05-architecture/decisions/ADR-014-infrastructure.md) |
| **Cloudflare** | DNS, protección, CDN de imágenes | Gratuito | Caddy puede servir solo, sin la protección | [ADR-014](../05-architecture/decisions/ADR-014-infrastructure.md) |
| **Cloudflare R2** | Respaldos fuera del VPS | Gratuito hasta 10 GB | Cualquier almacenamiento compatible con S3 | [backup-and-recovery.md](../13-operations/backup-and-recovery.md) |
| **Google** | Inicio de sesión con Google; probablemente el correo SMTP | Gratuito / Workspace (por confirmar) | Solo correo y contraseña; otro proveedor de correo | [ADR-006](../05-architecture/decisions/ADR-006-authentication.md), [deployment.md](../05-architecture/deployment.md) |
| **CapySoft Payment Sandbox** | Pagos de prueba | Sandbox | Sin pago en línea: solo registrar la forma de pago | [ADR-007](../05-architecture/decisions/ADR-007-payment-sandbox.md) |
| **GitHub** | Repositorios, CI/CD, imágenes (GHCR) | Gratuito | Mover el CI a otro servicio; los workflows son estándar | [ADR-017](../05-architecture/decisions/ADR-017-code-repository.md) |
| **Grafana Cloud** | Monitoreo y alertas | Gratuito | Plan Pro o monitoreo propio | [observability.md](../13-operations/observability.md) |
| **Expo (EAS)** | Construir y actualizar la app | Gratuito (por confirmar límites) | Construir el APK localmente | [release-app.md](../10-devops/release-app.md) |
| **Herramienta de IA para desarrollo** | Construir, probar y documentar con una sola persona | USD 100 al mes (por aprobar) | Seguir sin ella, con un roadmap más largo | [costs.md](./costs.md#licencia-de-ia) |
| **Telegram** | Alertas en el celular | Gratuito | Solo correo | [observability.md](../13-operations/observability.md#alertas) |
| **Apple Developer Program** | Solo si las tablets son iPad | 99 dólares al año | — | [R-012](./risks.md#r-012) |

## Herramientas de código abierto clave

Si alguna deja de mantenerse, hay que reemplazarla; se revisan cada año ([maintenance.md](../13-operations/maintenance.md#cada-año)).

| Herramienta | Para qué |
|-------------|----------|
| Java (Temurin) y Spring Boot | Backend |
| PostgreSQL 18 | Base de datos |
| RustFS | Almacén de archivos |
| Caddy | Proxy y HTTPS |
| React, Vite y Expo | Web y app |
| Flyway, pgBackRest, rclone | Migraciones y respaldos |
| k6, OWASP ZAP, Trivy, gitleaks | Pruebas de carga y de seguridad |
