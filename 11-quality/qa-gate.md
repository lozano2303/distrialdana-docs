# Aprobación de QA — Plataforma Distrialdana

> Qué debe pasar para dar QA por aprobado y poner el tag de una versión, cuáles son los flujos de punta a punta y dónde queda el registro.
>
> **Regla:** no se pone un tag sobre un commit que no pasó QA ([ci-cd.md](../10-devops/ci-cd.md#qa)).

---

## Antes de empezar QA

- [ ] La imagen candidata existe en GHCR (`sha-<commit>`) y viene de un commit de `main` con el CI en verde.
- [ ] QA está levantado con esa imagen y los límites del plan del VPS ([environments.md](../10-devops/environments.md#límites-de-qa)).
- [ ] Las migraciones corrieron sobre una copia de la base de QA de la versión anterior, no solo sobre una base vacía.
- [ ] Los datos tienen el volumen de los supuestos de carga ([performance-testing.md](./performance-testing.md#supuestos-de-uso)).
- [ ] Se sabe qué historias entran en la versión y cuáles tocan la app de campo ([release-app.md](../10-devops/release-app.md)).

---

## Criterios para aprobar

| # | Criterio | Cómo se comprueba |
|:-:|----------|-------------------|
| 1 | Las pruebas de humo pasan | Salud de los tres procesos, catálogo, inicio de sesión y conexión de tiempo real |
| 2 | Los flujos de punta a punta de lo que cambió pasan, y los críticos siempre | [Flujos de punta a punta](#flujos-de-punta-a-punta) |
| 3 | Los criterios de aceptación de cada historia de la versión se cumplen | Automatizados en los flujos, o revisados a mano con la lista de la historia |
| 4 | Las metas de carga se cumplen | `K6-01`, `K6-02`, `K6-04` y `K6-06` en cada versión; `K6-03`, `K6-05` y `K6-07` en versiones grandes ([performance-testing.md](./performance-testing.md#escenarios)) |
| 5 | Ningún hallazgo de seguridad crítico o alto, y los medios justificados | ZAP, Trivy y ASVS ([security-testing.md](./security-testing.md#qué-bloquea-una-versión)) |
| 6 | La app de campo funciona contra QA | Maestro en el canal `preview`, incluido el catálogo sin internet |
| 7 | Se puede volver atrás | La versión anterior arranca sobre la base ya migrada (expand/contract) |

Si un criterio no pasa, se arregla con un PR, se prueba la imagen nueva y QA se repite **completo** para los criterios 1, 2 y 7, y solo en lo afectado para los demás.

---

## Flujos de punta a punta

Los flujos críticos (**C**) corren en cada versión; los demás, cuando la versión toca su área. La web se prueba con **Playwright** y la app con **Maestro**.

| Código | Flujo | Herramienta | Historias | Crítico |
|--------|-------|-------------|-----------|:-------:|
| `E2E-01` | Registro, activación con el código de Mailpit, inicio de sesión, registro del negocio, aprobación por un asesor y cierre de sesión | Playwright | HU-SEC-001 a 004, HU-CUS-002 | C |
| `E2E-02` | Del carrito al pedido: el cliente arma el carrito y lo envía; dos asesores intentan tomarla y solo uno gana; precios, chat y confirmación; avisos en tiempo real a cada uno | Playwright, dos navegadores | HU-CAT-001 a 003, HU-QUO-001 a 004, 007, 008, HU-NOT-001 | C |
| `E2E-03` | Ajustar y cancelar: devolver al carrito, cancelar, cancelar por inactividad y los vencimientos con el reloj adelantado | Playwright | HU-QUO-005, 006, 013 a 015 | C |
| `E2E-04` | Ciclo del pedido: alistamiento, despacho, entrega, solicitud de cancelación y rechazo en la entrega | Playwright | HU-QUO-009 a 012 | |
| `E2E-05` | Compras: crear una orden, firmar un lote con la contraseña, correo a tesorería en Mailpit, verificar el código, recibida, pagada, anular y aprobar el mes | Playwright | HU-PUR-001 a 008 | C |
| `E2E-06` | Mercadeo: ruta base, calendario, ausencia con cobertura, aprobar e imprimir la planilla, registrar la planilla firmada y recordatorios | Playwright | HU-MER-001 a 005, 007 | |
| `E2E-07` | App de campo: descargar el catálogo, cortar la red, navegar y buscar; cortar una descarga a la mitad; ver la ruta del día | Maestro | HU-CAT-004, 005, HU-MER-006 | C |
| `E2E-08` | Atención al cliente: PQRSF con adjunto, postulación con hoja de vida, mensaje de contacto y su gestión desde el panel de recursos humanos | Playwright | HU-SER-001 a 005 | |
| `E2E-09` | ERP: subir un reporte, ver su resultado e inconsistencias y consultar los clientes actualizados | Playwright | HU-ERP-001, HU-CUS-001 | |
| `E2E-10` | Administración: asignar roles, reemplazar la imagen de un producto, consultar agencias, suspender y restablecer reservas | Playwright | HU-SEC-005, HU-STO-001, HU-LOC-001, HU-CUS-003 | |

- **El reloj adelantado** (`E2E-03`) necesita poder mover la hora de la plataforma solo en el perfil `qa`; en producción esa opción no existe (por confirmar cómo).
- Los flujos `E2E-02` y `E2E-03` dependen de la propuesta del ciclo de la cotización y del pedido; si la gerencia la cambia, se ajustan (por confirmar).
- Cada flujo además se mide: tamaños de 390, 768 y 1280 px (`RNF-USA-01`) y accesibilidad con axe (`RNF-USA-05`).

---

## Registro de QA

Cada versión candidata deja un registro con lo que se probó y el resultado. Va en el monorepo, en `qa-reports/` (por confirmar), con un archivo por versión:

```markdown
# QA — v1.2.0

| Dato | Valor |
|------|-------|
| Imagen probada | sha-abc1234 |
| Fecha | AAAA-MM-DD |
| Plan simulado | KVM 2 |
| Probó | Nombre |

## Resultado

| # | Criterio | Resultado | Notas |
|:-:|----------|-----------|-------|
| 1 | Humo | Pasa | |
| 2 | Flujos E2E (E2E-01, 02, 03, 05, 07 + los del área) | Pasa | |
| 3 | Criterios de aceptación | Pasa | HU-QUO-014 revisada a mano |
| 4 | Carga (K6-01, 02, 04, 06) | Pasa | p95 420 ms; pico 1.200 usuarios |
| 5 | Seguridad | Pasa | 1 media justificada: … |
| 6 | App de campo | Pasa | Solo actualización, sin APK |
| 7 | Volver atrás | Pasa | |

**Decisión:** aprobada para el tag v1.2.0.
```

El enlace al registro va en la versión de GitHub que crea el pipeline del tag ([ci-cd.md](../10-devops/ci-cd.md#registro-de-despliegues)).
