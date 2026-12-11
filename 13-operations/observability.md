# Observabilidad — Plataforma Distrialdana

> Qué registra y mide la plataforma, qué meta de disponibilidad tiene, cuándo llega una alerta y a dónde.
>
> **Estado:** borrador. Los límites del plan gratuito de Grafana Cloud se confirman al crear la cuenta.

---

## Cómo está armado

```
 VPS (Docker Compose)                                      Afuera
 ┌───────────────────────────────────────────┐
 │ API · Tiempo real · Worker                │
 │   registros JSON a la salida estándar     │
 │   /actuator/prometheus  (métricas)        │      ┌──────────────────────────┐
 │   trazas OpenTelemetry                    │      │ Grafana Cloud (gratuito) │
 │ PostgreSQL · RustFS · Caddy                │ ───► │ métricas · registros ·   │──► Telegram
 │                                           │      │ trazas · tableros ·      │──► Correo
 │ Grafana Alloy (agente): recoge y envía    │      │ alertas                  │
 └───────────────────────────────────────────┘      └──────────────────────────┘
                                                    ┌──────────────────────────┐
                    https://[dominio]/actuator/health ◄─ Chequeo externo       │──► Telegram
                                                    │ cada minuto              │──► Correo
                                                    └──────────────────────────┘
```

