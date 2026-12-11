# Changelog — 13-operations

Cambios de la carpeta `13-operations`.
Formato basado en [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/); las entradas más recientes van arriba.

## [Sin publicar]

### Cambiado

- 2026-12-11 — `observability.md`: las métricas van a Alloy por OTLP y solo si se prenden con `DISTRIALDANA_METRICS_EXPORT_ENABLED` (hallazgo F-05 de las pruebas de ruptura).
- 2026-11-28 — `observability.md`: muestreo de trazas por cola en Alloy (TD-017): la aplicación envía todas, Alloy se queda con los `5xx`, los errores fuera de una petición y el 10 % de lo demás; espera de 60 segundos, cómo verlo en local y la prueba del 2026-11-28.
- 2026-11-28 — `observability.md`: chequeo externo decidido (TD-008): sintético de Grafana Cloud a `/actuator/health` cada minuto desde 2 sondas, cabe en el plan gratuito; UptimeRobot de plan B; los pasos de quien opera para crear la cuenta, el chequeo y la alerta, y cómo probarla.
- 2026-11-28 — `backup-and-recovery.md`: pgBackRest decidido (TD-007), cómo está armado, por qué no WAL-G y su riesgo de mantenimiento; la llave que no borra choca con `expire` (por confirmar). `runbooks.md`: comandos con pgBackRest dentro del contenedor de PostgreSQL, restauración aparte con `postgres-restore` y "Probar el respaldo en local" con el resultado del 2026-11-28.
- 2026-11-27 — `maintenance.md`: la cola de correos cada 30 segundos y su purga. `runbooks.md`: consultas de los correos fallidos y cómo reencolarlos.
- 2026-11-27 — `maintenance.md`: purga de avisos (2:20 a. m.) y el cuidado del Outbox (cada 5 minutos y a las 2:45 a. m.). `runbooks.md`: la consulta de los eventos pendientes.
- 2026-11-27 — `maintenance.md`: la purga de Security corre a las 2:15 a. m., qué borra y cómo se revisa.
- 2026-11-27 — `maintenance.md`: la limpieza de archivos corre a las 2:30 a. m., qué borra y cómo se revisa; las purgas de Security quedan aparte, por construir. `runbooks.md`: los huérfanos tampoco se recuperan.
- 2026-11-27 — Respaldos, mantenimiento, observabilidad y runbooks: RustFS en lugar de MinIO.
### Agregado

- 2026-11-21 — `maintenance.md` (borrador): lo automático y cómo se revisa; listas diaria, semanal, mensual (con la prueba de restauración) y anual; ventana de mantenimiento fuera del horario comercial; registro de operación por mes.
- 2026-11-21 — `runbooks.md` (borrador): catorce procedimientos paso a paso: plataforma caída, errores después de desplegar, base lenta, worker atascado, tiempo real caído, correos que no salen, disco lleno, respaldo fallido, restaurar datos dañados a un minuto, recuperar un archivo, VPS perdido en 4 horas, secreto filtrado, ataque y falla de la importación del ERP.
- 2026-11-21 — `incident-management.md` (borrador): severidades P1 a P4 con los flujos críticos; quien responde y quien comunica; seis pasos con mensaje base para la empresa; qué hacer si se exponen datos personales, con el reporte a la SIC en 15 días hábiles (por verificar con asesoría legal); plantilla de postmortem sin culpables.
- 2026-11-21 — `backup-and-recovery.md` (borrador): regla 3-2-1; RPO de menos de 5 minutos en la base y 24 horas en archivos, RTO de 4 horas; WAL continuo y copias completas con pgBackRest a Cloudflare R2, MinIO con rclone, todo cifrado y con llave que no puede borrar; espacio en R2; datos personales en los respaldos (35 días como máximo); qué runbook usa cada restauración; prueba de restauración mensual en un contenedor aparte del VPS.
- 2026-11-21 — `observability.md` (borrador): Grafana Alloy en el VPS hacia Grafana Cloud gratuito y chequeo externo; registros JSON con `traceId` y lo que nunca se registra; métricas de cada proceso, del negocio (Outbox, solicitudes sin tomar, correos, importaciones) y de la máquina; trazas con OpenTelemetry; metas de 99,5 % en horario comercial con presupuesto de unos 85 minutos al mes; tableros y alertas con severidad, canal y runbook.
- 2026-11-21 — `README.md` de la sección: monitoreo y respaldos fuera del VPS; Grafana Cloud gratuito, chequeo externo, alertas por Telegram y correo, respaldos en Cloudflare R2 con pérdida de minutos y meta de 99,5 % en horario comercial; qué cambió frente a TuEvento.
- 2026-11-21 — Este `CHANGELOG.md`.
