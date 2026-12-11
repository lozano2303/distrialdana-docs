# Costos estimados — Plataforma Distrialdana

> Cuánto cuesta operar y construir la plataforma según lo documentado: servicios, licencias y equipo. Sirve para que la gerencia apruebe el presupuesto de la fase 2 ([Q-007](./open-questions.md#q-007), [Q-061](./open-questions.md#q-061)).
>
> **Revisado:** 2026-11-21; el VPS, el 2026-12-01, tras la segunda prueba de carga. Precios en dólares de las páginas oficiales a esa fecha; cambian, así que se confirman al contratar. Para pesos se usa una **TRM de referencia de 4.000 COP por dólar** (por confirmar la del día). No incluye salarios.

---

## Resumen

| Concepto | Mensual | Anual | Tipo |
|----------|--------:|------:|------|
| Licencia de IA para desarrollo | USD 100 | USD 1.200 | Recurrente |
| VPS (Hostinger KVM 4, recomendado) | USD 13 a 29 | USD 156 a 348 | Recurrente |
| Dominio | — | USD 15 a 35 | Recurrente |
| Correo (si se pasa de Gmail gratuito) | COP 29.200 por cuenta | COP 350.400 por cuenta | Recurrente, opcional |
| Monitoreo, respaldos, CDN, CI y alertas | USD 0 | USD 0 | Planes gratuitos |
| **Total recurrente aproximado** | **USD 115 a 132** (≈ COP 460.000 a 530.000) | **USD 1.370 a 1.585** (≈ COP 5,5 a 6,3 millones) | |
| Equipo de desarrollo, si hace falta | — | — | Una vez, por cotizar |

La mayor parte del costo es la licencia de IA; la infraestructura es barata porque usa planes gratuitos donde se puede ([dependencies.md](./dependencies.md#servicios-externos)).

---

## Infraestructura

| Servicio | Plan | Precio | Nota |
|----------|------|--------|------|
| **Hostinger, VPS KVM 4** (recomendado) | 4 vCPU, 16 GB | Unos USD 12,99 al mes con pago a 24 meses; unos **USD 28,99 al mes** al renovar | Se paga el periodo por adelantado ([precios de Hostinger](https://www.hostinger.com/pricing/vps-hosting)); precio por confirmar en la página al contratar. Recomendado tras la primera prueba de carga: el KVM 2 no cumple ni el uso normal ([performance-testing.md](../11-quality/performance-testing.md#primera-medición-catálogo), [R-008](./risks.md#r-008)). Con el catálogo optimizado aguanta 2.600 usuarios con p95 de 4 ms: cumple el pico de 1.200 con margen ([segunda medición](../11-quality/performance-testing.md#segunda-medición-catálogo-optimizado)) |
| Hostinger, VPS KVM 8 | 8 vCPU, 32 GB | Unos USD 49,99 al mes al renovar | Ya no hace falta por el catálogo: con las consultas optimizadas, el KVM 4 cumple el pico con margen ([segunda medición](../11-quality/performance-testing.md#segunda-medición-catálogo-optimizado)). Queda de respaldo si la medición en QA con todos los módulos lo pide |
| Hostinger, VPS KVM 2 | 2 vCPU, 8 GB | USD 8,99 al mes con pago a 24 meses; USD 14,99 al mes al renovar | Era el punto de partida. Descartado por la prueba de carga |
| **Dominio** | `.com` o `.co` | USD 15 a 35 al año, según la extensión | Por confirmar cuál ([Q-006](./open-questions.md#q-006)) |
| **Correo** | Gmail gratuito o Google Workspace Business Starter | Gratis hasta ~500 correos al día; Workspace: **COP 29.200** por cuenta al mes en plan anual, COP 35.000 en plan flexible ([precios de Workspace](https://knowledge.workspace.google.com/admin/billing/compare-flexible-and-annual-fixed-term-payment-plans?hl=es-419)) | Una cuenta basta para la plataforma. Workspace si el volumen pasa el límite de Gmail ([R-011](./risks.md#r-011)) |
| Cloudflare (protección y CDN) | Gratuito | USD 0 | [ADR-014](../05-architecture/decisions/ADR-014-infrastructure.md) |
| Cloudflare R2 (respaldos) | Gratuito hasta 10 GB | USD 0; después, unos USD 0,015 por GB al mes ([precios de R2](https://developers.cloudflare.com/r2/pricing/)) | [backup-and-recovery.md](../13-operations/backup-and-recovery.md) |
| Grafana Cloud (monitoreo) | Gratuito | USD 0 | [observability.md](../13-operations/observability.md) |
| GitHub (repositorios, CI, imágenes) | Gratuito | USD 0 | Revisar minutos de Actions si el monorepo es privado. La protección de `main` en repositorios privados pide GitHub Pro o Team ([git-conventions.md](../00-governance/git-conventions.md#cuidar-main)) |
| Expo (EAS) | Gratuito | USD 0 | Por confirmar si alcanzan las construcciones gratuitas |
| Apple Developer Program | Solo si las tablets son iPad | USD 99 al año | [R-012](./risks.md#r-012) |

---

## Licencia de IA

**Propuesta:** un plan de **USD 100 al mes** de una herramienta de IA para desarrollo (hoy, Claude Max 5x, que incluye Claude Code; [precio oficial](https://support.claude.com/en/articles/11049744-how-much-does-the-max-plan-cost)). Es una suscripción mensual: se puede cancelar en cualquier momento.

### Por qué

La plataforma la construye y la opera **una sola persona** ([R-004](./risks.md#r-004)). Son 56 historias, 11 módulos, una web, una app, pruebas, seguridad y la operación diaria. La herramienta de IA es lo que hace viable ese alcance con una persona:

| Trabajo | Sin la herramienta | Con la herramienta |
|---------|--------------------|--------------------|
| Código del backend, la web y la app | Todo a mano | La persona diseña y revisa; la herramienta escribe la primera versión siguiendo las reglas de esta documentación |
| Pruebas (unitarias, integración, permisos) | Lo primero que se recorta cuando hay prisa | Se escriben junto con el código ([tdd-guide.md](../11-quality/tdd-guide.md)) |
| Revisión de código y de seguridad | Sin otra persona que revise | Una segunda revisión en cada cambio ([code-review.md](../11-quality/code-review.md)) |
| Documentación | Se queda atrás del código ([R-015](./risks.md#r-015)) | Se actualiza en el mismo trabajo |
| Diagnóstico de incidentes | Leer registros a mano | Ayuda a encontrar la causa más rápido |

**Evidencia:** esta documentación completa (16 carpetas, 18 ADR, 11 modelos de datos, 11 contratos validados, 20 diagramas, estrategia de pruebas, operación y capacitación) se hizo con esta herramienta, en días.

**Para la empresa:** la herramienta no reemplaza a la persona, pero es mucho más barata que sumar un segundo desarrollador. Además, deja documentado todo lo que hace: eso protege a la empresa si algún día otra persona tiene que continuar ([Q-060](./open-questions.md#q-060)).

### Condiciones de uso

- **Nada de datos reales de la empresa** se le entrega a la herramienta: ni bases de datos, ni reportes del ERP, ni datos personales. Trabaja sobre el código y esta documentación, que solo tienen datos ficticios ([security-rules.md](../00-governance/security-rules.md)).
- La cuenta es para el trabajo de la plataforma.
- Si el plan de USD 100 se queda corto en los meses de más trabajo, existe uno de USD 200 al mes. Se evalúa con el uso real, no por adelantado.

---

## Equipo de trabajo

El equipo de desarrollo corre a la vez el IDE, la plataforma completa en Docker, **QA con los límites del VPS** (2 vCPU y unos 6,7 GB solo para los contenedores, [environments.md](../10-devops/environments.md#límites-de-qa)) y k6 generando carga. Por eso necesita más que un computador de oficina.

| Pieza | Mínimo | Recomendado | Por qué |
|-------|--------|-------------|---------|
| Procesador | 6 núcleos | 8 núcleos o más | QA usa 2; k6, el IDE, la compilación y el navegador necesitan el resto |
| Memoria | 16 GB | **32 GB** | QA solo ya ocupa cerca de 7 GB |
| Disco | SSD de 512 GB | SSD NVMe de 1 TB | Imágenes de Docker, bases de QA con el volumen de prueba, Android |
| Celular o tablet Android de gama baja | — | Uno, para pruebas | Probar la web del tendero y la app como las usarán de verdad |

- **Primero se revisa si el equipo actual cumple** (por confirmar). Solo si no, se cotiza uno nuevo o una mejora de memoria, que suele ser lo que más falta y lo más barato.
- Las pruebas de carga dan resultados más confiables si k6 corre en otro equipo de la misma red ([performance-testing.md](../11-quality/performance-testing.md#antes)).

---

## Lo que no está aquí

- **Salarios y vinculación del personal:** no son parte de esta documentación técnica.
- **Costo de la pasarela de pagos real:** depende de si se cobra en línea ([Q-013](./open-questions.md#q-013)).
- **Pago de un plan superior** de Grafana Cloud o R2: solo si se pasa de lo gratuito ([R-014](./risks.md#r-014)).
