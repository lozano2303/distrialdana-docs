# Ambientes — Plataforma Distrialdana

> Qué ambientes hay, para qué sirve cada uno, qué datos tiene y cómo se configura.
>
> **Regla:** si hay que entrar a producción a mano para arreglar algo, algo falló en el proceso. Los problemas se encuentran en QA.

---

## Los tres ambientes

| Ambiente | Dónde | Para qué | Cómo se actualiza | Quién entra | Datos |
|----------|-------|----------|-------------------|-------------|-------|
| **Local** | Equipo de desarrollo, Docker Compose | Desarrollar y probar a mano | A mano, con el código de la rama | Quien desarrolla | Semilla ficticia |
| **QA** | Equipo de desarrollo, Docker Compose **con los límites del plan del VPS** | Pruebas funcionales, de carga, de estrés y de seguridad antes de cada versión | Se levanta con la imagen que el CI publicó para un commit de `main` | Quien prueba | Datos ficticios generados con el volumen esperado |
| **Producción** | VPS de Hostinger, Docker Compose | Uso real de la empresa | Solo con un tag aprobado ([ci-cd.md](./ci-cd.md#pipeline-de-versión)) | Quien despliega, por SSH con llave | Reales |

- Los datos reales de la empresa **nunca** salen de producción: ni a local ni a QA.
- QA usa la **misma imagen** que después sale a producción. Local usa el código de la rama.

---

## Diferencias entre ambientes

| Pieza | Local | QA | Producción |
|-------|-------|----|------------|
| Perfil de Spring | `local` | `qa` | `prod` |
| Imagen de la API, tiempo real y worker | Se construye en el equipo | `ghcr.io/…:sha-<commit>` publicada por el CI | `ghcr.io/…:vX.Y.Z` |
| Límites de CPU y memoria | Ninguno | Los del plan del VPS (ver abajo) | Los del VPS |
| Entrada | `http://localhost` | Caddy con certificado local, `https://qa.localhost` | Cloudflare + Caddy, dominio por confirmar |
| Correo | **Mailpit**: atrapa todos los correos y los muestra en una página; no sale nada | Mailpit | Servicio SMTP real, lo más probable Google (por confirmar) |
| Pasarela de pagos | CapySoft Payment Sandbox, imagen `ghcr.io/lozano2303/capysoft-payment-sandbox:1.2` en el perfil `payments` | La misma imagen | Sandbox mientras no haya pasarela real (por confirmar con otro ADR) |
| Inicio con Google | Cliente OAuth de desarrollo | Cliente OAuth de desarrollo | Cliente OAuth de producción |
| Nivel de registros | `DEBUG` en el módulo que se trabaja | `INFO` | `INFO`; `WARN` para librerías |
| Zona horaria de los servidores | UTC | UTC | UTC (`RNF-MAN-03`) |

---

## Límites de QA

Para que las pruebas de carga sirvan para elegir el plan del VPS, QA corre con los mismos recursos. Plan recomendado: **KVM 4** de Hostinger, con 4 vCPU y 16 GB de memoria (por confirmar con la gerencia). El KVM 2 se descartó con la primera prueba de carga: PostgreSQL con 0,50 CPU se saturaba con 400 usuarios ([performance-testing.md](../11-quality/performance-testing.md#primera-medición-catálogo)).

| Contenedor | CPU | Memoria |
|------------|:---:|:-------:|
| Caddy | 0.20 | 256 MB |
| API | 1.20 | 3 GB |
| Tiempo real | 0.60 | 1.5 GB |
| Worker | 0.40 | 1.5 GB |
| PostgreSQL | 1.40 | 6 GB |
| RustFS | 0.20 | 1 GB |
| **Total** | **4.00** | **≈ 13.3 GB** |

- Quedan cerca de 2.7 GB para el sistema operativo del VPS.
- La API y PostgreSQL están medidos con el catálogo; el resto es una propuesta y se ajusta con las pruebas de carga de cada versión (por confirmar). La memoria sobró en todas las mediciones: el límite fue la CPU.
- En Docker Compose se ponen con `deploy.resources.limits` (`cpus` y `memory`). La JVM respeta el límite con `-XX:MaxRAMPercentage=75`.

## Reinicio y salud de los contenedores

En las [pruebas de ruptura](../11-quality/performance-testing.md#pruebas-de-ruptura-11-dic), un `docker kill` de la API la dejó caída hasta que alguien la arrancó a mano (hallazgo F-02). El Compose de QA y producción, cuando exista, nace con esto:

| Pieza | Qué lleva |
|-------|-----------|
| API, tiempo real, worker y PostgreSQL | `restart: unless-stopped`: si el proceso muere (un crash, un OOM) o se reinicia Docker, vuelve solo |
| API y tiempo real | `healthcheck` contra `/actuator/health/liveness` cada 10 s, con 60 s de gracia al arrancar. La imagen JRE no trae `curl` ni `wget`, así que el chequeo usa `bash` con `/dev/tcp`, sin instalar nada |

- **Docker Compose no reinicia un contenedor por quedar `unhealthy`:** solo cuando el proceso termina. El healthcheck sirve para `depends_on`, para ver el estado y para la alerta de reinicios ([observability.md](../13-operations/observability.md#de-la-máquina-y-los-servicios)).
- **La base no entra en el readiness (por confirmar):** si PostgreSQL se cae, la API sigue viva y responde `503` con `service_unavailable` en 3 s, y se recupera sola cuando la base vuelve. Si la base estuviera en el readiness, un reinicio de la API no arreglaría nada y la base es compartida por los tres procesos.
- **Pool de conexiones:** Hikari espera a lo sumo 3 s por una conexión (`spring.datasource.hikari.connection-timeout`). Antes esperaba 30 s, y con la base caída cada petición se quedaba colgada ese tiempo (hallazgo F-04).
- Ya está en `infra/compose.loadtest.yaml` (la API de las pruebas de carga) y, para lo de infraestructura local, en `infra/compose.yaml`.

---

## Variables de entorno

### Nombres

Las de Spring usan sus nombres estándar (`SPRING_DATASOURCE_URL`). Las propias de la plataforma empiezan por `DISTRIALDANA_` y siguen el módulo:

```
DISTRIALDANA_[MÓDULO]_[VARIABLE]

  DISTRIALDANA_SECURITY_JWT_SECRET
  DISTRIALDANA_PURCHASING_TREASURY_EMAIL
  DISTRIALDANA_QUOTES_RESERVATION_MINUTES
```

### Principales

| Variable | Local | QA | Producción |
|----------|-------|----|------------|
| `SPRING_PROFILES_ACTIVE` | `local` | `qa` | `prod` |
| `SPRING_DATASOURCE_URL` | Dentro de Docker, `jdbc:postgresql://postgres:5432/distrialdana`. Con el backend corriendo en el equipo, `jdbc:postgresql://localhost:5432/distrialdana` (es el valor por defecto) | Igual que local | Secreto |
| `POSTGRES_USER` / `PASSWORD` | Superusuario del contenedor: solo crea la base y los dos usuarios | Igual que local | No aplica: la base ya existe |
| `POSTGRES_PORT` | `5432`; otro si el equipo ya tiene un PostgreSQL en ese puerto | No aplica | No aplica |
| `POSTGRES_ARCHIVE_MODE` | `off`; `on` para probar el respaldo ([runbooks.md](../13-operations/runbooks.md#probar-el-respaldo-en-local)) | `on` | `on`: PostgreSQL archiva el WAL con pgBackRest (TD-007) |
| `PGBACKREST_CIPHER_PASS` | El del `.env.example`, que solo sirve en local | Generada para QA | Secreto. Sin ella no se pueden leer los respaldos: va también en el gestor de contraseñas ([backup-and-recovery.md](../13-operations/backup-and-recovery.md)) |
| `SPRING_DATASOURCE_USERNAME` / `PASSWORD` | Usuario de la aplicación, valores de `.env.example` | Igual que local | Secreto |
| `FLYWAY_USER` / `FLYWAY_PASSWORD` | Usuario de migraciones, valores de `.env.example` | Igual que local | Secreto |
| `DISTRIALDANA_SECURITY_JWT_SECRET` | El del `.env.example`, que solo sirve en local | Generado para QA (`openssl rand -base64 48`) | Secreto, 256 bits o más. Sin ella, o si mide menos de 32 caracteres, la API no arranca |
| `DISTRIALDANA_BOOTSTRAP_ADMIN_EMAIL` | Vacío (el admin local se crea con el SQL de [local-setup.md](./local-setup.md#4-backend)) | El correo de quien administra QA | El correo de quien administra la plataforma. Secreto: no va en ningún repositorio. Solo actúa si ningún administrador ha entrado nunca |
| `DISTRIALDANA_STORAGE_ENDPOINT` | `http://localhost:9000` desde el equipo; `http://rustfs:9000` dentro de Docker | Igual que local | Secreto |
| `DISTRIALDANA_STORAGE_SIGNED_URL_ENDPOINT` | Vacío: usa el endpoint | La dirección pública de RustFS | La dirección pública de RustFS (por confirmar con el dominio). Los enlaces firmados llevan el servidor, así que el navegador debe alcanzarlo |
| `DISTRIALDANA_STORAGE_PUBLIC_URL` | `http://localhost:9000/distrialdana-public` | La del bucket público en QA | La CDN delante del bucket público (por confirmar con el dominio) |
| `DISTRIALDANA_STORAGE_ACCESS_KEY` / `SECRET_KEY` | Valores de `.env.example` | Igual que local | Secreto |
| `SPRING_MAIL_HOST` / `PORT` | `mailpit` / `1025` dentro de Docker; `localhost` / `1025` desde el equipo (es el valor por defecto) | Igual que local | `smtp.gmail.com` / `587` (por confirmar) |
| `DISTRIALDANA_MAIL_FROM` | `no-responder@example.com` | Igual que local | La dirección real de envío (por confirmar) |
| `DISTRIALDANA_REALTIME_ALLOWED_ORIGINS` | `http://localhost:[*]` (cualquier puerto de localhost; es el valor por defecto) | La dirección de la web de QA | La dirección de la web (por confirmar con el dominio). Separadas por coma si son varias |
| `SPRING_MAIL_USERNAME` / `PASSWORD` | Vacío | Vacío | Secreto |
| `DISTRIALDANA_PURCHASING_TREASURY_EMAIL` | `tesoreria@example.com` | `tesoreria@example.com` | Secreto: la dirección real no va en ningún repositorio |
| `DISTRIALDANA_SECURITY_GOOGLE_CLIENT_ID` | El client ID de desarrollo de cada quien ([local-setup.md](./local-setup.md#2-variables-de-entorno)); vacío también sirve | Cliente de desarrollo | Cliente de producción. Varios se separan con coma (web y app). Vacío: `POST /auth/google` responde `503` |
| `VITE_GOOGLE_CLIENT_ID` | El mismo client ID web de `DISTRIALDANA_SECURITY_GOOGLE_CLIENT_ID` | Cliente de desarrollo | Cliente de producción. Va en el build de la web, así que no es un secreto; vacío: no aparece el botón de Google |
| `VITE_WHATSAPP_NUMBER` | Vacío: no aparece el botón | Vacío o un número de prueba | El número de atención con indicativo y sin espacios ni `+`, como `573001234567` ([Q-066](../15-project-control/open-questions.md#q-066)). Va en el build de la web |
| `SITE_URL` | Vacío: sin `sitemap.xml` | Vacío | La dirección pública de la web, sin `/` al final (dominio por confirmar, [Q-004](../15-project-control/open-questions.md#q-004)). Solo se usa al construir la web: `sitemap.xml`, la línea `Sitemap` de `robots.txt` y la imagen para redes ([public-site.md](../12-ux-ui/public-site.md#robotstxt-y-sitemapxml)) |
| `DISTRIALDANA_PAYMENTS_SANDBOX_URL` | `http://localhost:4001` | `http://payment-sandbox:4001` | Igual que QA mientras sea la pasarela de prueba. Con ella la API crea y cancela pagos |
| `DISTRIALDANA_PAYMENTS_SANDBOX_PUBLIC_URL` | `http://localhost:4001` | La dirección de la pasarela que abre el navegador (por confirmar) | Igual que QA. Con ella se arma la página de pago: `{url}/pay.html?id={paymentId}` |
| `DISTRIALDANA_PAYMENTS_SANDBOX_KEY` | Llave de prueba, de 16 caracteres o más | Secreto | Secreto. Igual a `ADMIN_API_KEY` de la pasarela; con ella se cancela un intento |
| `DISTRIALDANA_PAYMENTS_WEBHOOK_SECRET` | Un valor de prueba | Secreto | Secreto. Igual a `WEBHOOK_SECRET` de la pasarela; con él se verifica la firma de los avisos |
| `DISTRIALDANA_WEB_ORIGIN` | `http://localhost` | `https://qa.localhost` | Dominio por confirmar |
| `DISTRIALDANA_METRICS_EXPORT_ENABLED` / `URL` | `false`: no se envían métricas. Para verlas, `true` y `http://localhost:4318/v1/metrics` con Alloy en el perfil `observability` | `true` y `http://alloy:4318/v1/metrics` | `true` y `http://alloy:4318/v1/metrics` ([observability.md](../13-operations/observability.md#métricas)) |
| `DISTRIALDANA_AUTH_BULKHEAD_MAX_CONCURRENT` | `1` (el valor por defecto) | `1` | `1`; se ajusta con las pruebas de carga. Peticiones de autenticación a la vez ([authentication.md](../07-api/authentication.md#tope-de-peticiones-de-autenticación)) |
| `MANAGEMENT_OPENTELEMETRY_TRACING_EXPORT_OTLP_ENDPOINT` | Vacío: no se envían trazas. Para verlas, `http://localhost:4318/v1/traces` con Alloy en el perfil `observability` | `http://alloy:4318/v1/traces` | `http://alloy:4318/v1/traces`. Alloy decide qué trazas siguen a Grafana Cloud (TD-017) |
| `TZ` | `UTC` | `UTC` | `UTC` |

La pasarela de prueba tiene sus propias variables en el Compose: `ADMIN_API_KEY` y `WEBHOOK_SECRET`, iguales a las dos de arriba, y `PAYMENT_CALLBACK_URL`, a dónde manda los avisos. En local, con la API corriendo en el equipo, es `http://host.docker.internal:8080/api/v1/quotes/payments/webhooks/capysoft_sandbox`; en QA, el nombre del servicio de la API en lugar de `host.docker.internal`. Se levanta con `docker compose --profile payments up -d`.

Los plazos de negocio (5 minutos de reserva, recordatorios, horario laboral) no van en variables: se guardan en la base y los cambia un administrador ([data-dictionary.md](../06-data/data-dictionary.md)).

---

## Secretos

| Dónde | Qué guarda | Quién lo ve |
|-------|------------|-------------|
| `.env.example` en el monorepo | Todas las variables, con valores de ejemplo que solo sirven en local | Todos |
| `.env` en el equipo | Copia de `.env.example`; no se sube (`.gitignore`) | Quien desarrolla |
| `.env` en el VPS | Los valores reales de producción. Archivo con permisos `600`, del usuario que despliega | Quien despliega |
| Secretos de GitHub, ambiente `production` | Solo lo que necesita el pipeline: llave SSH para desplegar, host del VPS y el usuario | El pipeline, después de la aprobación |

- Ningún secreto real va en un repositorio, ni en el de código ni en este ([security-rules.md](../00-governance/security-rules.md)).
- El CI busca secretos filtrados en cada PR con gitleaks ([ci-cd.md](./ci-cd.md#pipeline-de-pull-request)).
- Si un secreto se filtra, se cambia de inmediato y se revocan las sesiones si era el del JWT. Procedimiento: [Secreto filtrado](../13-operations/runbooks.md#secreto-filtrado).
- Cada cuánto se cambian los secretos de producción (por confirmar).

---

## Datos de cada ambiente

| Ambiente | Datos | Cómo se cargan |
|----------|-------|----------------|
| Local | Semilla mínima: un usuario por rol, unas agencias, un catálogo corto | Migración de Flyway solo para `local` y `qa` (`db/seed`) |
| QA | La semilla más un **generador de datos ficticios** con el volumen esperado: catálogo completo, clientes, cotizaciones e historial | Script del monorepo (por confirmar el volumen con la gerencia) |
| Producción | Reales: los carga el ERP y la operación | Importaciones del ERP; nunca la semilla |

Las contraseñas de los usuarios de la semilla están en el `.env.example` del monorepo, nunca en este repositorio.
