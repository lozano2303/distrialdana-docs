# Matriz de trazabilidad — Plataforma Distrialdana

> Relaciona cada historia de usuario con lo que la justifica (alcance y reglas del dominio) y con lo que la comprueba (requisitos no funcionales y pruebas).
> Sirve para ver si falta algo: un ítem del alcance sin historia, o una historia sin prueba.
>
> **Estado:** borrador. La columna de pruebas se llena en `11-quality`.

---

## Cómo leerla

| Columna | Qué contiene |
|---------|--------------|
| Historia | Identificador en [user-stories.md](./user-stories.md) |
| Alcance | Número del ítem en [scope.md](../01-context/scope.md); "—" si no tiene ítem propio |
| Módulo | Módulo dueño de la historia |
| Reglas | Sección de [entities-and-rules.md](../02-domain/entities-and-rules.md) que la respalda |
| Eventos | Eventos de [domain-events.md](../02-domain/domain-events.md) que publica |
| RNF | Requisitos de [non-functional.md](./non-functional.md) que le aplican |
| Pruebas | Casos de prueba (pendiente) |

---

## Catálogo

| Historia | Alcance | Módulo | Reglas | Eventos | RNF | Pruebas |
|----------|---------|--------|--------|---------|-----|---------|
| HU-CAT-001 | 1, 2, 18 | `catalog` | Catálogo | — | REN-01, USA-01 | — |
| HU-CAT-002 | 3, 4 | `catalog` | Catálogo | — | REN-01 | — |
| HU-CAT-003 | 5 | `catalog` | Catálogo | — | REN-03 | — |
| HU-CAT-004 | 17 | `catalog` | Catálogo | — | SEG-07 | — |
| HU-CAT-005 | 17a | `catalog`, `storage` | Catálogo, Archivos | — | OFF-01, OFF-02, OFF-03, OFF-04 | — |

## Cotizaciones

| Historia | Alcance | Módulo | Reglas | Eventos | RNF | Pruebas |
|----------|---------|--------|--------|---------|-----|---------|
| HU-QUO-001 | 8 | `quotes` | Cotizaciones | `StockReserved`, `StockReservationExpired` | CON-01, CON-02, CON-05, TRE-03 | — |
| HU-QUO-002 | 9 | `quotes` | Cotizaciones | `QuoteRequested` | CON-03, CON-04, CON-05 | — |
| HU-QUO-003 | 10 | `quotes` | Cotizaciones | `QuoteTaken`, `QuotePriced` | SEG-07, CON-01 | — |
| HU-QUO-004 | 11 | `quotes` | Cotizaciones | `OrderPlaced` | CON-04 | — |
| HU-QUO-005 | 12 | `quotes` | Cotizaciones | `QuoteReturnedToCart` | CON-01 | — |
| HU-QUO-006 | 12 | `quotes` | Cotizaciones | `QuoteCancelled` | CON-01 | — |
| HU-QUO-007 | 13 | `quotes` | Cotizaciones | — | SEG-07 | — |
| HU-QUO-008 | 14, 15 | `quotes`, `notifications` | Cotizaciones | `QuoteMessageSent` | TRE-01, TRE-02 | — |
| HU-QUO-009 | — | `quotes`, `notifications` | Ciclo de vida del pedido | — | — | — |
| HU-QUO-010 | — | `quotes` | Reglas del pedido | `OrderCancellationRequested` | — | — |
| HU-QUO-011 | — | `quotes` | Reglas del pedido | `OrderCancelled` | CON-01 | — |
| HU-QUO-012 | — | `quotes` | Reglas del pedido | `OrderRejectedAtDelivery` | CON-01 | — |
| HU-QUO-013 | — | `quotes`, `notifications` | Cotizaciones | `QuoteReviewOverdue`, `QuoteReviewExpired` | CON-02 | — |
| HU-QUO-014 | — | `quotes`, `customers` | Cotizaciones | `QuoteCancelled` | CON-01 | — |
| HU-QUO-015 | — | `quotes`, `notifications` | Cotizaciones | `QuoteOfferOverdue`, `QuoteOfferExpired` | CON-02 | — |

> HU-QUO-009 a 012 siguen la propuesta del ciclo del pedido, que en el alcance está en "Por definir".

## Notificaciones

| Historia | Alcance | Módulo | Reglas | Eventos | RNF | Pruebas |
|----------|---------|--------|--------|---------|-----|---------|
| HU-NOT-001 | 39 | `notifications` | Notificaciones | — | USA-03, CON-03 | — |

## Clientes

| Historia | Alcance | Módulo | Reglas | Eventos | RNF | Pruebas |
|----------|---------|--------|--------|---------|-----|---------|
| HU-CUS-001 | — | `customers` | Clientes | — | MAN-02 | — |
| HU-CUS-002 | 35 | `customers`, `security` | Clientes | `UserRegistered` | SEG-07, CON-05 | — |
| HU-CUS-003 | — | `customers` | Clientes | `CustomerReservationsSuspended`, `CustomerReservationsRestored` | CON-05, AUD-01 | — |

## Mercadeo

| Historia | Alcance | Módulo | Reglas | Eventos | RNF | Pruebas |
|----------|---------|--------|--------|---------|-----|---------|
| HU-MER-001 | 20 | `merchandising` | Mercadeo | — | — | — |
| HU-MER-002 | 21 | `merchandising` | Mercadeo | — | — | — |
| HU-MER-003 | 20 | `merchandising` | Mercadeo | `AbsenceRegistered` | — | — |
| HU-MER-004 | 22 | `merchandising` | Mercadeo | `WeeklySheetApproved` | CON-04 | — |
| HU-MER-005 | 23 | `merchandising` | Mercadeo | `WeeklySheetReceived` | AUD-01 | — |
| HU-MER-006 | 20 | `merchandising` | Mercadeo | — | USA-01, SEG-07 | — |
| HU-MER-007 | 24 | `merchandising`, `notifications` | Mercadeo | — | — | — |

