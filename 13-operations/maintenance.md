# Mantenimiento — Plataforma Distrialdana

> Lo que se revisa cada día, cada semana, cada mes y cada año para que la plataforma siga sana, y dónde queda constancia.
>
> **Estado:** borrador. Los días y horas se ajustan con el horario real de la operación (por confirmar).

---

## Automático

Corre solo; lo que hay que hacer es **revisar que corrió** (las alertas avisan si no).

| Qué | Cuándo | Quién lo hace |
|-----|--------|---------------|
| Archivado del WAL a R2 | Continuo | pgBackRest |
| Copia diferencial de la base | Cada noche, 2:00 a. m. | pgBackRest |
| Copia completa de la base | Domingos, 2:00 a. m. | pgBackRest |
| Copia de RustFS a R2 | Cada noche, 3:00 a. m. | rclone |
| Limpieza de archivos: huérfanos a las 24 horas, hojas de vida y soportes a los 90 días, imágenes reemplazadas o retiradas a los 45. Se borra el contenido; el registro se conserva | Cada noche, 2:30 a. m. (antes de la copia a R2) | Worker (`RNF-PRI-05`, `RNF-AUD-02`). Su registro dice cuántos limpió y cuántos fallaron; los que fallan se intentan la noche siguiente |
| Purga de Security: intentos de inicio de sesión a los 90 días; sesiones con sus tokens y códigos, 30 días después de vencer o cerrarse | Cada noche, 2:15 a. m. (antes de la limpieza de archivos) | Worker (`RNF-AUD-03`). Su registro dice cuántas filas borró de cada tabla |
| Purga de avisos: los borrados por su dueño, los leídos a los 180 días y los sin leer a los 365; y los correos enviados, fallidos o cancelados a los 90 | Cada noche, 2:20 a. m. | Worker. Su registro dice cuántos borró de cada uno |
| Cola de correos: enviar los pendientes, reintentar los que fallaron y rescatar los que quedaron a medio enviar | Cada 30 segundos | Worker ([03-notifications.dbml](../06-data/models/03-notifications.dbml)). Su registro solo aparece si hizo algo |
| Outbox: reenviar los eventos pendientes de hace más de 5 minutos y borrar los completados de hace más de 7 días | Cada 5 minutos; cada noche, 2:45 a. m. | Worker ([ADR-002](../05-architecture/decisions/ADR-002-module-events-observer-outbox.md#cómo-quedó-el-outbox)) |
| Vencimiento de reservas y plazos de cotizaciones | Continuo | Worker |
| Renovación del certificado HTTPS | Cuando toca | Caddy |
| Parches de seguridad del sistema operativo | Cada noche | Actualizaciones automáticas de seguridad del VPS (por confirmar la distribución) |
| PR de dependencias e imágenes | Semanal | Dependabot ([ci-cd.md](../10-devops/ci-cd.md#dependencias-al-día)) |

---

## Cada día (5 minutos, al empezar la jornada)

- [ ] Tablero general: ¿algo raro en la noche? Errores, reinicios, p95.
- [ ] Alertas P3 que llegaron al correo.
- [ ] El respaldo de la noche quedó (tablero de base de datos).
- [ ] Solicitudes sin tomar de días anteriores: no debería haber ninguna.

## Cada semana

- [ ] Revisar y fusionar los PR de Dependabot (pasan por el CI y por QA si tocan algo importante).
- [ ] Espacio en disco y su tendencia: ¿a qué ritmo crece?
- [ ] Consultas lentas de la semana: ¿alguna nueva?
- [ ] Correos fallidos y por qué.
- [ ] Importaciones del ERP: ¿todas al día?
- [ ] Presupuesto de error gastado en el mes ([observability.md](./observability.md#presupuesto-de-error)).

## Cada mes

- [ ] **Prueba de restauración** ([backup-and-recovery.md](./backup-and-recovery.md#prueba-de-restauración)).
- [ ] Disponibilidad del mes contra la meta; resumen corto para la gerencia.
- [ ] Reiniciar el VPS en una ventana fuera de horario si hay parches del núcleo pendientes.
- [ ] Actualizar las imágenes base (Temurin, PostgreSQL 18, Caddy, RustFS) a su último parche, como una versión de parche que pasa por QA.
- [ ] Consumo de los planes gratuitos: Grafana Cloud (series, registros), R2 (GB), GitHub Actions (minutos).
- [ ] Usuarios internos: ¿alguien salió de la empresa y sigue con acceso?
- [ ] Revisar los runbooks que se usaron: ¿sirvieron tal como estaban?

## Cada año

- [ ] Cambiar los secretos de producción que no se hayan cambiado (por confirmar la frecuencia en [environments.md](../10-devops/environments.md#secretos)).
- [ ] Revisar la versión mayor de Java, Spring Boot, PostgreSQL, Node.js y Expo: ¿hay una LTS nueva o alguna sale de soporte?
- [ ] Revisión completa de seguridad con ASVS ([security-testing.md](../11-quality/security-testing.md#asvs)).
- [ ] Revisar el plan del VPS y los costos con la gerencia.
- [ ] Revisar las metas de disponibilidad, RPO y RTO con la gerencia.
- [ ] Renovar el dominio (o confirmar que se renueva solo).
- [ ] Revisar las obligaciones del Registro Nacional de Bases de Datos con asesoría legal ([security-rules.md](../00-governance/security-rules.md)).

---

## Ventana de mantenimiento

Lo que obliga a detener la plataforma (reiniciar el VPS, una migración pesada) se hace **fuera del horario comercial**: antes de las 7:00 a. m. o después de las 6:00 p. m., o el domingo (por confirmar con la operación). Si es más de unos minutos, se avisa a la empresa el día antes.

---

## Registro de operación

Lo que pasa en producción queda escrito en un solo lugar: el monorepo, en `operations-log/` (por confirmar), un archivo por mes.

| Qué se anota | Ejemplo |
|--------------|---------|
| Despliegues | El registro de despliegues de [ci-cd.md](../10-devops/ci-cd.md#registro-de-despliegues) |
| Incidentes y postmortems | `INC-2026-001` ([incident-management.md](./incident-management.md#postmortem)) |
| Pruebas de restauración | Fecha, minuto restaurado, cuánto tardó, resultado |
| Disponibilidad del mes | 99,7 % en horario comercial; 30 de 85 minutos del presupuesto |
| Cambios hechos a mano en producción | Cuándo, qué, por qué. Deberían ser casi ninguno |
