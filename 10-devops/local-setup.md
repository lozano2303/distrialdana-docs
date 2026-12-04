# Levantar el proyecto en local — Plataforma Distrialdana

> Cómo dejar funcionando toda la plataforma en un equipo nuevo, desde cero, en menos de una hora.
>
> **Regla:** si alguien tuvo que adivinar algo o buscarlo en otro lado, lo que faltaba se agrega aquí.
>
> **Estado:** borrador. El backend, PostgreSQL, Flyway, RustFS y Mailpit ya funcionan como dice aquí, en [`distrialdana`](https://github.com/lozano2303/distrialdana). La web también; la app sigue como propuesta ([ADR-017](../05-architecture/decisions/ADR-017-code-repository.md)).

---

## Requisitos

| Herramienta | Versión | Para qué | Verificar con |
|-------------|---------|----------|---------------|
| Git | 2.40 o más | Clonar y trabajar | `git --version` |
| Docker Desktop | Con Docker Compose 2.20 o más; en Windows, con WSL 2 | Base de datos, almacén, correo y QA | `docker compose version` |
| JDK | **25 LTS** (Eclipse Temurin) | Backend | `java --version` |
| Maven | No se instala: se usa el `mvnw` del repositorio | Compilar y probar el backend | `./mvnw --version` |
| Node.js | **26 LTS** | Web y app | `node --version` |
| pnpm | La que fija `packageManager` en el `package.json` de la raíz | Dependencias de la web, la app y `packages/` | `pnpm --version` |
| k6 | 2.x | Pruebas de carga en QA | `k6 version` |

**Recomendado:** IntelliJ IDEA o VS Code; DBeaver o pgAdmin para ver la base; Expo Go en una tablet o un emulador de Android para la app.

---

## Estructura del monorepo (propuesta)

```
distrialdana/
├── backend/                  ← Java + Spring, Maven. Un solo código que corre como API, tiempo real o worker
│   └── src/main/resources/db/
│       ├── migration/        ← migraciones de Flyway (06-data/migration-strategy.md)
│       └── seed/             ← datos ficticios, solo para local y QA
├── web/                      ← React + Vite
├── app/                      ← Expo
├── packages/api-client/      ← tipos y clientes de la API generados desde los contratos OpenAPI
├── packages/tokens/          ← colores, fuentes y espacios del sistema de diseño (12-ux-ui/design-system.md)
├── package.json, pnpm-workspace.yaml ← espacio de trabajo de pnpm
├── infra/
│   ├── compose.yaml          ← servicios de apoyo y la plataforma
│   ├── compose.qa.yaml       ← límites de CPU y memoria de QA
│   ├── compose.prod.yaml     ← lo propio de producción
│   └── Caddyfile
├── load-tests/               ← escenarios de k6
├── .github/workflows/
└── .env.example
```

El mismo backend arranca como uno de los tres procesos según su perfil: `api`, `realtime` o `worker` ([ADR-001](../05-architecture/decisions/ADR-001-modular-monolith.md)). Por eso hay **una sola imagen** y tres servicios en Docker Compose.

---

## Puertos en local

Revisar que estén libres antes de empezar.

| Puerto | Servicio | Nota |
|:------:|----------|------|
| 80 / 443 | Caddy | Solo en QA y si se levanta la plataforma completa en contenedores |
| 8080 | API | `/api/v1` y `/actuator/health` |
| 8090 | Tiempo real | WebSocket con STOMP en `/ws` |
| 8091 | Worker | Solo `/actuator/health` |
| 5432 | PostgreSQL 18 | Si ya hay otro PostgreSQL instalado en el equipo, se usa otro puerto con `POSTGRES_PORT` (ver el paso 2) |
| 9000 / 9001 | RustFS | API S3 / consola web |
| 1025 / 8025 | Mailpit | SMTP / página para ver los correos |
| 4318 / 12345 | Grafana Alloy | Recibe las trazas por OTLP / su página y sus métricas. Solo con el perfil `observability` ([observability.md](../13-operations/observability.md#verlo-en-local)) |
| 5173 | Web (Vite) | Servidor de desarrollo |
| 8081 | Expo (Metro) | Servidor de desarrollo de la app |

```powershell
netstat -ano | findstr ":8080"
```

---

## Pasos

### 1. Clonar

```powershell
git clone <url-del-monorepo>
```

Clona también este repositorio de docs **al lado** del monorepo (`distrialdana-docs` junto a `distrialdana`): las pruebas del backend validan las respuestas contra sus contratos y `pnpm api:generate` saca de ahí los tipos. Si lo tienes en otra parte, define `DISTRIALDANA_DOCS` con su ruta.

### 2. Variables de entorno

```powershell
Copy-Item .env.example .env
```

Los valores de ejemplo sirven en local sin cambiarlos ([environments.md](./environments.md#variables-de-entorno)).

**Entrar con Google en local** (opcional). Sin client ID, todo funciona menos `POST /auth/google`, que responde `503`. Para probarlo:

1. En [Google Cloud](https://console.cloud.google.com/apis/credentials), en un proyecto propio de desarrollo, se crea un **ID de cliente de OAuth** de tipo **Aplicación web**.
2. **Orígenes autorizados de JavaScript:** `http://localhost:5173` y `http://localhost`. Las URI de redireccionamiento quedan vacías: la web recibe el token de identidad en la página y se lo envía a la API.
3. La pantalla de consentimiento queda en modo **Prueba**, con las cuentas de Google de quien prueba como usuarios de prueba.
4. En el `.env` va solo el ID: `DISTRIALDANA_SECURITY_GOOGLE_CLIENT_ID=...apps.googleusercontent.com`. El client secret no se usa.
5. Para el botón de la web, el mismo ID en `VITE_GOOGLE_CLIENT_ID=`. Vite lee el `.env` de la raíz y solo le pasa a la web las variables `VITE_*`; vacía, el botón no aparece y lo demás funciona igual. Si cambia, se reinicia `pnpm dev`.

Si el puerto 5432 ya está ocupado (por ejemplo, por un PostgreSQL instalado en Windows), en el `.env` se pone `POSTGRES_PORT=5433` y se descomenta `SPRING_DATASOURCE_URL` con el mismo puerto. Si no, el backend se conecta al PostgreSQL equivocado y falla con *"Connection reset"*.

### 3. Servicios de apoyo

PostgreSQL, RustFS (los archivos, [ADR-011](../05-architecture/decisions/ADR-011-file-storage.md)) y Mailpit en contenedores. Al levantar, el contenedor de Flyway aplica las migraciones y la semilla y se detiene.

Los comandos llevan `--env-file .env` porque el `.env` está en la raíz y el compose en `infra/`.

```powershell
docker compose --env-file .env -f infra/compose.yaml up -d postgres flyway rustfs mailpit
```

```powershell
docker compose --env-file .env -f infra/compose.yaml ps -a
```

La primera vez que arranca, PostgreSQL crea los dos usuarios de la base con `infra/postgres/init-users.sh`: el de migraciones, dueño de la base, y el de la aplicación, que solo lee y escribe datos ([migration-strategy.md](../06-data/migration-strategy.md#quién-ejecuta-las-migraciones)).

PostgreSQL, RustFS y Mailpit deben quedar `healthy` y Flyway `exited (0)`.

La primera vez, Compose construye la imagen de PostgreSQL (`infra/postgres/Dockerfile`, con pgBackRest para los respaldos). En local el archivado del WAL está apagado; cómo probar el respaldo está en [runbooks.md](../13-operations/runbooks.md#probar-el-respaldo-en-local).

### 4. Backend

Desde `backend/`, los tres procesos en tres terminales (o tres configuraciones del IDE):

```powershell
./mvnw spring-boot:run -Dspring-boot.run.profiles=local,api
```

```powershell
./mvnw spring-boot:run -Dspring-boot.run.profiles=local,realtime
```

```powershell
./mvnw spring-boot:run -Dspring-boot.run.profiles=local,worker
```

Para trabajar solo en un módulo de la API basta con el proceso `api`. Sin el worker no vencen las reservas ni salen los correos.

**Un administrador en local.** El registro crea clientes, y `admin` es un rol de usuarios internos. Para volver administrador una cuenta ya activada, en la base local (nunca en otro ambiente):

```sql
UPDATE security.app_user SET user_type = 'internal' WHERE email = 'tu-correo@example.com';
DELETE FROM security.user_role
 WHERE app_user_id = (SELECT app_user_id FROM security.app_user WHERE email = 'tu-correo@example.com');
INSERT INTO security.user_role (app_user_id, role_id)
SELECT u.app_user_id, r.role_id FROM security.app_user u, security.role r
 WHERE u.email = 'tu-correo@example.com' AND r.code = 'admin';
```

El rol entra en el token en el siguiente inicio de sesión. En QA y producción no se usa este SQL: el primer administrador se crea al arrancar con `DISTRIALDANA_BOOTSTRAP_ADMIN_EMAIL` ([environments.md](./environments.md#principales)).

**Límites de peticiones.** En local también aplican: si una prueba manual responde `429`, se espera lo que dice `Retry-After` o se reinicia la API, que guarda los contadores en memoria.

### 5. Web

Desde la raíz, una sola vez para la web, la app y `packages/`:

```powershell
pnpm install
```

```powershell
pnpm dev
```

Abre `http://localhost:5173`. Vite manda `/api` a la API (8080) y `/ws` al tiempo real (8090), así que todo queda en el mismo origen, como detrás de Caddy en producción. Por eso la cookie de renovación (`SameSite=Strict`, ruta `/api/v1/security/auth`) funciona igual en local. Para ingresar hacen falta los procesos `api` y `realtime`.

| Comando (desde la raíz) | Qué hace |
|-------------------------|----------|
| `pnpm test` | Pruebas de la web y de los tokens, incluidos los contrastes WCAG de los colores de la marca |
| `pnpm lint` y `pnpm typecheck` | Lo mismo que revisa el workflow `web` en cada pull request |
| `pnpm build` | El build de producción en `web/dist` |
| `pnpm api:generate` | Regenera los tipos de la API desde `../distrialdana-docs/07-api/contracts` (o la carpeta de `DISTRIALDANA_DOCS`). Los tipos generados van en el repositorio: se corre cuando cambia un contrato |
| `pnpm --filter @distrialdana/tokens build` | Regenera `tokens.css` después de cambiar `tokens.json` |

#### La web desde WSL

En Windows con el **Control inteligente de aplicaciones** activado, Windows bloquea los binarios nativos de Vite (rolldown) y `pnpm dev` no arranca. En ese caso la web se corre desde WSL, sobre la misma carpeta del monorepo. El backend y los servicios de apoyo siguen en Windows.

Hace falta WSL 2 con Ubuntu y, dentro de Ubuntu, Node.js 26 y pnpm. Si Node está en `~/.local/node`, el script lo encuentra solo.

1. Desde Windows, `pnpm install` como en el paso anterior. El `pnpm-workspace.yaml` le pide a pnpm que instale también los binarios de Linux, así que la misma carpeta `node_modules` sirve en los dos lados. Si las dependencias se instalaron antes de ese cambio, se vuelve a correr.
2. Desde PowerShell, con la ruta del monorepo vista desde WSL:

```powershell
wsl -d Ubuntu --cd /mnt/c/<ruta>/distrialdana -- bash scripts/web-wsl.sh dev
```

La web queda en `http://localhost:5173` desde Windows. El script acepta los mismos comandos de la tabla (`build`, `test`, `lint`, `typecheck`); sin argumento, corre `dev`.

Desde WSL, `localhost` es Ubuntu, no Windows. Por eso el script pone en `DISTRIALDANA_BACKEND_HOST` la IP del equipo anfitrión y Vite manda `/api` y `/ws` ahí, en vez de a `localhost`. En Windows la variable no existe y todo sigue igual.

### 6. App de campo

Desde la raíz, con las dependencias ya instaladas en el paso anterior:

```powershell
pnpm --filter app exec expo start
```

Se abre con Expo Go o un emulador. La app apunta a la IP del equipo en la red local, no a `localhost` (variable `EXPO_PUBLIC_API_URL` del `.env` de la app):

```dotenv
# app/.env (no se sube; app/.env.example es la plantilla)
EXPO_PUBLIC_API_URL=http://192.168.1.10:8080
```

Las pruebas, los tipos y el lint de la app corren igual que en la web: `pnpm --filter app test`, `typecheck` y `lint`. Si las dependencias se instalaron desde WSL, como pide la web con el Control inteligente de aplicaciones, la app se corre también desde ahí, con el mismo script:

```powershell
wsl -d Ubuntu --cd /mnt/c/<ruta>/distrialdana -- bash scripts/web-wsl.sh --filter app test
```

Con Metro dentro de WSL, que Expo Go en la tablet llegue al equipo por la red local depende de cómo está configurada la red de WSL (por confirmar: red en modo espejo o `expo start --tunnel`).

### 7. Verificar

```powershell
curl http://localhost:8080/actuator/health
```

Responde `{"status":"UP"}`. Además:

- `http://localhost:5173` muestra el inicio y permite registrarse, activar la cuenta, ingresar y ver la campana. El catálogo llega con su módulo.
- Al registrarse, el código de activación aparece en Mailpit (`http://localhost:8025`), no en un correo real. La semilla trae una versión ficticia de cada documento legal, para poder registrarse (`db/seed`).
- Si se prueba la API con `curl` desde Git Bash y el JSON lleva tildes, conviene mandarlo desde un archivo en UTF-8 (`--data-binary @archivo.json`). Si no, la API responde `400` con `malformed_request`.
- `http://localhost:9001` es la consola de RustFS, con las llaves `DISTRIALDANA_STORAGE_ACCESS_KEY` y `SECRET_KEY` del `.env`. Los buckets `distrialdana-public` y `distrialdana-private` aparecen cuando la API sube el primer archivo.

---

## Día a día

```powershell
git switch main
```

```powershell
git pull
```

```powershell
git switch -c feat/HU-QUO-001-carrito
```

Si cambiaron las migraciones, se vuelve a correr Flyway:

```powershell
docker compose --env-file .env -f infra/compose.yaml up flyway
```

Antes de abrir el PR, lo mismo que corre el CI:

```powershell
./mvnw verify
```

```powershell
pnpm -r lint
```

```powershell
pnpm -r test
```

---

## Problemas comunes

| Problema | Qué hacer |
|----------|-----------|
| Un puerto ocupado | `netstat -ano \| findstr ":<puerto>"` y cerrar el proceso, o cambiar el puerto en el `.env` |
| La API no arranca: *"DISTRIALDANA_SECURITY_JWT_SECRET debe tener 256 bits o más"* | Falta la llave del JWT en el `.env`, o mide menos de 32 caracteres. Se copia la del `.env.example` |
| Flyway termina con error | `docker compose --env-file .env -f infra/compose.yaml logs flyway`. Nunca se edita una migración ya aplicada en `main`: se crea una nueva ([migration-strategy.md](../06-data/migration-strategy.md)) |
| Empezar la base de cero | `docker compose --env-file .env -f infra/compose.yaml down -v` borra los volúmenes; después, el paso 3. También hace falta si se cambian los usuarios del `.env`, porque `init-users.sh` solo corre con la base vacía |
| La app no llega a la API | Usar la IP del equipo, no `localhost`; el equipo y la tablet en la misma red |
| Las pruebas de integración fallan al arrancar | Testcontainers necesita Docker Desktop encendido |
| Las pruebas fallan con *"No encuentro los contratos"* | Falta `distrialdana-docs` al lado del monorepo; clónalo o define `DISTRIALDANA_DOCS` |
| Una prueba falla con *"La respuesta no cumple el contrato"* | El código y el contrato no coinciden. Si el contrato está mal, se arregla en docs (y ese PR va primero); si no, se arregla el código ([testing-strategy.md](../11-quality/testing-strategy.md#validación-contra-el-contrato)) |
| La API arranca pero no hay tiempo real | Revisar que el proceso `realtime` esté arriba y que la web apunte a `/ws` |
| No aparece el botón de Google | Falta `VITE_GOOGLE_CLIENT_ID` en el `.env`, o se agregó con `pnpm dev` corriendo: se reinicia |
| Google dice que el origen no está permitido | Falta `http://localhost:5173` en los orígenes autorizados de JavaScript del client ID (paso 2) |
| PowerShell no reconoce `pnpm` | La carpeta global de npm (`%AppData%\npm`) no está en el `PATH` de esa consola. Mientras se arregla, desde `web/`: `node node_modules\vite\bin\vite.js` hace lo mismo que `pnpm dev` |
| `pnpm dev` no arranca porque Windows bloquea un binario de Vite (rolldown) | Es el Control inteligente de aplicaciones. La web se corre desde WSL ([La web desde WSL](#la-web-desde-wsl)) |
| Desde WSL, la web abre pero no llega a la API | Los procesos `api` y `realtime` tienen que estar arriba en Windows. Si lo están, el firewall de Windows puede estar frenando las conexiones que llegan desde WSL a los puertos 8080 y 8090 (por confirmar) |

---

## URL útiles en local

| URL | Qué es |
|-----|--------|
| `http://localhost:5173` | Web |
| `http://localhost:8080/actuator/health` | Salud de la API |
| `http://localhost:8025` | Correos atrapados por Mailpit |
| `http://localhost:9001` | Consola de RustFS |
