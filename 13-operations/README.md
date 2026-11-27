# 13-operations — Operación

> Cómo se opera la plataforma en producción: cómo se sabe que algo falla antes de que llame un usuario, qué se hace cuando falla, cómo se respaldan los datos y qué se revisa cada semana.

---

## Principio

**El monitoreo y los respaldos viven fuera del VPS.** La plataforma corre en un solo servidor ([ADR-014](../05-architecture/decisions/ADR-014-infrastructure.md)): si el monitoreo o los respaldos estuvieran ahí, se caerían o se perderían junto con ella. Por eso las métricas, los registros y las alertas van a Grafana Cloud, el chequeo de que la plataforma responde corre desde afuera y los respaldos van a Cloudflare R2.

Y una segunda regla: **cada procedimiento está escrito antes de necesitarse.** Un incidente a las 7:30 a. m., con los asesores esperando, no es el momento de averiguar cómo se restaura una base.

---

## Documentos en esta sección

| Archivo | Responde | Estado |
|---------|----------|--------|
| [CHANGELOG.md](./CHANGELOG.md) | Registro de cambios de esta carpeta | ✅ |
| [observability.md](./observability.md) | ¿Qué se registra y se mide? ¿Qué meta de disponibilidad hay? ¿Cuándo llega una alerta y a dónde? | Borrador |
| [backup-and-recovery.md](./backup-and-recovery.md) | ¿Qué se respalda, dónde, cada cuánto, cuánto se puede perder y cómo se restaura? | Borrador |
| [incident-management.md](./incident-management.md) | ¿Qué tan grave es una falla, qué se hace, a quién se avisa y cómo se aprende de ella? | Borrador |
| [runbooks.md](./runbooks.md) | ¿Qué se hace, paso a paso, en cada falla concreta? | Borrador |
| [maintenance.md](./maintenance.md) | ¿Qué se revisa cada día, cada semana y cada mes? | Borrador |

---

## Decisiones de esta sección

| Decisión | Valor |
|----------|-------|
| Monitoreo | **Grafana Cloud, plan gratuito**: métricas, registros, trazas y alertas. El agente Grafana Alloy los envía desde el VPS |
| Chequeo externo | Un servicio gratuito que llama a la plataforma desde afuera cada minuto (por confirmar cuál) |
| Alertas | **Telegram** (bot propio) y **correo** como respaldo |
| Respaldos | **Cloudflare R2**: copia continua del registro de cambios de PostgreSQL más una copia completa cada noche, y copia de RustFS |
| Cuánto se puede perder (RPO) | **Minutos** de datos en la base |
| Meta de disponibilidad | **99,5 % en horario comercial** (supuesto, por confirmar con la gerencia) |

---

## De dónde sale

| Viene de | Qué toma |
|----------|----------|
| [deployment.md](../05-architecture/deployment.md) y [ADR-014](../05-architecture/decisions/ADR-014-infrastructure.md) | Un VPS con Docker Compose, una copia del tiempo real y del worker, respaldos fuera del VPS |
| [non-functional.md](../04-requirements/non-functional.md) | `RNF-DIS-01` (disponibilidad), `RNF-DIS-02` (respaldos), `RNF-PRI-03` (registros sin datos sensibles) |
| [ci-cd.md](../10-devops/ci-cd.md) | Despliegue, volver atrás y el respaldo antes de migrar |
| [security-rules.md](../00-governance/security-rules.md) | Protección de datos personales (Ley 1581 de 2012) |
| TuEvento (`13-operations`) | Los tres pilares, SLO y presupuesto de error, severidades, pasos de respuesta y postmortem |

## Qué cambió frente a TuEvento

| En TuEvento | Aquí | Por qué |
|-------------|------|---------|
| Prometheus, Grafana, Loki y Jaeger en servidores propios | Grafana Cloud gratuito | El VPS no tiene memoria de sobra y el monitoreo no puede caerse con la plataforma |
| PagerDuty y Slack | Telegram y correo | Gratis, en el celular, para un equipo pequeño |
| Cuatro roles en cada incidente | Una persona que responde y una que comunica a la gerencia | El tamaño real del equipo |
| `backup-and-recovery.md` mencionado pero no escrito | Escrito, con la prueba de restauración mensual | `RNF-DIS-02` |
| — | Runbooks de cada falla concreta | Lo que se necesita a la hora del problema |
| — | Datos personales expuestos: reporte a la SIC | Ley 1581 de 2012 |