| Pieza | Qué hace | Por qué así |
|-------|----------|-------------|
| **Grafana Alloy** | Un contenedor en el VPS que lee los registros de Docker, consulta las métricas de cada proceso y de PostgreSQL, y lo envía todo a Grafana Cloud | Un solo agente liviano en lugar de Prometheus, Loki y Jaeger en el VPS |
| **Grafana Cloud, plan gratuito** | Guarda y muestra métricas, registros y trazas; evalúa las alertas | Sin costo, fuera del VPS. Según su página de precios: 10.000 series de métricas, 50 GB de registros al mes y 14 días de retención (por confirmar al crear la cuenta) |
| **Chequeo externo** | Llama a la plataforma desde internet cada minuto | Avisa aunque se caiga el VPS completo, incluido Alloy. Es el chequeo sintético de Grafana Cloud (TD-008, [abajo](#chequeo-externo)) |

- Si se pasa del plan gratuito, primero se bajan las métricas que no se usan; pagar el plan Pro es la última opción (lo aprueba la gerencia).
- Nada de lo que se envía tiene datos personales completos (`RNF-PRI-03`): Grafana Cloud es un tercero.

### Chequeo externo

**Decidido (TD-008):** el chequeo sintético de Grafana Cloud (*Synthetic Monitoring*), en la misma cuenta que reciben Alloy y las alertas. Así el aviso sale por el mismo canal de Telegram y correo, y el SLO del chequeo se ve en el mismo tablero.

| Qué | Valor | Por qué |
|-----|-------|---------|
| Tipo | HTTP `GET` | Lo más simple que demuestra que la plataforma responde |
| Dirección | `https://[dominio]/actuator/health` (dominio por confirmar) | Ya es pública y responde `503` si la base no está; no muestra detalles |
| Pasa si | Responde `200` en menos de 5 segundos y el cuerpo trae `"status":"UP"` | Un `200` de una página de error de Cloudflare no cuenta |
| Cada cuánto | Cada minuto | El SLO se mide por minuto |
| Desde dónde | 2 sondas, una en Sudamérica (por ejemplo, São Paulo) y otra en Norteamérica | Con una sola, una falla de esa sonda parece una caída |
| Alerta | La regla "La plataforma no responde" de [Alertas](#alertas): 3 fallas seguidas desde las dos sondas | Evita avisos por un parpadeo de la red |

- **Cabe en el plan gratuito:** cada minuto desde 2 sondas son unas 86.400 ejecuciones al mes. El plan gratuito da 100.000 ejecuciones de pruebas de API al mes, y con 3 sondas ya no alcanza ([costos del chequeo sintético](https://grafana.com/docs/grafana-cloud/cost-management-and-billing/reduce-costs/synthetic-monitoring-costs/); por confirmar al crear la cuenta).
- **Plan B:** UptimeRobot gratuito. Su intervalo mínimo en el plan gratuito es de 5 minutos (por confirmar), así que no cumple el minuto: solo si Grafana Cloud no sirve.
- En el código no hay nada que cambiar: `/actuator/health` ya está abierto. Falta que Caddy lo publique en el dominio cuando se monte el VPS.

#### Lo que hace quien opera

Necesita una cuenta propia; nadie la crea por ella ni guarda sus datos en el repositorio.

1. Crear la cuenta gratuita de Grafana Cloud (la misma de Alloy) con el correo de operación, no con uno personal. La contraseña y el segundo factor van al gestor de contraseñas.
2. En **Testing & synthetics → Synthetics → Add new check**, elegir **API Endpoint** y llenar con la tabla de arriba: `GET`, la dirección de salud, frecuencia de 1 minuto, las dos sondas, código `200`, tiempo máximo de 5 s y la aserción del cuerpo `"status":"UP"`.
3. Ponerle la etiqueta `service=distrialdana` y el nombre `distrialdana-health`.
4. En **Alerting → Contact points**, crear el de Telegram (bot y chat de operación) y el de correo, si no existen todavía.
5. Crear la alerta "La plataforma no responde" sobre el chequeo, como dice [Alertas](#alertas), con su enlace al runbook [La plataforma no responde](./runbooks.md#la-plataforma-no-responde).
6. **Probar la alerta:** apagar la API en QA unos 5 minutos (o apuntar el chequeo a una ruta que no existe), confirmar que llegan el aviso a Telegram y el correo, y devolverlo.
7. Anotar en el registro de operación ([maintenance.md](./maintenance.md#registro-de-operación)) que el chequeo quedó activo, con la fecha y la prueba de la alerta.

---

## Registros

### Formato

JSON estructurado, una línea por evento, con el formato estructurado que trae Spring Boot (`logging.structured.format.console`). Docker guarda la salida estándar y Alloy la envía.

```json
{
  "@timestamp": "2026-03-02T13:05:12.417Z",
  "log.level": "INFO",
  "service.name": "api",
  "process.thread.name": "http-nio-8080-exec-4",
  "log.logger": "co.distrialdana.quotes.application.SubmitCartUseCase",
  "message": "Cotización solicitada",
  "traceId": "8f1c2a7e4b9d",
  "module": "quotes",
  "quoteId": "0193f6b2-…",
  "userId": "0193a1c4-…"
}
```

| Campo | Regla |
|-------|-------|
| `service.name` | `api`, `realtime` o `worker` |
| `traceId` | El mismo que devuelve el Problem Details al usuario: con él se encuentra el error ([guidelines.md](../07-api/guidelines.md#errores)) |
| `module` | El módulo del monolito |
| Identificadores | Solo UUID v7, nunca llaves internas ni datos personales |

### Niveles

| Nivel | Cuándo | Ejemplo |
|-------|--------|---------|
| `ERROR` | Algo falló y alguien tiene que mirarlo | No se pudo enviar un correo después de los reintentos |
| `WARN` | Algo raro pero manejado | Un evento del Outbox se reintentó; un `429` por IP |
| `INFO` | Hechos del negocio y del sistema | Cotización tomada, importación terminada, la aplicación arrancó |
| `DEBUG` | Detalle para depurar | Solo en local y QA, nunca en producción por defecto |

### Lo que nunca se registra (`RNF-PRI-03`)

- Contraseñas, tokens, códigos de verificación, el token de reautenticación.
- Correos, teléfonos, documentos de identidad, direcciones o nombres completos.
- El cuerpo de las peticiones ni de los correos.
- El contenido de hojas de vida, soportes de PQRSF o mensajes del chat.

Una prueba de integración revisa los registros de un flujo completo ([testing-strategy.md](../11-quality/testing-strategy.md#cómo-se-comprueba-cada-requisito-no-funcional)).

### Retención

| Dónde | Cuánto |
|-------|--------|
| En el VPS (archivos de Docker) | Rotación por tamaño: 3 archivos de 20 MB por contenedor |
| En Grafana Cloud | La del plan gratuito (14 días según su página de precios, por confirmar) |
| Auditoría de acciones sensibles | **No** es un registro: vive en la base y no se purga (`RNF-AUD-04`) |

---

## Métricas

Spring Boot Actuator con Micrometer expone `/actuator/prometheus` en cada proceso, solo dentro de la red de Docker (Caddy no lo publica).

- **Lo que hay hoy:** cada proceso empuja sus métricas a Alloy por OTLP (`/v1/metrics`), igual que las trazas, y no expone `/actuator/prometheus`. Va apagado por defecto (`DISTRIALDANA_METRICS_EXPORT_ENABLED`): sin Alloy, el exportador dejaba un `ERROR` por minuto en el log y no había forma de ver el pool sin leer los registros (hallazgo F-05 de las [pruebas de ruptura](../11-quality/performance-testing.md#pruebas-de-ruptura-11-dic)). En local, Alloy las escribe en su registro, como las trazas.

### Por proceso: peticiones, errores y duración

| Métrica | Para qué |
|---------|----------|
| `http_server_requests_seconds` (por ruta, método y código) | Peticiones por segundo, errores y p95 de cada ruta |
| Conexiones STOMP abiertas y mensajes enviados | Salud del tiempo real |
| `jvm_memory_used_bytes`, pausas del recolector, hilos | Fugas de memoria y saturación |
| `hikaricp_connections_active` y `_pending` | Si el pool de conexiones a la base se agota |

### Del negocio

| Métrica | Alerta si… |
|---------|-----------|
| Eventos del Outbox sin entregar y edad del más viejo | Hay eventos de más de 5 minutos: el worker está atascado |
| Solicitudes sin tomar por agencia | Varias pasan del primer recordatorio en horario laboral |
| Reservas activas en carritos | Crecen sin parar: el vencimiento no está corriendo |
| Correos en cola y fallidos | Hay fallidos o la cola crece: el proveedor de correo falla o se llegó a su límite diario |
| Días desde la última importación buena del ERP, por tipo | Pasa de los días configurados ([data-dictionary.md](../06-data/data-dictionary.md#valores-configurables)) |
| Intentos de ingreso fallidos y cuentas bloqueadas | Un pico: posible ataque |
| Última ejecución de cada tarea programada (purgas, vencimientos) | No corrió a su hora |

### De la máquina y los servicios

| Fuente | Métricas |
|--------|----------|
| VPS (integración de Alloy) | CPU, memoria, **disco libre**, red |
| PostgreSQL (integración de Alloy) | Conexiones, tamaño de la base, consultas lentas, bloqueos, archivado del WAL |
| Docker | Reinicios de cada contenedor |

---

## Trazas

- **Micrometer Tracing con OpenTelemetry** en los tres procesos: cada petición lleva un `traceId` que sigue por los eventos del Outbox hasta el worker.
- Se envían a Grafana Cloud con muestreo: **el 10 % de las trazas y todas las que fallan** (TD-017).
- Sirven para responder "¿por qué esta petición tardó 4 segundos?": muestran cuánto fue la base, cuánto el almacén de archivos y cuánto el propio código.

### Muestreo

Al empezar una petición no se sabe si va a fallar, así que la decisión se toma **al final de cada traza, en Alloy** (muestreo por cola), y no en la aplicación.

| Dónde | Qué hace | Archivo |
|-------|----------|---------|
| Aplicación | Envía **todas** las trazas a Alloy por OTLP (`management.tracing.sampling.probability: 1.0`). No salen del VPS, así que no gastan el plan gratuito | `backend/src/main/resources/application.yaml` |
| Alloy | Espera 60 segundos desde el primer span de cada traza y se queda con ella si cumple una regla | `infra/alloy/config.alloy` |

Las reglas de Alloy (basta con una):

| Regla | Se queda con | Por qué así |
|-------|--------------|-------------|
| `server-errors` | Las peticiones con `outcome=SERVER_ERROR`: cualquier `5xx`, con o sin excepción | Micrometer pone `outcome` en el span de cada petición |
| `errors-outside-requests` | Las trazas cuya raíz terminó en error y no es una petición, como una tarea del worker | Los `4xx` no cuentan: Spring Security marca con error el span de un `401`, pero es la plataforma haciendo su trabajo ([metas](#metas-de-disponibilidad-slo)) |
| `ten-percent` | El 10 % de las demás | Lo suficiente para ver tiempos normales sin pasarse del plan gratuito |

- **La espera de 60 segundos** tiene que ser mayor que la petición más lenta. Sin base, una petición tarda los 30 segundos de espera del pool de conexiones; si su span llega después de que Alloy decidió, se pierde, y con él la traza que más importa.
- Sin `MANAGEMENT_OPENTELEMETRY_TRACING_EXPORT_OTLP_ENDPOINT` la aplicación no envía nada: así corren las pruebas y, por defecto, el ambiente local. En QA y producción vale `http://alloy:4318/v1/traces`.
- La prueba `TracingTests` revisa que la aplicación entregue todas las trazas y que un `5xx` quede con `outcome=SERVER_ERROR` y un `4xx` no.

#### Verlo en local

1. Levantar Alloy con el perfil `observability`:
   ```powershell
   docker compose --env-file .env -f infra/compose.yaml --profile observability up -d alloy
   ```
2. En el `.env`, descomentar `MANAGEMENT_OPENTELEMETRY_TRACING_EXPORT_OTLP_ENDPOINT=http://localhost:4318/v1/traces` y arrancar el backend.
3. Las trazas que se quedan aparecen en `docker compose --env-file .env -f infra/compose.yaml logs alloy`. Cuántas decidió cada regla está en `http://localhost:12345/metrics` (`otelcol_processor_tail_sampling_count_traces_sampled_total`).

En local, Alloy escribe las trazas en su propio registro con un exportador que en Alloy es experimental (`--stability.level=experimental`, solo en local). En QA y producción ese exportador es el de Grafana Cloud.

**Prueba del 2026-11-28** (con el 10 % en 0 para ver solo las reglas de errores): de 14 trazas, Alloy se quedó con la única que respondió `500` (base apagada, 30 segundos) y descartó 10 respuestas `200` y 3 `401`. En otra corrida, con el 10 % prendido, esa regla dejó pasar 9 de 51 trazas: es al azar, así que con pocas peticiones se aleja del 10 %.
---

## Metas de disponibilidad (SLO)

| Indicador (SLI) | Meta (SLO) | Ventana | Requisito |
|-----------------|------------|---------|-----------|
| Peticiones que responden sin error del servidor (`5xx` o sin respuesta) | **99,5 %** en horario comercial | 30 días | `RNF-DIS-01` |
| Chequeo externo que responde bien | **99,5 %** en horario comercial | 30 días | `RNF-DIS-01` |
| Tiempo de respuesta de la API | p95 menor a 500 ms | 30 días | `RNF-REN-02` |
| Mensajes del chat entregados | p95 menor a 2 s | 30 días | `RNF-TRE-01` |

- **Horario comercial** de referencia: lunes a sábado de 7:00 a. m. a 6:00 p. m. (por confirmar con la gerencia). Fuera de ese horario se mide, pero no cuenta para la meta.
- Los `4xx` no cuentan como errores: son la plataforma haciendo su trabajo (permisos, sin stock, límites).

### Presupuesto de error

Con 99,5 % y unas 286 horas comerciales al mes, el presupuesto es de **unos 85 minutos de caída al mes** en horario comercial.

| Si en el mes se gastó… | Entonces |
|------------------------|----------|
| Menos de la mitad | Normal |
| Más de la mitad | Los despliegues siguientes se revisan con más cuidado y se prioriza lo que causó las caídas |
| Todo | Solo se despliegan arreglos hasta el mes siguiente |

---

## Tableros

| Tablero | Para quién | Qué muestra |
|---------|------------|-------------|
| General | Quien opera; resumen para la gerencia | Disponibilidad del mes y presupuesto de error, peticiones, errores, p95, usuarios conectados |
| Por proceso | Quien opera | API, tiempo real y worker: peticiones, JVM, pool de conexiones, reinicios |
| Negocio | Quien opera y la gerencia | Solicitudes por agencia y tiempo hasta que se toman, cotizaciones vencidas, Outbox, correos, importaciones |
| Base de datos | Quien opera | Tamaño, conexiones, consultas lentas, archivado del WAL y último respaldo |
| VPS | Quien opera | CPU, memoria, disco y red |

---

## Alertas

| Alerta | Condición | Severidad | Canal |
|--------|-----------|:---------:|-------|
| La plataforma no responde | El chequeo externo falla 3 veces seguidas | P1 | Telegram y correo |
| Muchos errores | Más del 5 % de `5xx` durante 5 minutos | P1 | Telegram y correo |
| Lenta | p95 mayor a 1 s durante 10 minutos | P2 | Telegram |
| Worker atascado | Evento del Outbox de más de 5 minutos o una tarea que no corrió | P2 | Telegram |
| Tiempo real caído | Cero conexiones STOMP en horario comercial, o el proceso reinicia | P2 | Telegram |
| Correos fallando | Correos fallidos después de los reintentos | P2 | Telegram |
| Disco del VPS | Menos del 20 % libre (P3) o del 10 % (P2) | P2 / P3 | Telegram |
| Respaldo | No hay respaldo completo en 26 horas, o el WAL lleva 15 minutos sin archivarse | P2 | Telegram y correo |
| Importación del ERP vieja | Pasa de los días configurados | P3 | Correo |
| Posible ataque | Pico de ingresos fallidos o de `429` | P3 | Telegram |
| Certificado | Vence en menos de 14 días (Caddy lo renueva solo; esto avisa si falla) | P3 | Correo |

- Las severidades son las de [incident-management.md](./incident-management.md#severidades).
- **Cada alerta enlaza a su runbook** ([runbooks.md](./runbooks.md)). Una alerta sin runbook no se crea.
- Las alertas P3 no suenan de noche: llegan al correo y se revisan en la mañana.
- Si una alerta suena y nadie tiene que hacer nada, se ajusta o se borra: las alertas que se ignoran hacen que se ignore también la importante.
