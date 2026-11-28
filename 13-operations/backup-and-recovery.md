# Respaldos y recuperación — Plataforma Distrialdana

> Qué se respalda, dónde, cada cuánto, cuánto se puede perder, cuánto se tarda en volver y cómo se comprueba que los respaldos sirven.
>
> **Estado:** borrador. Cumple `RNF-DIS-02`. La herramienta de respaldo de PostgreSQL es pgBackRest (TD-007), probada en local; lo propio del VPS se confirma al montarlo.

---

## Principio: 3-2-1

- **3 copias** de los datos: la de producción y dos respaldos.
- **En 2 lugares distintos:** el VPS y Cloudflare R2.
- **1 fuera del VPS:** si el VPS desaparece, los datos siguen existiendo.

Un respaldo que nunca se ha restaurado no es un respaldo: es una esperanza. Por eso se prueba **cada mes** ([Prueba de restauración](#prueba-de-restauración)).

---

## Metas

| Meta | Valor | Qué significa |
|------|-------|---------------|
| **RPO** de la base (cuánto se puede perder) | **Menos de 5 minutos** | Si el VPS se cae a las 4:00 p. m., se recupera todo hasta las 3:55 p. m.: cotizaciones, pedidos y firmas incluidos |
| **RPO** de los archivos | **24 horas** | Imágenes y documentos subidos el mismo día podrían tener que subirse otra vez |
| **RTO** (cuánto se tarda en volver) | **4 horas** en horario comercial | Desde que se decide restaurar hasta que la plataforma responde en un VPS nuevo |

Los valores son la propuesta; los confirma la gerencia (`RNF-DIS-02`).

---

## Qué se respalda

| Qué | Cómo | Cada cuánto | Dónde | Cuánto se guarda |
|-----|------|-------------|-------|------------------|
| **PostgreSQL: registro de cambios (WAL)** | Archivado continuo con **pgBackRest** | Continuo: cada segmento lleno o cada 60 segundos | R2, bucket de respaldos | Lo necesario para volver a cualquier minuto de los últimos 14 días |
| **PostgreSQL: copia completa** | pgBackRest | Completa cada domingo; diferencial cada noche a las 2:00 a. m. | R2 | 5 semanas de completas |
| **PostgreSQL: antes de migrar** | pgBackRest, copia diferencial | En cada despliegue con migraciones | R2 | Igual que las demás |
| **RustFS** (imágenes y documentos) | `rclone sync` a un bucket de R2 con versiones | Cada noche a las 3:00 a. m. | R2 | Versiones borradas: 35 días |
| **Configuración** | Los archivos de Docker Compose y el Caddyfile están en el monorepo | Con cada cambio | GitHub | Historial de git |
| **Secretos** (`.env` de producción) | Copia cifrada | Con cada cambio | Gestor de contraseñas de quien opera, y R2 cifrado | La última |
| **El VPS completo** | Instantánea del proveedor, si el plan la incluye (por confirmar) | Semanal | Hostinger | La que dé el plan |

- **Todo se cifra antes de salir del VPS** (AES-256 de pgBackRest; `rclone crypt` para RustFS). La llave **no** vive solo en el VPS: está también en el gestor de contraseñas de quien opera. Sin la llave, los respaldos no sirven.
- El bucket de respaldos tiene **una llave propia que solo puede escribir**, no borrar. Si alguien entra al VPS, no puede borrar los respaldos.
  - Ojo: pgBackRest borra él mismo las copias vencidas (`expire`), así que con una llave que no borra la retención no corre. Falta decidir cómo se cumplen las dos cosas en R2, por ejemplo con reglas de retención del bucket en lugar de `expire` (por confirmar al crear el bucket).

### Cómo está armado pgBackRest

| Pieza | Cómo |
|-------|------|
| **Dónde corre** | Dentro del contenedor de PostgreSQL: la imagen `infra/postgres/Dockerfile` es `postgres:18` con pgBackRest del repositorio oficial de PostgreSQL. No hay un contenedor de respaldo aparte, porque pgBackRest necesita leer los archivos de la base |
| **WAL continuo** | `archive_command` le entrega cada segmento a pgBackRest y `archive_timeout=60` cierra un segmento cada minuto si hubo cambios. Así se cumple el RPO de menos de 5 minutos |
| **Repositorio** | S3: Cloudflare R2 en QA y producción; en local, el bucket `distrialdana-backups` de RustFS |
| **Cifrado** | `aes-256-cbc` con la clave `PGBACKREST_CIPHER_PASS` del `.env` |
| **Retención** | `repo1-retention-full=5`: cinco completas. Los diferenciales y el WAL viven mientras viva su completa |
| **Restaurar aparte** | El servicio `postgres-restore` (perfil `restore` de Compose): misma imagen, volumen propio, sin puertos publicados y sin archivar, para no escribir en el repositorio |
| **Horario** | En el VPS, con el cron del sistema: completa el domingo y diferencial cada noche a las 2:00 a. m. (por confirmar al montarlo, junto con las tareas del worker de [maintenance.md](./maintenance.md)) |

- **pgBackRest solo habla HTTPS con S3.** R2 ya lo es. En local, RustFS va por HTTP, así que el respaldo pasa por `rustfs-tls`, un Caddy con certificado interno, y la verificación del certificado se apaga **solo en local**.
- Cómo se prueba en local, paso a paso: [Probar el respaldo en local](./runbooks.md#probar-el-respaldo-en-local).

### Por qué pgBackRest y no WAL-G

- Trae de fábrica lo que pide este documento: copias diferenciales, cifrado AES-256 y retención por número de completas.
- Se instala con `apt` desde el repositorio de PostgreSQL que ya trae la imagen oficial: no hay que bajar binarios sueltos.
- **Riesgo:** el 27 de abril de 2026 su autor anunció que archivaba el proyecto por falta de patrocinio; en mayo volvió con un grupo de patrocinadores, y la versión 2.60.0 salió el 18 de octubre de 2026 ([noticias de pgBackRest](https://pgbackrest.org/news.html)). Se revisa en el mantenimiento anual ([maintenance.md](./maintenance.md)). Si se vuelve a detener, el plan B es **WAL-G**, que también envía a S3, cifra y acepta HTTP.

### Espacio en R2

El plan gratuito de R2 da 10 GB al mes y no cobra por descargar ([precios de R2](https://developers.cloudflare.com/r2/pricing/)). Hay que estimar si alcanza:

| Pieza | Estimación | Fuente |
|-------|------------|--------|
| Base de datos | Por confirmar con el volumen de QA ([performance-testing.md](../11-quality/performance-testing.md#supuestos-de-uso)) | Se mide en QA |
| WAL de 14 días | Depende de cuánto se escribe al día | Se mide las primeras semanas |
| Imágenes del catálogo | Por confirmar con el catálogo completo | Se mide al cargarlo |

Si se pasa, R2 cobra unos 0,015 dólares por GB al mes por encima del gratuito (por confirmar en su página de precios al contratarlo). El costo lo aprueba la gerencia.

### Datos personales en los respaldos

Los respaldos tienen datos personales, así que cumplen las mismas reglas que la base:
- Una hoja de vida que se borra a los 90 días (`RNF-PRI-05`) sigue en los respaldos hasta que estos vencen: **35 días más como máximo**. Esa es la razón de no guardar respaldos por más tiempo.
- Solo quien opera tiene la llave de los respaldos.

---

## Restaurar

Los pasos detallados están en los runbooks; aquí, qué caso usa cuál.

| Caso | Qué se restaura | Runbook |
|------|-----------------|---------|
| Se borraron o dañaron datos por un error (una migración, un fallo del código) | La base a un **minuto** antes del daño, primero en una base aparte para comparar | [Restaurar datos dañados](./runbooks.md#restaurar-datos-dañados) |
| Se perdió el VPS | Todo en un VPS nuevo: base, archivos, configuración y secretos | [El VPS no vuelve](./runbooks.md#el-vps-no-vuelve) |
| Se borró una imagen o un documento | Esa versión desde el bucket de R2 | [Recuperar un archivo](./runbooks.md#recuperar-un-archivo) |

Antes de restaurar sobre producción **siempre** se restaura primero aparte y se compara: restaurar sobre lo que hay borra lo que pasó después.

---

## Prueba de restauración

**Cada mes**, el primer sábado (por confirmar), fuera del horario comercial:

1. En el VPS de producción, en un contenedor de PostgreSQL **aparte, sin puertos publicados**, se restaura el último respaldo a un minuto elegido de la semana anterior.
2. Se comprueba:
   - [ ] La base arranca y Flyway reporta la última versión de las migraciones.
   - [ ] Los conteos de las tablas principales (clientes, cotizaciones, pedidos, órdenes de compra) coinciden con los de producción a ese minuto.
   - [ ] Una orden firmada de esa semana pasa la verificación de su código.
   - [ ] Tres archivos al azar de RustFS se descargan desde R2 y abren.
3. Se anota cuánto tardó, para comparar con el RTO.
4. Se borra el contenedor y su volumen.
5. Se registra el resultado en el registro de operación ([maintenance.md](./maintenance.md#registro-de-operación)).

La prueba se hace en el mismo VPS porque **los datos reales nunca salen de producción**, ni a local ni a QA ([environments.md](../10-devops/environments.md)).

Si la prueba falla, es un incidente P2: los respaldos no sirven hasta que se arregle.
