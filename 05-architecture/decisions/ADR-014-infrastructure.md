# ADR-014 — Infraestructura: VPS de Hostinger, Docker Compose, Cloudflare y Caddy

- **Fecha:** 2026-11-20
- **Estado:** Aceptada
- **Autor:** Cristofer Lozano

---

## Contexto

La plataforma corre como tres procesos más PostgreSQL y un almacén de archivos ([deployment.md](../deployment.md)). Hace falta decidir dónde se alojan, cómo se empaquetan y qué los protege de internet. Restricciones:
- Una sola empresa y un volumen regional.
- Presupuesto ajustado: la gerencia todavía no aprueba la fase 2.
- Solo HTTPS, WebSocket y protección contra denegación de servicio (`RNF-SEG-06`, `RNF-SEG-11`).

---

## Decisión

**Decidimos:**

| Pieza | Elección | Por qué |
|-------|----------|---------|
| Alojamiento de producción | **VPS de Hostinger** | Un servidor propio, con IP fija, por un costo mensual bajo |
| Empaquetado | **Contenedores con Docker Compose** | Lo que corre en el equipo de desarrollo corre igual en el VPS |
| Protección | **Cloudflare, plan gratuito**, delante del VPS | Protección contra denegación de servicio ilimitada en todos los planes; WebSocket soportado en todos los planes; esconde la IP del VPS; CDN para las imágenes del catálogo |
| Proxy inverso | **Caddy** | HTTPS automático; configuración corta; WebSocket sin configuración extra |
| Almacén de archivos | **RustFS** en el mismo VPS | Compatible con S3 ([ADR-011](./ADR-011-file-storage.md)) sin pagar otro servicio. Era MinIO hasta el 2026-11-27, cuando dejó de publicar su imagen ([ADR-011](./ADR-011-file-storage.md#actualización-rustfs-en-lugar-de-minio)) |
| Dominio | Se compra en Hostinger y sus DNS apuntan a Cloudflare | Cuál dominio (por confirmar) |
| Desarrollo | Docker Compose en el equipo de desarrollo | No se usa como servidor de producción: IP cambiante, apagones y red expuesta |

En el VPS corren, cada uno en su contenedor: Caddy, la API, el tiempo real, el worker, PostgreSQL y RustFS.

---

## Alternativas evaluadas

| Alternativa | A favor | En contra | Por qué no |
|-------------|---------|-----------|------------|
| VPS de Hostinger + Docker Compose | Barato; control total; un solo servidor que administrar | Respaldos y actualizaciones a cargo del equipo | — (elegida) |
| Equipo propio como servidor | Sin costo mensual | IP cambiante, apagones, red expuesta a internet | Poco confiable para producción |
| Servicios administrados en la nube | Respaldos y escalado resueltos | Más costo y más piezas | Sobredimensionado por ahora |
| Nginx como proxy | El más usado y documentado | HTTPS y WebSocket se configuran a mano | Caddy hace lo mismo con menos configuración |
| Traefik como proxy | Pensado para contenedores | Más conceptos; sobra para un solo VPS | Más complejo de lo necesario |
| Solo la protección de red del proveedor | Sin pasos extra | No filtra el tráfico web antes de llegar al servidor | No cubre bien `RNF-SEG-11` |

---

## Consecuencias

**Positivas:**
- Toda la plataforma cabe en un solo servidor y se levanta con un solo archivo de Docker Compose.
- Cloudflare sirve las imágenes del catálogo desde su red, lo que alivia el VPS.

**Negativas o costos:**
- **Todo está en una sola máquina:** si el VPS falla, se cae todo. Por eso los respaldos de PostgreSQL y de RustFS deben guardarse **fuera** del VPS (por confirmar dónde y con qué frecuencia).
- Las actualizaciones de seguridad del sistema operativo y de los contenedores quedan a cargo del equipo.
- El plan inicial sugerido era **KVM 2** de Hostinger, a confirmar con las pruebas de carga locales con k6 ([ADR-019](./ADR-019-load-testing-k6.md)), corriendo Docker Compose con límites de procesador y memoria iguales a los del plan, y según el tamaño del catálogo.
- **Actualización 2026-11-30:** la primera prueba de carga mostró que el KVM 2 no cumple ni el uso normal; se recomienda el **KVM 4** (4 vCPU, 16 GB), por confirmar con la gerencia ([performance-testing.md](../../11-quality/performance-testing.md#primera-medición-catálogo)). La decisión de fondo, un solo VPS con Docker Compose, no cambia.
- **Actualización 2026-12-01:** con las consultas del catálogo optimizadas, el **KVM 4** aguanta 2.600 usuarios con p95 de 4 ms y cumple el pico de 1.200 con margen; el KVM 8 ya no hace falta por el catálogo y queda de respaldo si la medición en QA con todos los módulos lo pide ([performance-testing.md](../../11-quality/performance-testing.md#segunda-medición-catálogo-optimizado)).
- El costo del VPS y del dominio lo aprueba la gerencia (por confirmar).

**Documentos afectados:**
- [deployment.md](../deployment.md)
- [performance-testing.md](../../11-quality/performance-testing.md), con la herramienta de carga en [ADR-019](./ADR-019-load-testing-k6.md)
