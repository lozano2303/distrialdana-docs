# Runbooks — Plataforma Distrialdana

> Qué hacer, paso a paso, en cada falla concreta. Cada alerta de [observability.md](./observability.md#alertas) enlaza a uno de estos.
>
> **Estado:** borrador. Los comandos suponen el VPS con Docker Compose en `/opt/distrialdana` y los nombres de servicio de [local-setup.md](../10-devops/local-setup.md) (por confirmar al montarlo). Se ejecutan por SSH en el VPS.

---

## Índice

| Runbook | Alerta o síntoma | Severidad típica |
|---------|------------------|:----------------:|
| [La plataforma no responde](#la-plataforma-no-responde) | Chequeo externo falla | P1 |
| [Muchos errores después de desplegar](#muchos-errores-después-de-desplegar) | Más del 5 % de `5xx` | P1 |
| [La base está lenta o sin conexiones](#la-base-está-lenta-o-sin-conexiones) | p95 alto; pool agotado | P2 |
| [Worker atascado](#worker-atascado) | Outbox viejo; tarea sin correr | P2 |
| [Tiempo real caído](#tiempo-real-caído) | Cero conexiones STOMP | P2 |
| [Los correos no salen](#los-correos-no-salen) | Correos fallidos | P2 |
| [Disco lleno](#disco-lleno) | Disco con menos del 10–20 % libre | P2 / P3 |
| [Falló el respaldo](#falló-el-respaldo) | Sin respaldo en 26 h; WAL sin archivar | P2 |
| [Restaurar datos dañados](#restaurar-datos-dañados) | Datos borrados o dañados por un error | P1 |
| [Probar el respaldo en local](#probar-el-respaldo-en-local) | Cambió la configuración de pgBackRest o de la imagen de PostgreSQL | — |
| [Recuperar un archivo](#recuperar-un-archivo) | Imagen o documento borrado | P3 |
| [El VPS no vuelve](#el-vps-no-vuelve) | El VPS no arranca o se perdió | P1 |
| [Secreto filtrado](#secreto-filtrado) | Una llave o contraseña quedó expuesta | P1 |
| [Ataque o tráfico anormal](#ataque-o-tráfico-anormal) | Pico de `429` o de ingresos fallidos | P1–P3 |
| [Falló la importación del ERP](#falló-la-importación-del-erp) | Importación fallida o datos viejos | P3 |

---

## La plataforma no responde

1. ¿Responde el VPS? Entrar por SSH. Si no entra, ir a [El VPS no vuelve](#el-vps-no-vuelve).
2. Ver qué contenedores están caídos o reiniciando:
   ```bash
   docker compose ps
   ```
3. Ver por qué cayó el que falla:
   ```bash
   docker compose logs --tail 200 api
   ```
4. Causas comunes: disco lleno ([Disco lleno](#disco-lleno)), memoria agotada (el contenedor sale con código 137), la base no arranca.
5. Levantar lo caído:
   ```bash
   docker compose up -d
   ```
6. Si Caddy y los procesos están arriba pero afuera no responde: revisar el panel de Cloudflare (DNS, reglas, si Cloudflare tiene un incidente propio).

## Muchos errores después de desplegar

1. Si empezó dentro de la hora siguiente a un despliegue: **volver a la versión anterior** sin diagnosticar más ([ci-cd.md](../10-devops/ci-cd.md#volver-atrás)).
2. Las migraciones no se revierten: la versión anterior funciona sobre la base migrada (expand/contract).
3. Ya estable, buscar el `traceId` de un error en Grafana Cloud y reproducirlo en QA.

## La base está lenta o sin conexiones

1. Tablero de base de datos: conexiones, consultas lentas, bloqueos.
2. Consultas que llevan mucho tiempo:
   ```bash
   docker compose exec postgres psql -U postgres -d distrialdana -c \
     "select pid, now() - query_start as duración, state, left(query, 80) from pg_stat_activity where state <> 'idle' order by 2 desc limit 10;"
   ```
3. Si una consulta bloquea a las demás y no es un respaldo ni una migración: cancelarla con `select pg_cancel_backend(<pid>);`.
4. Si el pool de la API está agotado y la base está tranquila: hay conexiones que no se devuelven; reiniciar la API mitiga, y el error va a un PR.
5. Después: la consulta lenta necesita un índice o paginación ([code-review.md](../11-quality/code-review.md)).

## Worker atascado

El worker entrega el Outbox, vence reservas y plazos, envía correos y procesa importaciones. Si se detiene, **las reservas no vencen y los asesores no reciben avisos**.

1. ¿Está vivo? `docker compose ps worker` y sus registros.
2. Eventos pendientes del Outbox y el más viejo (tablero de negocio). En la base: `select event_type, listener_id, publication_date, completion_attempts from platform.event_publication where completion_date is null order by publication_date`.
3. Si un evento falla una y otra vez y bloquea a los demás: anotar su id y su error, marcarlo para revisar y reiniciar el worker.
4. Reiniciar:
   ```bash
   docker compose restart worker
   ```
5. Después de reiniciar, el worker pone al día los vencimientos atrasados. Revisar que las reservas viejas se liberaron.
6. **Nunca** se levantan dos workers para "ir más rápido": dos copias pueden vencer la misma reserva o enviar el mismo correo dos veces ([deployment.md](../05-architecture/deployment.md)).

## Tiempo real caído

1. `docker compose ps realtime` y sus registros.
2. ¿Escucha el canal? En los registros debe aparecer el `LISTEN realtime` al arrancar ([ADR-016](../05-architecture/decisions/ADR-016-realtime-event-delivery.md)).
3. Reiniciar el proceso. La web y la app se reconectan solas y vuelven a pedir el estado por REST.
4. Mientras está caído, **nada se pierde**: las escrituras van por REST; solo se atrasan los avisos en vivo.

## Los correos no salen

1. Tablero de negocio: correos en cola y fallidos, con el error del proveedor. En la base: `select status, count(*), min(created_at) from notifications.email_delivery group by status`; los fallidos con su error: `select email_delivery_id, attempts, last_error, updated_at from notifications.email_delivery where status = 'failed' order by updated_at desc`.
2. Causas comunes:

   | Error | Causa probable | Qué hacer |
   |-------|----------------|-----------|
   | Límite diario | Se pasó el límite de Gmail (~500 al día) o de Google Workspace (~2.000 por usuario) | Esperar al día siguiente; si se repite, cambiar a Workspace o a otro proveedor ([deployment.md](../05-architecture/deployment.md#por-confirmar)) |
   | Autenticación | Cambió la contraseña de aplicación | Actualizar `SPRING_MAIL_PASSWORD` en el `.env` y reiniciar el worker |
   | Conexión | El proveedor no responde | El worker reintenta solo: a los 1, 5, 15 y 60 minutos. Si llegó a `failed` y ya volvió el servicio, se puede reencolar: `update notifications.email_delivery set status = 'pending', attempts = 0, next_attempt_at = now() where status = 'failed' and updated_at > now() - interval '1 day'` |

3. **El correo a tesorería de una firma** es el más importante: si falló, reenviarlo desde el panel de notificaciones del administrador apenas vuelva el servicio. Las firmas ya quedaron hechas.

## Disco lleno

1. Ver qué ocupa:
   ```bash
   df -h
   ```
   ```bash
   docker system df
   ```
2. Liberar, de lo más seguro a lo menos:
   - Imágenes de Docker viejas que no se usan: `docker image prune -a` (las del tag actual y el anterior se conservan, se descargan de GHCR si hacen falta).
   - Registros de Docker: ya rotan; si no, revisar la configuración de rotación.
   - WAL acumulado: si el archivado a R2 falla, PostgreSQL guarda el WAL y llena el disco. Ir a [Falló el respaldo](#falló-el-respaldo).
3. **Nunca** se borran a mano archivos del directorio de datos de PostgreSQL.
4. Si el crecimiento es normal: hay que ampliar el disco o el plan (lo aprueba la gerencia).

## Falló el respaldo

1. Registros del contenedor de respaldos y el estado de pgBackRest:
   ```bash
   docker compose exec -u postgres postgres pgbackrest --stanza=distrialdana info
   ```
2. Causas comunes: la llave de R2 venció o cambió; R2 no responde; se llenó la cuota.
3. Mientras no se arregle, **el WAL se acumula en el disco**: vigilar el espacio.
4. Arreglado, forzar una copia completa nueva y confirmar en el tablero que el archivado volvió.
5. Sin respaldos, la plataforma no tiene red de seguridad: es P2 aunque todo lo demás funcione.

## Restaurar datos dañados

Para cuando un error (del código, de una migración o humano) borró o dañó datos.

1. **Anotar la hora** en que empezó el daño, lo más exacta posible (registros, auditoría).
2. **No restaurar encima de producción.** Restaurar en el contenedor aparte (`postgres-restore`, sin puertos y sin archivar), a un minuto antes del daño:
   ```bash
   docker compose --profile restore run --rm -u postgres postgres-restore pgbackrest --stanza=distrialdana --type=time "--target=2026-03-02 10:04:00-05" --target-action=promote restore
   docker compose --profile restore up -d postgres-restore
   ```
3. Comparar lo dañado entre producción y la copia restaurada.
4. Decidir con la gerencia:
   - **Daño acotado** (unas filas): copiar solo esas filas de la restauración a producción, con un script revisado. Lo que pasó después del daño se conserva.
   - **Daño general:** detener la plataforma, restaurar la base completa a ese minuto y avisar que se pierde lo que pasó después.
5. Registrar todo en el incidente y borrar el contenedor de la restauración y su volumen:
   ```bash
   docker compose --profile restore rm -sf postgres-restore
   docker volume rm distrialdana_postgres-restore-data
   ```

## Probar el respaldo en local

Para cuando cambie la configuración de pgBackRest (`infra/postgres/`) o la imagen de PostgreSQL. Respalda, daña, restaura aparte y, al final, simula que se perdió el volumen. Desde la raíz del monorepo, en PowerShell.

> Borra la base local. Si tienes datos que quieres conservar, usa otro proyecto de Compose (`-p distrialdana-prueba`) y otros puertos.

1. En el `.env`, prender el archivado y poner una clave de cifrado (solo local):
   ```
   POSTGRES_ARCHIVE_MODE=on
   PGBACKREST_CIPHER_PASS=solo-local-cambiar-en-cada-ambiente
   ```
2. Levantar con el perfil `backup`: construye la imagen con pgBackRest, pone HTTPS delante de RustFS (`rustfs-tls`) y crea el bucket `distrialdana-backups`:
   ```powershell
   docker compose --env-file .env -f infra/compose.yaml --profile backup up -d --build postgres flyway rustfs rustfs-tls backup-bucket
   ```
3. Crear el repositorio, revisar que el WAL llega y sacar una copia completa:
   ```powershell
   docker compose --env-file .env -f infra/compose.yaml exec -u postgres postgres pgbackrest --stanza=distrialdana stanza-create
   docker compose --env-file .env -f infra/compose.yaml exec -u postgres postgres pgbackrest --stanza=distrialdana check
   docker compose --env-file .env -f infra/compose.yaml exec -u postgres postgres pgbackrest --stanza=distrialdana --type=full backup
   ```
4. Crear una tabla de prueba con dos filas, **anotar la hora en UTC** (el minuto al que se va a volver), agregar una tercera fila y dañar: borrar la tabla. Luego `select pg_switch_wal();` para que el último WAL salga ya.
5. Restaurar aparte, al minuto anotado, y levantar la copia:
   ```powershell
   docker compose --env-file .env -f infra/compose.yaml --profile restore run --rm -u postgres postgres-restore pgbackrest --stanza=distrialdana --type=time "--target=2026-11-28 14:51:24+00" --target-action=promote restore
   docker compose --env-file .env -f infra/compose.yaml --profile restore up -d postgres-restore
   ```
6. Comprobar en `postgres-restore`: la tabla existe con **solo las dos primeras filas**, `max(version)` de `flyway_schema_history` es la misma de antes y los registros dicen `recovery stopping before commit` y `archive recovery complete`.
7. Simular que se perdió la base: detener `postgres`, borrar su volumen, restaurar con el mismo comando del paso 5 pero sobre el servicio `postgres` y levantarlo. Debe quedar igual que en el paso 6.
8. Limpiar: borrar `postgres-restore` y su volumen como en [Restaurar datos dañados](#restaurar-datos-dañados) y volver a `POSTGRES_ARCHIVE_MODE=off`.

**Última prueba:** 2026-11-28, pgBackRest 2.60.1 y PostgreSQL 18, en un proyecto de Compose aparte.

| Paso | Resultado |
|------|-----------|
| Copia completa (3) | 33 MB, 10,6 s, cifrada |
| Restaurar aparte a un minuto (5–6) | Lista en 12 s; la tabla volvió con las dos filas de antes y sin la tercera; Flyway en la misma versión |
| Base perdida (7) | Lista en 7 s, igual que la restauración aparte; quedó en la línea de tiempo 2 y el archivado siguió (`check` en verde) |

## Recuperar un archivo

1. Ubicar el archivo por su registro en `storage` (versión, fecha).
2. Si la versión sigue en RustFS, no hay que recuperar nada: el registro dice cuál está vigente.
3. Si se borró: restaurar esa versión desde el bucket de R2 con versiones (`rclone`) a RustFS, con la misma ruta.
4. Los archivos purgados por regla (hojas de vida a los 90 días, imágenes viejas a los 45, huérfanos a las 24 horas) **no se recuperan**: se borraron a propósito (`RNF-PRI-05`, `RNF-AUD-02`). En `storage.file_change_log` aparecen como `content_purged`, sin usuario.

## El VPS no vuelve

Meta: plataforma arriba en **4 horas** (RTO).

1. Confirmar con el proveedor que el VPS no vuelve pronto. Si vuelve en menos de una hora, esperar suele ser más rápido.
2. Avisar (P1) y estimar la hora de regreso.
3. Contratar un VPS nuevo del mismo plan.
4. Instalar Docker, clonar la configuración del monorepo y poner el `.env` desde el gestor de contraseñas.
5. Restaurar la base desde R2 al último minuto disponible y RustFS desde su copia.
6. Levantar con el último tag desplegado.
7. Cambiar el DNS en Cloudflare a la IP nueva (la IP sigue oculta detrás de Cloudflare).
8. Probar los flujos críticos ([qa-gate.md](../11-quality/qa-gate.md#flujos-de-punta-a-punta), solo los críticos y a mano).
9. Registrar cuánto tardó y comparar con el RTO.

La prueba de restauración mensual ([backup-and-recovery.md](./backup-and-recovery.md#prueba-de-restauración)) es el ensayo de este runbook.

## Secreto filtrado

Si una llave o contraseña de producción quedó en un repositorio, un mensaje o una captura:

1. **Cambiarla de inmediato** en el `.env` del VPS y en el proveedor:

   | Secreto | Además de cambiarlo |
   |---------|---------------------|
   | Llave de firma del JWT | Todas las sesiones dejan de servir: todos vuelven a ingresar. Avisar a la empresa |
   | Contraseña de la base | Reiniciar los procesos con la nueva |
   | Llaves de RustFS o R2 | Revisar en los registros del proveedor si hubo accesos raros |
   | Contraseña de correo | Revisar los enviados por si se usó para enviar correo falso |
   | Llave SSH de despliegue | Quitarla del VPS y de los secretos de GitHub; crear otra |

2. Reiniciar los procesos que la usan.
3. Si estaba en git: cambiar el secreto es lo que protege. Borrarlo del historial no basta, porque pudo copiarse.
4. Revisar los registros desde el momento de la filtración: ¿alguien la usó?
5. Si pudo haber acceso a datos personales: [Datos personales expuestos](./incident-management.md#datos-personales-expuestos).

## Ataque o tráfico anormal

1. Tablero general y panel de seguridad de Cloudflare: de dónde viene, a qué rutas.
2. Mitigar en Cloudflare, de menos a más:
   - Regla que limita peticiones a la ruta atacada.
   - Bloquear las IP o países de origen si el tráfico es claramente ajeno.
   - Modo "Bajo ataque" de Cloudflare (pide un desafío al navegador; la app de campo y las llamadas de la API pueden verse afectadas: usarlo poco tiempo).
3. Si son intentos contra cuentas: el bloqueo por intentos ya protege (`RNF-SEG-05`); revisar si alguna cuenta entró.
4. Verificar que el VPS solo acepta tráfico desde Cloudflare (`RNF-SEG-11`).

## Falló la importación del ERP

1. Ver la importación en el panel: estado, motivo e inconsistencias ([seq-erp-import](../08-uml/diagrams/seq-erp-import.md)).
2. Una importación fallida **no cambió ningún dato**: la plataforma sigue con los datos anteriores.
3. Causas comunes: el ERP cambió las columnas del reporte, el archivo está incompleto, o es el mismo archivo de antes.
4. Corregir el archivo y volver a subirlo. Si el ERP cambió el formato, es un cambio de código en `erp_integration` (`RNF-MAN-02`).
5. Si los datos llevan muchos días sin actualizarse, avisar a mercadeo: sus rutas usan esas ventas.