## Compras

| Historia | Alcance | Módulo | Reglas | Eventos | RNF | Pruebas |
|----------|---------|--------|--------|---------|-----|---------|
| HU-PUR-001 | 25 | `purchasing` | Compras | `PurchaseOrderCreated` | AUD-01 | — |
| HU-PUR-002 | 26 | `purchasing`, `notifications`, `storage` | Compras | `PurchaseOrderApproved` | SEG-07, SEG-12, AUD-01 | — |
| HU-PUR-003 | 27 | `purchasing` | Compras | `RecurringMonthApproved` | AUD-01 | — |
| HU-PUR-004 | 28 | `purchasing` | Compras | `PurchaseOrderReceived`, `PurchaseOrderPaid` | AUD-01 | — |
| HU-PUR-005 | 28 | `purchasing` | Compras | `PurchaseOrderCancelled` | SEG-07, AUD-01 | — |
| HU-PUR-006 | 28, 29 | `purchasing` | Compras | — | — | — |
| HU-PUR-007 | 30 | `purchasing` | Compras | — | — | — |
| HU-PUR-008 | 26 | `purchasing`, `security` | Compras | — | SEG-07, SEG-12 | — |

## Atención al cliente

| Historia | Alcance | Módulo | Reglas | Eventos | RNF | Pruebas |
|----------|---------|--------|--------|---------|-----|---------|
| HU-SER-001 | 32 | `customer_service`, `storage` | Atención al cliente | `PqrsfSubmitted` | PRI-01, PRI-02, PRI-04, SEG-09 | — |
| HU-SER-002 | 33 | `customer_service`, `storage` | Atención al cliente | `JobApplicationSubmitted` | PRI-01, PRI-04, SEG-09 | — |
| HU-SER-003 | 31 | `customer_service` | Atención al cliente | — | PRI-03, SEG-10 | — |
| HU-SER-004 | 32 | `customer_service`, `storage` | Atención al cliente | — | PRI-04, PRI-05 | — |
| HU-SER-005 | 33 | `customer_service`, `storage` | Atención al cliente | — | PRI-04, PRI-05 | — |

## Seguridad

| Historia | Alcance | Módulo | Reglas | Eventos | RNF | Pruebas |
|----------|---------|--------|--------|---------|-----|---------|
| HU-SEC-001 | 35, 37 | `security` | Seguridad | `UserRegistered`, `PolicyAccepted` | SEG-01, SEG-10, PRI-01, PRI-02 | — |
| HU-SEC-002 | 35 | `security` | Seguridad | `AccountLocked` | SEG-03, SEG-04, SEG-05, SEG-06 | — |
| HU-SEC-003 | 35 | `security` | Seguridad | — | SEG-01, SEG-02 | — |
| HU-SEC-004 | 35 | `security` | Seguridad | — | SEG-04 | — |
| HU-SEC-005 | 36, 38 | `security` | Seguridad | — | SEG-07, AUD-01 | — |

## Integración con el ERP

| Historia | Alcance | Módulo | Reglas | Eventos | RNF | Pruebas |
|----------|---------|--------|--------|---------|-----|---------|
| HU-ERP-001 | 7, 19 | `erp_integration` | Integración con el ERP | `ErpImportCompleted`, `ErpImportFailed` | MAN-02, CON-04 | — |

## Archivos

| Historia | Alcance | Módulo | Reglas | Eventos | RNF | Pruebas |
|----------|---------|--------|--------|---------|-----|---------|
| HU-STO-001 | 40 | `storage`, `catalog` | Archivos | `FileVersionCreated` | AUD-02, OFF-02 | — |

## Ubicaciones

| Historia | Alcance | Módulo | Reglas | Eventos | RNF | Pruebas |
|----------|---------|--------|--------|---------|-----|---------|
| HU-LOC-001 | 34 | `locations` | Ubicaciones | `AgencyCoverageChanged` | SEG-07 | — |

---

## Huecos encontrados

### Ítems del alcance sin historia propia

| Alcance | Funcionalidad | Qué falta |
|---------|---------------|-----------|
| 6 | Nombre comercial legible para cada producto | Historia para asignar o corregir el nombre comercial (depende de dónde sale: por confirmar) |
| 16 | Web del cliente | Es un canal: lo cubren las historias de Catálogo y Cotizaciones. Es web, según el ADR-013 |

### Historias sin ítem en el alcance

| Historia | Motivo |
|----------|--------|
| HU-QUO-009 a 012 | Siguen la propuesta del ciclo del pedido, que aún no está aprobada |
| HU-CUS-001 | Consultar clientes no figura como ítem propio; se deriva de Mercadeo y Cotizaciones |
| HU-QUO-013 a HU-QUO-015, HU-CUS-003 | Plazos de las cotizaciones y control de abuso: salen de las reglas de reserva, no de un ítem del alcance |

### Requisitos no funcionales sin historia

Los requisitos de denegación de servicio (`SEG-11`), rendimiento (`REN-02`, `REN-04`), disponibilidad (`DIS`), compatibilidad (`USA-04`, `USA-05`), mantenibilidad (`MAN-01`, `MAN-03`) y retención (`AUD-03`, `AUD-04`) aplican a toda la plataforma, no a una historia en particular.
