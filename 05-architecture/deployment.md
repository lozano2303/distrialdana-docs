# Despliegue — Plataforma Distrialdana

> Qué piezas se despliegan, dónde, cuántas copias de cada una y qué necesita cada entorno.
>
> **Estado:** borrador. La infraestructura está decidida en el [ADR-014](./decisions/ADR-014-infrastructure.md); lo que falta va marcado **(por confirmar)**.
> El detalle operativo está en [10-devops](../10-devops/README.md) (pipelines y configuración de cada entorno) y [13-operations](../13-operations/README.md) (monitoreo, respaldos e incidentes).

---

## Dónde corre

| Qué | Dónde |
|-----|-------|
| Producción | VPS de Hostinger, con todo en contenedores de Docker Compose. Plan recomendado: KVM 4 (por confirmar) |
| Protección | Cloudflare, plan gratuito, delante del VPS |
| Proxy inverso | Caddy, en un contenedor del VPS |
| Desarrollo | Docker Compose en el equipo de desarrollo |
| Dominio | Comprado en Hostinger, con los DNS en Cloudflare (por confirmar cuál) |

---

## Piezas que se despliegan

| Pieza | Qué es | Copias | Notas |
|-------|--------|--------|-------|
| Caddy | Proxy inverso | Una | HTTPS automático; manda `/api` a la API y `/ws` al tiempo real; sirve la web |
| API | Proceso Java + Spring | Una o más | Sin estado propio: se pueden agregar copias detrás de Caddy |
| Tiempo real | Proceso Java + Spring con WebSocket y STOMP | **Una** | El intermediario en memoria solo funciona con una copia ([ADR-010](./decisions/ADR-010-realtime-websocket-stomp.md)) |
| Worker | Proceso Java + Spring con tareas en segundo plano | **Una** | Con varias copias, dos podrían vencer la misma reserva o enviar el mismo correo. Si algún día hacen falta más, cada tarea necesita un bloqueo propio (por confirmar) |
| Base de datos | PostgreSQL 18 | Una | Con respaldos fuera del VPS ([ADR-004](./decisions/ADR-004-postgresql-18.md)) |
| Almacén de archivos | RustFS, compatible con S3 | Uno | Con respaldos fuera del VPS ([ADR-011](./decisions/ADR-011-file-storage.md)) |
| Web | Archivos estáticos de React + Vite | — | Los sirve Caddy |
| App de campo | App de Expo | — | En Android se reparte como APK, sin tienda; el código no nativo se actualiza con EAS Update ([ADR-013](./decisions/ADR-013-frontend.md)) |

---

## Diagrama

```
                         Internet
                            │ HTTPS
                            ▼
              ┌───────────────────────────┐
              │ Cloudflare (plan gratuito)│  denegación de servicio,
              │                           │  CDN de imágenes, DNS
              └─────────────┬─────────────┘
                            │ HTTPS
 ┌──────────────────────────┼──── VPS de Hostinger (Docker Compose) ───┐
 │                          ▼                                          │
 │            ┌───────────────────────────┐                            │
 │            │ Caddy                     │  HTTPS automático,         │
 │            │                           │  web estática              │
 │            └───┬───────────┬───────────┘                            │
 │                │ /api      │ /ws                                    │
 │                ▼           ▼                                        │
 │          ┌─────────┐  ┌─────────────┐  ┌─────────┐                  │
 │          │  API    │  │ Tiempo real │  │ Worker  │                  │
 │          │ (1..n)  │  │    (1)      │  │   (1)   │                  │
 │          └────┬────┘  └──────┬──────┘  └────┬────┘                  │
 │               └──────────────┼──────────────┘                       │
 │                   ┌──────────┴──────────┐                           │
 │                   ▼                     ▼                           │
 │            ┌─────────────┐      ┌──────────────┐                    │
 │            │ PostgreSQL  │      │    RustFS     │                    │
 │            └─────────────┘      └──────────────┘                    │
 └──────────────────────────────────────────────────────────────────────┘
                                  │
                                  ▼
                       Respaldos fuera del VPS
                         (Cloudflare R2)
```

