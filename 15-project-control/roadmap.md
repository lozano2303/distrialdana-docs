# Roadmap — Plataforma Distrialdana

> En qué orden se construye la plataforma y qué historias entran en cada versión. Sin fechas: se ponen cuando la gerencia apruebe la fase 2 ([Q-001](./open-questions.md#q-001)).
>
> **Estado:** borrador. Cada versión es un tag `vX.Y.Z` del monorepo que pasa por QA antes de salir ([ci-cd.md](../10-devops/ci-cd.md)).

---

## El orden y por qué

```
 v0.1 Fundaciones ─► v0.2 Cotizaciones ─► PILOTO ─► v0.3 Compras ─► v0.4 Mercadeo y app ─► v0.5 Atención ─► v0.6 Pedido ─► v1.0 Todas las agencias
                     (el núcleo)          una agencia
```

1. **Primero lo que todo necesita:** cuentas, permisos, catálogo, archivos y la importación del ERP.
2. **Después el núcleo:** cotizaciones. Es lo que hace distinta a la plataforma ([domain-map.md](../02-domain/domain-map.md)) y lo que se prueba en el piloto.
3. **Compras** va enseguida: es interno, no depende del ERP ni de los tenderos, y le da valor rápido a la gerencia con la firma de órdenes.
4. **Mercadeo y la app de campo** después, cuando el catálogo y los clientes ya funcionan.
5. **El ciclo del pedido** al final: depende de que la gerencia apruebe la propuesta ([Q-016](./open-questions.md#q-016)).

---

## Versiones

### v0.1 — Fundaciones

> **Estado (2026-12-11):** etiquetada como `v0.1.0` en los dos repos, solo como versión de desarrollo. El código está completo: las 14 historias, con la API, la web y la app de campo para el catálogo sin internet. Falta la operación (VPS, dominio, monitoreo y despliegue), que espera [Q-004](./open-questions.md#q-004), [Q-006](./open-questions.md#q-006) y [Q-007](./open-questions.md#q-007). Quedan abiertos dos criterios que dependen de otras versiones o reportes: el carrito (HU-CAT-002 CA3, v0.2) y los demás reportes del ERP (HU-ERP-001 CA3, [Q-035](./open-questions.md#q-035)). HU-NOT-001 se completa en v0.2 con el panel de avisos. Antes de producción faltan además ZAP, ASVS, los flujos de Maestro en la app y repetir los E2E y parte de la carga (`qa-reports/v0.1.0.md` del monorepo).

| Qué | Historias |
|-----|-----------|
| Monorepo, CI/CD, QA local con límites, VPS, monitoreo y respaldos | — ([10-devops](../10-devops/README.md), [13-operations](../13-operations/README.md)) |
| Registro, ingreso, recuperar contraseña, cerrar sesión y roles | HU-SEC-001 a 005 |
| Catálogo público: líneas, aliados, detalle y búsqueda | HU-CAT-001 a 003 |
| Imágenes del catálogo | HU-STO-001 |
| Agencias y municipios | HU-LOC-001 |
| Clientes, registro del negocio y cambios para el ERP | HU-CUS-001, HU-CUS-002 |
| Importar reportes del ERP | HU-ERP-001 |
| Avisos dentro de la plataforma | HU-NOT-001 (base) |

**Necesita antes:** [Q-001](./open-questions.md#q-001), [Q-002](./open-questions.md#q-002), [Q-004](./open-questions.md#q-004), [Q-006](./open-questions.md#q-006), [Q-007](./open-questions.md#q-007), [Q-017](./open-questions.md#q-017), [Q-030](./open-questions.md#q-030), [Q-033](./open-questions.md#q-033), [Q-035](./open-questions.md#q-035), [Q-050](./open-questions.md#q-050), [Q-060](./open-questions.md#q-060), [Q-061](./open-questions.md#q-061).

### v0.2 — Cotizaciones

| Qué | Historias |
|-----|-----------|
| Carrito con reserva de 5 minutos | HU-QUO-001 |
| Solicitar, tomar, poner precios, chat y confirmar | HU-QUO-002 a 004, HU-QUO-008 |
| Ajustar, cancelar y ver mis cotizaciones | HU-QUO-005 a 007 |
| Plazos en horario laboral y cancelación por inactividad | HU-QUO-013 a 015 |
| Suspensión de reservas por órdenes falsas | HU-CUS-003 |
| Mis clientes del asesor (cartera del ERP) | HU-CUS-004 |
| Mi negocio completo, suspender la cuenta y deshabilitar una sucursal desde Clientes | HU-CUS-005 a HU-CUS-007 |
| Avisos en tiempo real y por correo | HU-NOT-001 (completa) |

**Necesita antes:** [Q-010](./open-questions.md#q-010), [Q-011](./open-questions.md#q-011), [Q-013](./open-questions.md#q-013), [Q-014](./open-questions.md#q-014), [Q-031](./open-questions.md#q-031), [Q-062](./open-questions.md#q-062), [Q-063](./open-questions.md#q-063), [Q-070](./open-questions.md#q-070).

**Termina en el piloto** con una agencia ([training-plan.md](../14-training/training-plan.md#piloto)). Mientras el piloto corre, se construye v0.3.

### v0.3 — Compras

| Qué | Historias |
|-----|-----------|
| Órdenes, proveedores, consultar y exportar | HU-PUR-001, HU-PUR-006, HU-PUR-007 |
| Firma electrónica por lote y correo a tesorería | HU-PUR-002 |
| Recurrentes, recibida, pagada y anular | HU-PUR-003 a 005 |
| Verificar una orden firmada | HU-PUR-008 |
| Migrar las órdenes de la [versión local](../01-context/local-purchase-orders.md) (histórico y nuevas) y apagarla | — |

**Necesita antes:** [Q-002](./open-questions.md#q-002), [Q-041](./open-questions.md#q-041), [Q-046](./open-questions.md#q-046), [Q-047](./open-questions.md#q-047), [Q-048](./open-questions.md#q-048), [Q-049](./open-questions.md#q-049), [Q-053](./open-questions.md#q-053), [Q-065](./open-questions.md#q-065).

### v0.4 — Mercadeo y app de campo

| Qué | Historias |
|-----|-----------|
| App de campo: catálogo sin internet y descargas | HU-CAT-004, HU-CAT-005 |
| Rutas, calendario, ausencias y planillas | HU-MER-001 a 005 |
| Mi ruta del día y recordatorios | HU-MER-006, HU-MER-007 |

**Necesita antes:** [Q-008](./open-questions.md#q-008), [Q-019](./open-questions.md#q-019), [Q-025](./open-questions.md#q-025), [Q-026](./open-questions.md#q-026).

### v0.5 — Atención al cliente

| Qué | Historias |
|-----|-----------|
| PQRSF, postulaciones y contacto | HU-SER-001 a 003 |
| Panel de recursos humanos | HU-SER-004, HU-SER-005 |

**Necesita antes:** [Q-043](./open-questions.md#q-043), [Q-044](./open-questions.md#q-044).

### v0.6 — Ciclo del pedido

| Qué | Historias |
|-----|-----------|
| Seguir el pedido, pedir y decidir la cancelación, rechazo en la entrega | HU-QUO-009 a 012 |

**Necesita antes:** [Q-016](./open-questions.md#q-016), [Q-032](./open-questions.md#q-032).

### v1.0 — Todas las agencias

- Lo aprendido en el piloto, ajustado.
- Las agencias restantes, una por semana ([training-plan.md](../14-training/training-plan.md#piloto)).
- Revisión completa de seguridad con ASVS antes de abrir a todos ([security-testing.md](../11-quality/security-testing.md#asvs)).

---

## Cobertura de historias

Las 56 historias están en alguna versión:

| Versión | Historias | Cuántas |
|---------|-----------|:-------:|
| v0.1 | SEC-001 a 005, CAT-001 a 003, STO-001, LOC-001, CUS-001, CUS-002, ERP-001, NOT-001 (base) | 14 |
| v0.2 | QUO-001 a 008, QUO-013 a 015, CUS-003 a 007 | 16 |
| v0.3 | PUR-001 a 008 | 8 |
| v0.4 | CAT-004, CAT-005, MER-001 a 007 | 9 |
| v0.5 | SER-001 a 005 | 5 |
| v0.6 | QUO-009 a 012 | 4 |
| **Total** | | **56** |

HU-NOT-001 se cuenta una vez, en v0.1, aunque se completa en v0.2.

---

## Lo que no está en el roadmap

| Qué | Por qué |
|-----|---------|
| Estadísticas, viáticos e informes de mercadeo del prototipo | Sin confirmar si entran ([Q-025](./open-questions.md#q-025)) |
| Cobro en línea real | Depende de [Q-013](./open-questions.md#q-013) |
| "Repetir pedido" y catálogo por WhatsApp | Propuestos para después de v1.0 ([prototype-to-platform.md](../12-ux-ui/prototype-to-platform.md#pendientes-que-vienen-de-la-crítica)) |
| Funciones de facturación (`billing`) | Sin definir ([Q-003](./open-questions.md#q-003)) |
