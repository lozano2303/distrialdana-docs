# Propuesta de la fase 2 — Plataforma Distrialdana

> Para la gerencia: qué se propone construir, por qué, qué ya está hecho, cuánto cuesta, qué riesgos tiene y qué decisiones se necesitan. Se lee en 10 minutos; cada punto enlaza al detalle.
>
> **Fecha:** 2026-11-21. **Estado:** borrador para la reunión con la gerencia.

---

## 1. El problema

Hoy la venta, las rutas de mercadeo y las compras se manejan **a mano** ([problem-framing.md](./problem-framing.md)):

- El catálogo se muestra en una **presentación en la tablet**; el tendero solo puede pedir en la **visita del asesor**.
- Las rutas y planillas de mercadeo se arman en **hojas de cálculo**, con los **festivos contados a mano**: se demora y se pierde información.
- Las órdenes de compra se hacen en **presentaciones**, se **imprimen** y se **firman en papel**.
- Los formularios de PQRSF y hojas de vida del sitio web **no tienen un proceso detrás**.

Con un volumen del orden de **100.000 cotizaciones al año**, cada minuto que se ahorra por cotización son cientos de horas.

## 2. La propuesta

Una plataforma propia, con **web** para tenderos y personal interno, y **app** en la tablet para asesores y mercaderistas ([vision.md](./vision.md)):

| Para | Qué gana |
|------|----------|
| **Tendero** | Pide desde el celular cuando lo necesita, con el stock a la vista, y conversa con su asesor |
| **Asesor** | Catálogo que busca y funciona sin señal; solicitudes ordenadas, con avisos y plazos |
| **Mercadeo** | Rutas, calendario, festivos y planillas que se calculan solos |
| **Compras y tesorería** | Firma electrónica por lote, sin papel; tesorería recibe el correo al instante y puede verificar cada orden |
| **Recursos humanos** | PQRSF y postulaciones registradas, con evidencia y protección de datos |
| **Gerencia** | Registro de todo, indicadores y una plataforma que no depende de archivos sueltos |

La plataforma **complementa la visita, no la reemplaza**, y **no reemplaza el ERP**: lee de él.

## 3. Lo que ya está hecho

| Qué | Estado |
|-----|--------|
| **Prototipo de la fase 1** | Hecho y presentado |
| **Diseño completo de la fase 2** | Esta documentación: requisitos (52 historias), arquitectura (17 decisiones), modelo de datos (11 módulos), contratos de la API (11, validados), diagramas (20), pruebas, despliegue, operación, capacitación y control del proyecto ([estado](../15-project-control/documentation-status.md)) |
| **Validación automática** | Cada cambio a la documentación se revisa solo: contratos, diagramas y enlaces |

Lo que falta es **aprobarla y construirla**.

## 4. Cómo se entrega

Por versiones que ya sirven, empezando por el núcleo ([roadmap](../15-project-control/roadmap.md)):

| Versión | Qué |
|---------|-----|
| v0.1 | Fundaciones: cuentas, catálogo, importación del ERP |
| v0.2 | Cotizaciones → **piloto en una agencia** |
| v0.3 | Compras con firma electrónica |
| v0.4 | Mercadeo y app de campo |
| v0.5 | PQRSF y postulaciones |
| v0.6 | Ciclo del pedido |
| v1.0 | Todas las agencias |

Las fechas se fijan cuando se apruebe. Cada versión se puede aprobar por separado: si la gerencia prefiere, se aprueba hasta el piloto y se decide el resto con resultados.

## 5. Cuánto cuesta

| Concepto | Costo aproximado |
|----------|------------------|
| Infraestructura (servidor, dominio, correo) | USD 10 a 25 al mes |
| Licencia de IA para desarrollo | USD 100 al mes |
| Monitoreo, respaldos, protección y CI | USD 0 (planes gratuitos) |
| **Total recurrente** | **≈ USD 110 a 125 al mes** (≈ COP 440.000 a 500.000) |
| Equipo de trabajo | Solo si el actual no alcanza; por cotizar |

Detalle y fuentes en [costs.md](../15-project-control/costs.md). La licencia de IA es la mayor parte del costo, y es lo que hace posible que **una sola persona** construya y opere todo el alcance ([por qué](../15-project-control/costs.md#licencia-de-ia)).

## 6. Riesgos principales

| Riesgo | Cómo se maneja |
|--------|----------------|
| El ERP no permite integrarse como se necesita | El diseño funciona con reportes subidos a mano; se piden muestras de los reportes antes de construir ([R-002](../15-project-control/risks.md#r-002)) |
| El stock de la plataforma no es el real | Una sola fuente que manda; el asesor revisa antes del pedido ([R-003](../15-project-control/risks.md#r-003)) |
| Los tenderos no la usan | Piloto, el asesor enseña en la visita, videos cortos ([R-005](../15-project-control/risks.md#r-005)) |
| Una sola persona construye y opera, en etapa práctica | Licencia de IA, documentación y runbooks, y decidir la continuidad antes de que termine la práctica ([R-004](../15-project-control/risks.md#r-004)) |
| Exposición de datos personales | Permisos por rol y por recurso, pruebas de seguridad y procedimiento ante incidentes ([R-009](../15-project-control/risks.md#r-009)) |

Todos los riesgos: [risks.md](../15-project-control/risks.md).

## 7. Cómo se sabe si funcionó

**Métrica principal:** el porcentaje de cotizaciones que pasan por la plataforma. Meta propuesta: **70 % en la agencia piloto** al terminar el piloto ([indicadores](./vision.md#indicadores-de-éxito)).

## 8. Lo que se le pide a la gerencia

1. **Aprobar la fase 2**, completa o hasta el piloto.
2. **Aprobar el presupuesto** recurrente y, si hace falta, el equipo de trabajo.
3. **Responder la agenda de preguntas**: las trece que más desbloquean, empezando por qué permite el ERP, qué stock manda y el horario de los asesores ([agenda](../15-project-control/open-questions.md#agenda-para-la-reunión-con-la-gerencia)).
4. **Designar** la agencia piloto y quién comunica en un incidente.
5. **Decidir** quién mantiene la plataforma después de la etapa práctica ([Q-060](../15-project-control/open-questions.md#q-060)).