---

## Entornos

| Entorno | Dónde | Para qué | Datos |
|---------|-------|----------|-------|
| Local | Equipo de desarrollo, con Docker Compose | Desarrollo | Ficticios |
| QA | Local, en el equipo de desarrollo, con los límites de procesador y memoria del plan del VPS | Pruebas funcionales, de carga, de estrés y de seguridad antes de cada versión; usa la pasarela CapySoft Payment Sandbox. Detalle en [environments.md](../10-devops/environments.md) | Ficticios |
| Producción | VPS de Hostinger | Uso real de la empresa | Reales |

- Los datos reales de la empresa **nunca** se copian a local ni a QA.
- Para que las pruebas de carga sirvan para elegir el plan del VPS, los contenedores corren con **límites de procesador y memoria iguales a los del plan** que se evalúa. Sin esos límites, el equipo de desarrollo daría resultados más optimistas que el VPS.
- Las pruebas de carga se hacen con **k6**. Los escenarios y las metas están en [performance-testing.md](../11-quality/performance-testing.md).

---

## Requisitos de la infraestructura

| Requisito | Detalle | Referencia |
|-----------|---------|------------|
| Solo HTTPS | Cloudflare hacia el usuario y Caddy hacia Cloudflare; nada se expone sin cifrar | `RNF-SEG-06` |
| WebSocket | Cloudflare y Caddy dejan pasar WebSocket hacia el proceso de tiempo real | [ADR-010](./decisions/ADR-010-realtime-websocket-stomp.md) |
| Límites por IP | Reglas en Cloudflare y en la API. La API cuenta por la IP del visitante, no la de Caddy: Caddy solo confía en Cloudflare y la API solo en Caddy ([guidelines.md](../07-api/guidelines.md#de-dónde-sale-la-ip)) | `RNF-SEG-05`, `RNF-SEG-10`, `RNF-SEG-11` |
| IP del VPS oculta | El VPS solo acepta tráfico web que llega desde Cloudflare | `RNF-SEG-11` |
| Secretos | Llaves y contraseñas solo en variables de entorno, fuera del repositorio | `RNF-SEG-08` |
| Zona horaria | Los servidores trabajan en UTC; la plataforma muestra la hora de Colombia | `RNF-MAN-03` |
| Respaldos de la base | En Cloudflare R2: WAL continuo y copias completas; se pierden menos de 5 minutos y se vuelve en 4 horas ([backup-and-recovery.md](../13-operations/backup-and-recovery.md)) | `RNF-DIS-02` |
| Respaldos de archivos | Copia diaria de RustFS en Cloudflare R2 ([backup-and-recovery.md](../13-operations/backup-and-recovery.md)) | [ADR-011](./decisions/ADR-011-file-storage.md) |
| Correo | Proveedor para enviar notificaciones y códigos: lo más probable, Google (Gmail o Google Workspace) por SMTP (por confirmar) | `HU-NOT-001` |

---

## Por confirmar

- **Dominio** de la plataforma.
- **Plan del VPS:** KVM 4, recomendado tras la primera prueba de carga: el KVM 2 no cumple ni el uso normal ([performance-testing.md](../11-quality/performance-testing.md#primera-medición-catálogo)). Lo aprueba la gerencia y se confirma midiendo en el VPS de QA.
- **Respaldos:** decididos en [backup-and-recovery.md](../13-operations/backup-and-recovery.md); falta confirmar las metas con la gerencia y si el plan del VPS incluye instantáneas.
- **Proveedor de correo:** lo más probable, Google por SMTP. Falta decidir si es una cuenta de Gmail gratuita (cerca de 500 correos al día) o de Google Workspace (2.000 por usuario al día), según el volumen.
- **Tablets del personal de campo:** si son Android, la app se reparte como APK sin costo. Si son iPad, hace falta el Apple Developer Program, que cuesta 99 dólares **al año** (por confirmar con la gerencia).
- **Costos** del VPS, el dominio y, si aplica, la cuenta de Apple: sin definir; los aprueba la gerencia.
