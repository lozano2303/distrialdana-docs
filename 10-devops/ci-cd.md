# CI/CD — Plataforma Distrialdana

> Qué pasa automáticamente con cada pull request, con cada merge a `main` y con cada tag; cómo se prueba en QA, cómo se despliega en producción y cómo se vuelve atrás.
>
> **Estado:** borrador. El pipeline de PR (backend) y el de `main` ya existen en el monorepo [`distrialdana`](https://github.com/lozano2303/distrialdana) ([Workflows del monorepo](#workflows-del-monorepo)). La web, la app, QA y el pipeline de versión siguen como propuesta.

---

## El flujo completo

```mermaid
flowchart LR
    branch["Rama feat/… o fix/…"] -->|PR| pr["Pipeline de PR<br/>pruebas, seguridad"]
    pr -->|verde + merge| main["Pipeline de main<br/>imagen sha-commit en GHCR"]
    main --> qa["QA en local<br/>misma imagen, límites del VPS<br/>carga, estrés, seguridad"]
    qa -->|resultado registrado| tag["Tag vX.Y.Z"]
    tag --> approve{"Aprobación<br/>manual"}
    approve -->|sí| prod["Producción<br/>respaldo, Flyway, despliegue,<br/>pruebas de humo"]
    prod -->|falla| rollback["Vuelve a la imagen<br/>del tag anterior"]
```

| Momento | Herramienta | Dura (meta) | Si falla |
|---------|-------------|:-----------:|----------|
| Pull request | GitHub Actions | Menos de 15 min | No se puede fusionar |
| Merge a `main` | GitHub Actions | Menos de 15 min | No hay imagen para QA; se arregla con otro PR |
| QA | Docker Compose, k6 y OWASP ZAP en el equipo | Según las pruebas | No se pone el tag |
| Tag | GitHub Actions + aprobación | Menos de 10 min | Vuelve solo a la versión anterior |

---

## Pipeline de pull request

Corre en cada PR hacia `main`. Cada parte corre **solo si cambió su carpeta** (filtro `paths`).

| Parte | Corre si cambia | Pasos |
|-------|-----------------|-------|
| Backend | `backend/**` | `./mvnw verify`: compila, pruebas unitarias, pruebas de integración con **Testcontainers** y PostgreSQL 18, y la prueba de límites entre módulos |
| Web | `web/**`, `packages/**` | `pnpm install --frozen-lockfile`, lint, revisión de tipos, pruebas y `pnpm --filter web build` |
| App | `app/**`, `packages/**` | `pnpm install --frozen-lockfile`, lint, revisión de tipos, pruebas y `pnpm --filter app exec expo-doctor` |
| Migraciones | `backend/src/main/resources/db/**` | Flyway aplica todas las migraciones sobre un PostgreSQL 18 vacío y luego sobre la versión anterior ([migration-strategy.md](../06-data/migration-strategy.md)) |
| Seguridad | Siempre | **gitleaks** (secretos filtrados), **Trivy** sobre los archivos del repositorio (dependencias de Maven y npm con vulnerabilidades conocidas: bloquea las críticas y altas que ya tienen arreglo) y **SpotBugs con FindSecBugs** sobre el código del backend (bloquea desde **prioridad media**: FindSecBugs marca como media fallas reales, como una inyección de comandos con un dato que llega de afuera, y bloquear solo las altas las dejaría pasar) |

- **Sin costo aunque el repositorio sea privado:** la revisión de dependencias propia de GitHub y CodeQL piden GitHub Advanced Security, que es de pago en repositorios privados. Trivy y SpotBugs hacen ese trabajo gratis ([security-testing.md](../11-quality/security-testing.md#capas-de-revisión)).
- **Límites entre módulos:** una prueba falla si un módulo usa clases internas de otro (`RNF-MAN-01`). Con Spring Modulith (`ApplicationModules.verify()`); en los módulos hexagonales, la misma prueba suma las reglas de jMolecules y una de ArchUnit para que el dominio no importe Spring ni JPA ([ADR-018](../05-architecture/decisions/ADR-018-module-internal-structure.md)).
- **Contrato:** las pruebas del backend validan cada respuesta contra el contrato de [07-api](../07-api/README.md) (TD-002). El job trae `07-api/contracts` del `main` de este repo, así que un PR de código que necesita un contrato nuevo espera a que se mezcle el de docs. Una prueba compara además las rutas del código con las de los contratos (TD-003) ([testing-strategy.md](../11-quality/testing-strategy.md#validación-contra-el-contrato)).
- **Cobertura mínima y qué pruebas se escriben:** [testing-strategy.md](../11-quality/testing-strategy.md).
- Los checks deben estar en verde para fusionar. En el plan gratuito GitHub no lo exige en un repositorio privado, así que se cuida a mano ([git-conventions.md](../00-governance/git-conventions.md#cuidar-main)).

---

## Pipeline de `main`

Corre en cada merge a `main`. Construye **una sola vez** lo que después se prueba y se despliega.

| Paso | Qué hace |
|------|----------|
| 1. Lo mismo del PR | Por si dos PR verdes juntos rompen algo |
| 2. Imagen del backend | Una imagen para los tres procesos, con el Dockerfile de abajo |
| 3. Imagen de la entrada | Caddy con la web ya construida adentro |
| 4. Escaneo de las imágenes | **Trivy**: falla si hay vulnerabilidades críticas o altas que ya tienen arreglo |
| 5. Publicar | En **GHCR** (registro de contenedores de GitHub) con la etiqueta `sha-<commit>` |

Nada se despliega en este paso: QA es local y se levanta con estas imágenes.

### Dockerfile del backend

Dos etapas, como en TuEvento, con las capas que recomienda Spring Boot para que un cambio de código no vuelva a descargar las dependencias:

```dockerfile
FROM eclipse-temurin:25-jdk AS build
WORKDIR /build
COPY .mvn/ .mvn/
COPY mvnw pom.xml ./
RUN ./mvnw -q dependency:go-offline
COPY src/ src/
RUN ./mvnw -q package -DskipTests \
 && java -Djarmode=tools -jar target/*.jar extract --layers --launcher --destination extracted

FROM eclipse-temurin:25-jre
RUN useradd --system --uid 10001 app
USER app
WORKDIR /app
COPY --from=build /build/extracted/dependencies/ ./
COPY --from=build /build/extracted/spring-boot-loader/ ./
COPY --from=build /build/extracted/snapshot-dependencies/ ./
COPY --from=build /build/extracted/application/ ./
ENV JAVA_TOOL_OPTIONS="-XX:MaxRAMPercentage=75 -Duser.timezone=UTC"
ENTRYPOINT ["java", "org.springframework.boot.loader.launch.JarLauncher"]
```

- Las pruebas no corren aquí: ya corrieron en el paso 1.
- El perfil (`api`, `realtime` o `worker`) lo pone Docker Compose con `SPRING_PROFILES_ACTIVE`.
- La salud la revisa Docker Compose contra `/actuator/health` de cada proceso.
- La imagen se publica como `ghcr.io/lozano2303/distrialdana-backend:sha-<commit>` (los 7 primeros caracteres del commit).
- Versión de Spring Boot: **4.2.0**, la estable al crear el monorepo.
- Al construir se apagan JaCoCo y SpotBugs (`-Djacoco.skip=true -Dspotbugs.skip=true`), porque ya corrieron en el paso 1.
- **Almacenamiento:** en el plan gratuito, los paquetes privados de GHCR tienen 500 MB. Cada merge a `main` publica una imagen; las capas que no cambian se comparten, pero se acumulan. Hace falta una limpieza que conserve las últimas imágenes y las de cada tag (por confirmar cuántas).
- La primera vez que se publicó, GHCR rechazó la imagen (`denied`) al crear el paquete; al repetir el job, pasó. Desde entonces publica al primer intento.

---

## QA

QA corre en el equipo, con la imagen que publicó el pipeline de `main` y con los **límites del plan del VPS** ([environments.md](./environments.md#límites-de-qa)).

| Paso | Cómo |
|------|------|
| 1. Levantar | `IMAGE_TAG=sha-<commit>` en el `.env` y `docker compose -f infra/compose.yaml -f infra/compose.qa.yaml up -d` |
| 2. Datos | Semilla + generador de datos ficticios con el volumen esperado |
| 3. Humo | Que respondan la salud de los tres procesos, el catálogo, el inicio de sesión y la conexión de tiempo real |
| 4. Funcionales | Los flujos principales de punta a punta: con Playwright y Maestro ([qa-gate.md](../11-quality/qa-gate.md#flujos-de-punta-a-punta)) |
| 5. Carga | **k6** con la carga esperada: ¿cumple los tiempos de respuesta? |
| 6. Estrés | **k6** subiendo hasta que algo falle: ¿dónde se rompe y cómo se recupera? |
| 7. Seguridad | **OWASP ZAP** contra `https://qa.localhost`: escaneo base en cada versión y completo antes de versiones grandes |
| 8. Registrar | El resultado de cada paso, con el commit probado, en el registro de QA (por confirmar dónde: en el monorepo o en la versión de GitHub) |

- Los escenarios y metas de carga están en [performance-testing.md](../11-quality/performance-testing.md); qué hallazgo de seguridad bloquea, en [security-testing.md](../11-quality/security-testing.md#qué-bloquea-una-versión); los criterios para aprobar QA, en [qa-gate.md](../11-quality/qa-gate.md).
- Si QA encuentra algo, se arregla con un PR y se prueba la nueva imagen. **No se pone el tag sobre un commit que no pasó QA.**

---

## Pipeline de versión

Corre al subir un tag `vX.Y.Z` ([git-conventions.md](../00-governance/git-conventions.md#versiones)).

| Paso | Qué hace |
|------|----------|
| 1. Revisar | Que el tag esté sobre un commit de `main` y que exista su imagen `sha-<commit>` |
| 2. Etiquetar | Agrega a esa misma imagen la etiqueta `vX.Y.Z`. No se reconstruye nada |
| 3. Aprobación | El ambiente `production` de GitHub espera la aprobación de quien despliega |
| 4. Respaldo | Por SSH en el VPS: respaldo de PostgreSQL antes de migrar ([migration-strategy.md](../06-data/migration-strategy.md)) |
| 5. Descargar | `docker compose pull` de las imágenes `vX.Y.Z` |
| 6. Migrar | El contenedor de Flyway aplica las migraciones con su usuario propio y se detiene |
| 7. Desplegar | `docker compose up -d`: reinicia la API, el tiempo real, el worker y la entrada |
| 8. Revisar | Espera a que los tres procesos respondan sanos y corre las pruebas de humo contra el dominio |
| 9. Si falla | Vuelve solo a las imágenes del tag anterior (ver [Volver atrás](#volver-atrás)) y avisa |
| 10. Registrar | Crea la versión en GitHub con los cambios y anota el despliegue |

### Cuándo se despliega

- **Fuera del horario comercial**: antes de las 7:00 a. m. o después de las 6:00 p. m., o el domingo, la misma ventana de mantenimiento de [maintenance.md](../13-operations/maintenance.md#ventana-de-mantenimiento). Es el horario que cuenta para la meta de disponibilidad ([observability.md](../13-operations/observability.md#metas-de-disponibilidad-slo)); el horario comercial está por confirmar con la gerencia.
- El tiempo real y el worker son de **una sola copia** ([deployment.md](../05-architecture/deployment.md)): al reiniciar, las conexiones de tiempo real se cortan unos segundos y la web y la app se reconectan solas.
- La estrategia es **reemplazar** (recreate) con una pausa corta, no canary ni blue-green: con un solo servidor no hay dónde correr dos versiones completas. Si hiciera falta cero pausa para la API, se pueden levantar dos copias detrás de Caddy (por confirmar).

---

## Volver atrás

| Caso | Qué se hace |
|------|-------------|
| Falla al desplegar | El pipeline vuelve solo a las imágenes del tag anterior |
| Falla después, en producción | Se corre el workflow de despliegue con el tag anterior (`v1.1.0`) |
| La migración nueva rompe la versión anterior | No debería pasar: las migraciones son compatibles hacia atrás (expand/contract). Si pasa, se arregla **hacia adelante** con una migración nueva |
| Se dañaron datos | Se restaura a un minuto antes del daño ([runbook](../13-operations/runbooks.md#restaurar-datos-dañados)) |

Las migraciones **no se revierten** en producción ([migration-strategy.md](../06-data/migration-strategy.md)).

---

## Checklist antes de aprobar un despliegue

- [ ] El tag está sobre un commit de `main` que pasó QA, con el resultado registrado.
- [ ] Las metas de carga y estrés se cumplieron, y no quedan hallazgos de seguridad que bloqueen.
- [ ] Si hay migraciones, son compatibles con la versión anterior.
- [ ] Es fuera del horario laboral.
- [ ] Alguien queda pendiente los primeros 30 minutos después del despliegue.
- [ ] Si la versión cambia la app de campo, se sabe si basta una actualización por EAS Update o hace falta un APK nuevo ([release-app.md](./release-app.md)).

---

## Registro de despliegues

Lo llena el pipeline de versión en las versiones de GitHub del monorepo. Formato:

| Fecha | Versión | Commit | Aprobó | Duración | Resultado | Notas |
|-------|---------|--------|--------|----------|-----------|-------|
| AAAA-MM-DD | vX.Y.Z | `abc1234` | Quien aprobó | N min | Bien / Volvió a vX.Y.Z | — |

---

## Dependencias al día

- **Dependabot** abre PR semanales para Maven, npm, las imágenes de Docker y las acciones de GitHub.
- La imagen de **Flyway** de `infra/compose.yaml` va en la misma versión que trae Spring Boot: Dependabot solo propone sus parches, y sube junto con Spring Boot. Tampoco propone versiones mayores de **PostgreSQL**, porque cambiar de versión mayor exige migrar los datos.
- Cada uno pasa por el pipeline de PR como cualquier cambio.
- Las actualizaciones de seguridad se atienden apenas llegan; las demás se agrupan.

---

## Workflows del monorepo

Lo que ya corre en [`distrialdana`](https://github.com/lozano2303/distrialdana):

| Workflow | Cuándo | Qué hace |
|----------|--------|----------|
| `backend` | PR que cambia `backend/**`; también lo llama `main` | `./mvnw verify` con Temurin 25: pruebas con Testcontainers y PostgreSQL 18, límites entre módulos, cobertura por capa con JaCoCo y SpotBugs con FindSecBugs. Guarda los reportes 7 días |
| `migrations` | PR o push a `main` que cambia `db/**` o `infra/**` | Con el contenedor de Flyway y su usuario, como en un despliegue: migra la base que deja `main` y aplica el PR encima; después migra todo desde una base vacía |
| `security` | Siempre, y los lunes | gitleaks sobre todo el historial y Trivy sobre las dependencias |
| `main` | Push a `main` que cambia el backend | Pruebas, imagen, Trivy sobre la imagen y publicación en GHCR |

- **Trivy y las dependencias de desarrollo:** sobre `pnpm-lock.yaml`, Trivy solo cuenta lo que llega por `dependencies`, no por `devDependencies`. La app lleva `expo` en `dependencies`, así que su CLI y lo que arrastra cuentan como producción aunque no viajen dentro de la app: así bloqueó `cross-spawn` 7.0.6 en la app de campo, que en la web solo era de desarrollo. Si bloquea una dependencia transitiva, primero se sube dentro de los rangos que ya permiten los paquetes (`pnpm up -r --depth Infinity <paquete>`); un `overrides` en `pnpm-workspace.yaml` solo si ningún rango alcanza la versión arreglada.
- **Trivy y Maven Central:** para revisar un `pom.xml`, Trivy pide a Maven Central los POM de las dependencias uno por uno, y Maven Central lo bloquea (error 429). Por eso Maven baja antes las dependencias y Trivy las lee del caché con `--offline-scan`.
- La herramienta de cada revisión corre en un contenedor con versión fija (`zricethezav/gitleaks`, `aquasec/trivy`), no con la acción de terceros, para controlar qué código corre en el CI.
- `mvnw` y los scripts `.sh` deben tener permiso de ejecución en git (`git update-index --chmod=+x`); si se agregan desde Windows, llegan sin él y fallan en el runner.

---

## Repositorio de documentación

Este repositorio (`distrialdana-docs`) **ya tiene** su workflow: [`.github/workflows/docs.yml`](../.github/workflows/docs.yml). Corre en cada PR hacia `main` y en cada push a `main`.

| Revisión | Herramienta | Qué valida | Constancia |
|----------|-------------|------------|------------|
| Contratos | Redocly CLI | Los 11 contratos OpenAPI, con las reglas de [redocly.yaml](../07-api/redocly.yaml) | [07-api/validation.md](../07-api/validation.md) |
| Diagramas | Mermaid CLI | Cada bloque `mermaid` de cualquier archivo Markdown | [08-uml/diagram-index.md](../08-uml/diagram-index.md#validación) |
| Modelos de datos | `@dbml/core` con un script propio ([build-dbml.mjs](../.github/scripts/build-dbml.mjs)) | Los 11 modelos DBML; que cada referencia entre módulos apunte a una tabla que existe; que el [modelo completo](../06-data/models/00-full-system.dbml) coincida con los 11 | La marca del workflow en el PR |
| Enlaces | Script propio ([check-links.mjs](../.github/scripts/check-links.mjs)) | Que cada enlace relativo apunte a un archivo que existe y, si lleva `#`, a un título que existe | La marca del workflow en el PR |

- No revisa enlaces a internet: cambian solos y harían fallar PR que no tocaron nada.
- No revisa que el contenido sea correcto, solo la forma.
- El check `docs` debe estar en verde antes de fusionar. GitHub no lo exige porque el repositorio es privado y está en el plan gratuito ([git-conventions.md](../00-governance/git-conventions.md#cuidar-main)).
