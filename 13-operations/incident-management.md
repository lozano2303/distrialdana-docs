# Gestión de incidentes — Plataforma Distrialdana

> Qué tan grave es una falla, qué se hace, a quién se avisa y cómo se aprende de ella. Pensado para un equipo pequeño.
>
> **Estado:** borrador. Los tiempos de respuesta suponen una persona que opera; se ajustan cuando haya equipo (por confirmar).

---

## Severidades

| Nivel | Qué es | Ejemplos | Responder | Resolver o mitigar |
|:-----:|--------|----------|:---------:|:------------------:|
| **P1** | La plataforma no se puede usar, o hay **datos expuestos o dañados** | No responde; nadie puede ingresar; se filtró un secreto; se expusieron datos personales | 15 min en horario comercial; 1 hora fuera | 4 horas |
| **P2** | Un flujo crítico no funciona, sin alternativa | No se pueden enviar cotizaciones; los asesores no reciben solicitudes; no se puede firmar; los respaldos fallan | 1 hora en horario comercial | 1 día hábil |
| **P3** | Algo falla pero hay alternativa o afecta a pocos | Un reporte no exporta; las imágenes cargan lento; una importación del ERP falló | Siguiente día hábil | 1 semana |
| **P4** | Molestia menor | Un texto mal escrito; un ícono desalineado | — | Próxima versión |

**Flujos críticos:** catálogo, ingresar, carrito y cotización, toma y precios del asesor, firma de órdenes de compra, catálogo sin internet de la app. Fallar en cualquiera de ellos en horario comercial es al menos P2.

Ante la duda, se elige la severidad **más alta**: bajarla después es fácil.

---

## Roles

| Rol | Quién | Qué hace |
|-----|-------|----------|
| **Quien responde** | Quien opera la plataforma | Diagnostica, mitiga, decide y registra |
| **Quien comunica** | Una persona de la empresa designada por la gerencia (por confirmar) | Avisa a los asesores, a la gerencia y, si hace falta, a los clientes, con lo que le pase quien responde |

Mientras el equipo sea de una persona, quien responde avisa primero a quien comunica y después se dedica solo a resolver.

---

## Pasos

### 1. Detectar (0–5 min)

La mayoría llega por una alerta ([observability.md](./observability.md#alertas)). También puede llegar por un asesor, un cliente o la gerencia.

- Confirmar que es real: abrir la plataforma, revisar el tablero general.
- Abrir el registro del incidente: `INC-AAAA-NNN`, hora de inicio, qué se ve.

### 2. Clasificar (5–10 min)

- Elegir la severidad con la tabla de arriba.
- Si hay **datos personales** de por medio, sigue también [Datos personales expuestos](#datos-personales-expuestos).

### 3. Comunicar (10–15 min)

| Severidad | A quién | Cómo |
|-----------|---------|------|
| P1 | Quien comunica, la gerencia y los asesores | Mensaje al grupo de la empresa (canal por confirmar) y banner en la plataforma si responde |
| P2 | Quien comunica y los asesores del flujo afectado | Mensaje al grupo |
| P3 y P4 | Nadie, salvo que pregunten | Se anota y se arregla |

Mensaje base:

> **Incidente en la plataforma (P1).** Desde las 10:05 a. m. no se pueden enviar cotizaciones. Estamos trabajando en ello. Mientras tanto, tomen los pedidos por teléfono o WhatsApp. Próxima actualización: 10:45 a. m.

- Siempre con **la hora de la próxima actualización**, aunque no haya novedades.
- Sin detalles técnicos ni culpables.

### 4. Diagnosticar (10–30 min)

1. ¿Qué cambió? Último despliegue, última migración, última importación del ERP.
2. Tablero general y del proceso afectado: errores, p95, memoria, disco, reinicios.
3. Registros filtrados por `traceId` o por módulo en Grafana Cloud.
4. Buscar el runbook de esa falla ([runbooks.md](./runbooks.md)).

### 5. Mitigar

**Primero que vuelva a funcionar; después, entender por qué.**

| Si… | Mitigar con |
|-----|-------------|
| Empezó después de un despliegue | Volver a la versión anterior ([ci-cd.md](../10-devops/ci-cd.md#volver-atrás)) |
| Un proceso está colgado | Reiniciarlo |
| Se llenó el disco | Liberar espacio ([runbook](./runbooks.md#disco-lleno)) |
| Un ataque | Reglas en Cloudflare ([runbook](./runbooks.md#ataque-o-tráfico-anormal)) |

### 6. Resolver y cerrar

- Confirmar que el flujo afectado funciona, con la misma prueba que lo detectó.
- Avisar el cierre con la hora y qué se hizo.
- Cerrar el registro con la duración y la causa probable.
- P1 y P2: postmortem dentro de los 2 días hábiles siguientes.

---

## Datos personales expuestos

Si un incidente expone, pierde o deja ver sin autorización datos personales (de clientes, empleados o postulantes), además de lo anterior:

1. **Contener:** cerrar el acceso (revocar sesiones o llaves, bloquear la ruta, quitar el archivo público).
2. **Medir:** qué datos, de cuántas personas, desde cuándo y quién pudo verlos. Los registros de auditoría (`RNF-AUD-01`) y de la API ayudan.
3. **Avisar a la gerencia el mismo día**, como responsable del tratamiento.
4. **Reportar a la Superintendencia de Industria y Comercio** en el Registro Nacional de Bases de Datos. El plazo, según la circular de la SIC, es de **15 días hábiles** desde que se detecta el incidente y se informa a quien debe atenderlo. **Hay que verificarlo con asesoría legal antes de usarlo**, porque las fuentes no coinciden en desde cuándo se cuenta.
5. Decidir con la gerencia y asesoría legal si se avisa a las personas afectadas y cómo.
6. Postmortem obligatorio.

Ver también [security-rules.md](../00-governance/security-rules.md).

---

## Postmortem

**Sin culpables:** se busca qué permitió que pasara y cómo evitarlo, no quién se equivocó. Va en el registro de operación ([maintenance.md](./maintenance.md#registro-de-operación)).

```markdown
# INC-2026-001 — No se podían enviar cotizaciones

| Dato | Valor |
|------|-------|
| Inicio / fin | 2026-03-02 10:05 / 11:20 (1 h 15 min) |
| Severidad | P1 |
| A quiénes afectó | Clientes que intentaban enviar el carrito; los asesores no recibieron solicitudes |
| Presupuesto de error gastado | 75 de 85 minutos del mes |

## Línea de tiempo
| Hora | Qué pasó | Qué se hizo |
|------|----------|-------------|
| 10:05 | Alerta "muchos errores" | Se confirmó en el tablero |
| 10:12 | Aviso al grupo de la empresa | Pedidos por WhatsApp mientras tanto |
| 10:40 | Se vio que empezó con el despliegue de v1.3.0 | Se volvió a v1.2.0 |
| 11:20 | Todo normal | Cierre |

## Causa
¿Por qué falló? (5 porqués: hasta la causa, no el síntoma)

## Qué ayudó / qué no

## Acciones
| Acción | Responsable | Fecha | Estado |
|--------|-------------|-------|--------|
| Agregar una prueba E2E que cubra este caso | — | — | Pendiente |
```

Toda acción de un postmortem termina en el código (una prueba, una alerta, un arreglo) o en esta documentación (un runbook nuevo). Si no, el incidente se repite.
