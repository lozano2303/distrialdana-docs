# Diccionario de datos — Plataforma Distrialdana

> Qué significan los campos que se prestan a confusión: los que tienen valores posibles, reglas de negocio, fechas calculadas, códigos visibles o datos personales.
>
> **Estado:** borrador. El detalle de cada columna está en la nota de su tabla en [models/](./models/); aquí no se repite. Si un valor cambia, se actualizan los dos.

---

## Códigos visibles

Los números que ve el usuario. Son distintos de la llave de la tabla ([ADR-005](../05-architecture/decisions/ADR-005-identifiers-uuidv7.md)).

| Campo | Tabla | Formato | Ejemplo ficticio | Regla |
|-------|-------|---------|------------------|-------|
| `quote_number` | `quotes.quote` | `COT-[año]-[6 dígitos]` | `COT-2026-000123` | Secuencia por año; se permiten huecos |
| `order_number` | `quotes.customer_order` | `PED-[año]-[6 dígitos]` | `PED-2026-000045` | Secuencia por año; se permiten huecos |
| `order_code` | `purchasing.purchase_order` | `[1 o 2 iniciales]-[año en 2 dígitos]-[4 dígitos]` | `AB-26-0012` | Consecutivo único por año para todas las órdenes, sin importar las iniciales |
| `verification_code` | `purchasing.purchase_order` | Código corto | `7F3A-91C2-4D8E` | Sale de la huella de la orden firmada; solo vale para esa orden (ADR-015) |
| `filing_number` | `customer_service.pqrsf` | `PQR-[año]-[6 dígitos]` | `PQR-2026-000001` | Formato por confirmar |
| `erp_code` | `customers.customer` | El del ERP | — | Código del cliente que la empresa ya usa |
| `reference` | `catalog.presentation` | La del ERP | — | Referencia de la presentación que la empresa ya usa |

---

## Valores posibles

### Seguridad (`security`)

| Campo | Valores | Significado |
|-------|---------|-------------|
| `app_user.user_type` | `internal`, `customer` | Personal de la empresa o cliente (tendero) |
| `user_status.code` | `pending_activation`, `active`, `suspended`, `locked`, `inactive` | Estado de la cuenta; cada cambio queda en `user_status_history` |
| `role.code` | `admin`, `sales_advisor`, `billing`, `merchandiser`, `treasury`, `human_resources`, `customer` | Roles iniciales. Coordinador de mercadeo, aprobador y quien elabora órdenes: rol o permiso (por confirmar) |
| `verification_code.purpose` | `account_activation`, `password_reset`, `email_change` | Para qué se envió el código |
| `login_attempt.failure_reason` | `bad_password`, `unknown_email`, `account_locked`, `account_inactive`, `email_not_verified`, `ip_limit_reached` | Por qué falló un inicio de sesión. Null si entró |
| `auth_session.revoke_reason` | `logout`, `password_change`, `refresh_token_reuse`, `admin_action`, `account_deactivated`, `reauth_failed` | Por qué se cerró la sesión. `refresh_token_reuse` es señal de robo |
| `legal_document.document_type` | `privacy_policy`, `data_processing_consent`, `terms_of_service` | Documentos de la Ley 1581 y términos |

### Archivos (`storage`)

| Campo | Valores | Significado |
|-------|---------|-------------|
| `file_category.code` | `catalog_image`, `purchase_order_document`, `resume`, `pqrsf_attachment`, `erp_report` | Tipo de archivo; define formatos, visibilidad y plazos de borrado |
| `file_change_log.action` | `created`, `replaced`, `removed`, `content_purged` | Qué pasó con el archivo. `content_purged`: se borró el contenido, no el registro |

### Notificaciones (`notifications`)

| Campo | Valores | Significado |
|-------|---------|-------------|
| `notification_template.channel` | `in_app`, `email` | Dentro de la plataforma o por correo |
| `email_delivery.status` | `pending`, `sending`, `sent`, `failed`, `cancelled` | `sent` quiere decir que el proveedor lo aceptó, no que llegó |

### Catálogo (`catalog`)

| Campo | Valores | Significado |
|-------|---------|-------------|
| `stock_reservation.status` | `in_cart`, `in_review` | En el carrito vence a los 5 minutos sin cambios; en revisión sigue apartada hasta que la cotización termine |
| `product_line.code` | `confectionery`, `food`, `cleaning` | Confitería, comida y aseo |

### Clientes (`customers`)

| Campo | Valores | Significado |
|-------|---------|-------------|
| `business_registration.status` | `pending`, `new_customer`, `approved`, `rejected`, `revoked` | Solo `approved` permite reservar y cotizar; una sola `approved` por NIT. `new_customer` espera a que cartera lo cree en el ERP |
| `business_registration_branch.disabled_at` | Null o la fecha | Null = habilitada. Deshabilitada no puede pedir; es aparte del estado del cliente en el ERP |
| `business_change_request.change_type` | `main_info`, `branch_update`, `new_branch` | Qué pide cambiar el cliente de su negocio aprobado |
| `business_change_request.status` | `pending`, `new_customer`, `approved`, `rejected`, `cancelled` | `new_customer` solo en una sucursal nueva: espera a que cartera la cree en el ERP |
| `erp_change.change_type` | `new_customer`, `data_update` | Qué se carga en el ERP: un cliente nuevo o los datos que cambiaron |
| `customer_incident.incident_type` | `delivery_rejection`, `false_order` | Rechazo en la entrega o cancelación por posible orden falsa. De aquí salen los contadores |

### Cotizaciones (`quotes`)

| Campo | Valores | Significado |
|-------|---------|-------------|
| `quote_status.code` | `in_review`, `priced`, `ordered`, `cancelled`, `returned_to_cart` | Ciclo de la cotización. Los tres últimos son finales |
| `quote.cancel_reason` | `customer_request`, `customer_inactive`, `possible_false_order`, `review_expired`, `customer_no_response` | Quién y por qué se canceló. `possible_false_order` suma al contador de abuso |
| `quote.customer_cancel_motive` | `wrong_order`, `not_needed`, `slow_response`, `other` | Por qué la canceló el cliente, si quiso decirlo |
| `order_status.code` | `confirmed`, `preparing`, `dispatched`, `delivered`, `cancelled`, `rejected_at_delivery` | Ciclo del pedido (propuesta, por confirmar con la gerencia) |
| `payment_method.code` | `cash_on_delivery`, `bank_transfer` | Contra entrega y transferencia; la transferencia se paga en línea por PSE ([Q-013](../15-project-control/open-questions.md#q-013)) |
| `quote_message.sender_type` | `customer`, `advisor`, `system` | `system`: mensaje automático de la plataforma |
| `quote_message.quick_action` | `ask` | Pregunta lista del cliente. Confirmar, ajustar y cancelar abren sus diálogos y no envían mensajes; `cancel_order` llega con HU-QUO-010 |
| `customer_order.delivery_type` | `registered_address`, `other_address` | Con `other_address`, la dirección y el municipio son obligatorios y el asesor la confirma |
| `order_cancellation_request.status` | `pending`, `approved`, `rejected` | Una sola abierta por pedido |
| `order_payment.status` | `pending`, `approved`, `declined`, `failed`, `cancelled`, `refunded` | Solo con transferencia. `declined`: lo rechazó el banco; `failed`: error de la pasarela; `cancelled`: el cliente lo abandonó |
| `payment_webhook_event.outcome` | `applied`, `stale`, `unknown_payment`, `amount_mismatch` | Qué se hizo con el aviso de la pasarela. Los repetidos no llegan a guardarse |

### Mercadeo (`merchandising`)

| Campo | Valores | Significado |
|-------|---------|-------------|
| `merchandising_setting.holiday_policy` | `move`, `keep`, `cancel` | Qué hacer con las visitas de un festivo |
| `planned_week.sheet_status` | `draft`, `approved`, `received` | La planilla: aprobada = congelada e impresa; recibida = volvió firmada |
| `planned_visit.source` | `base_route`, `adjustment`, `coverage` | De dónde salió la visita |
| `planned_visit.result` | `signed`, `no_purchase`, `not_signed` | Firmada, no compra o sin firma |
| `cycle_week` | `1`, `2` | Semana del ciclo de dos semanas; lo quincenal va en la 2 |
| `day_of_week` | `1` a `6` | Lunes a sábado (en `quotes.business_hours`, `1` a `7`) |

### Compras (`purchasing`)

| Campo | Valores | Significado |
|-------|---------|-------------|
| `purchase_order_status.code` | `pending_signature`, `approved`, `received`, `paid`, `archived`, `cancelled` | Ciclo de la orden. `cancelled` no cuenta en los totales |
| `purchase_order.periodicity` | `one_time`, `monthly`, `bimonthly`, `quarterly`, `semiannual`, `custom` | `custom`: los meses están en `purchase_order_month` |
| `purchase_order_history.action` | `created`, `edited`, `signed`, `month_approved`, `received`, `paid`, `archived`, `cancelled`, `note_added` | Qué se hizo sobre la orden |

### Atención al cliente (`customer_service`)

| Campo | Valores | Significado |
|-------|---------|-------------|
| `pqrsf.pqrsf_type` | `petition`, `complaint`, `claim`, `suggestion`, `compliment` | Petición, queja, reclamo, sugerencia o felicitación |
| `pqrsf.requester_relationship` | `customer`, `supplier`, `employee`, `other` | Relación con la empresa (por confirmar las opciones) |
| `pqrsf_status.code` | `received`, `in_progress`, `answered`, `closed` | Por confirmar, con los plazos de respuesta |
| `submission_limit.submission_kind` | `pqrsf`, `job_application`, `contact_message` | El contacto se cuenta por IP; los demás, por usuario |

### Integración con el ERP (`erp_integration`)

| Campo | Valores | Significado |
|-------|---------|-------------|
| `erp_import.report_type` | `customers_master`, `sales`, `current_routes`, `products_master`, `stock` | Hoy solo se importa `customers_master` ([erp-reports.md](./erp-reports.md)); `products_master` por confirmar |
| `erp_import.source` | `file_upload`, `api`, `webhook` | `api` y `webhook`, solo si el ERP los tiene (por confirmar) |
| `erp_import.status` | `received`, `processing`, `completed`, `completed_with_issues`, `failed`, `rejected` | `failed` y `rejected` no cambian ningún dato |
| `erp_import_issue.severity` | `error`, `warning` | `error`: la fila no se cargó; `warning`: se cargó, pero algo no cuadra |

---

## Fechas con regla

| Campo | Tabla | Qué es | Cómo se calcula |
|-------|-------|--------|-----------------|
| `expires_at` | `catalog.stock_reservation` | Vencimiento de una reserva en el carrito | 5 minutos después del último cambio del carrito; cada cambio lo reinicia para todo el carrito. Null en revisión |
| `next_reminder_at` | `quotes.quote` | Próximo recordatorio al asesor | 15 minutos y luego 1 hora después de enviarla, en horario laboral. A la agencia, o a quien la tomó |
| `review_expires_at` | `quotes.quote` | Vencimiento sin precios | 2 horas en horario laboral después de enviarla, aunque la hayan tomado |
| `taken_at` | `quotes.quote` | Cuándo un asesor la tomó | No detiene los plazos; los recordatorios pasan a ser solo para él |
| `offer_reminder_at`, `offer_expires_at` | `quotes.quote` | Recordatorio y vencimiento de una cotizada | 1 hora y 2 horas en horario laboral después de ponerle precios |
| `last_customer_message_at` | `quotes.quote` | Último mensaje del cliente en el chat | Habilita la cancelación por inactividad a los 15 minutos |
| `attached_at` | `storage.stored_file` | Cuándo el módulo dueño confirmó el archivo | Null pasadas 24 horas = archivo huérfano, se borra |
| `purge_content_after` | `storage.file_version` | Desde cuándo se puede borrar el contenido | Según los plazos de la categoría: 45 días tras reemplazarse, 90 tras subirse |
| `dismissed_at` | `notifications.notification` | El usuario borró el aviso | Deja de verlo al instante; la purga lo elimina después |
| `cutoff_date` | `erp_integration.erp_import` | Fecha de corte de los datos del ERP | Si pasa de 7 días (configurable), se avisa a mercadeo |
| `week_start` | `merchandising.planned_week` | Lunes de la semana | Siempre lunes |
| `cycle_reference_monday` | `merchandising.merchandising_setting` | Lunes desde el que se cuentan las semanas 1 y 2 | Siempre lunes |

**Horario laboral:** de lunes a viernes, de 7:30 a. m. a 11:30 a. m. y de 1:30 p. m. a 5:00 p. m., y el sábado de 7:30 a. m. a 11:30 a. m., hora de Colombia (por confirmar, [Q-010](../15-project-control/open-questions.md#q-010)), en `quotes.business_hours`. No cuentan los festivos de Colombia (calculados en el backend) ni los días de `quotes.non_working_day`.

---

## Valores calculados o copiados

| Campo | Tabla | Regla |
|-------|-------|-------|
| `line_total` | `quotes.quote_item`, `purchasing.purchase_order_item` | Cantidad × precio unitario |
| `subtotal_amount`, `tax_amount`, `total_amount` | `quotes.quote`, `quotes.customer_order` | Total = subtotal + IVA. El porcentaje de IVA, por confirmar |
| `quote.tax_rate` | `quotes.quote` | Porcentaje de IVA con que se cotizó; se propone 19 % para todo, configurable ([quote-pricing.md](../12-ux-ui/quote-pricing.md#reglas)) |
| `reference`, `description` | `quotes.quote_item` | Copia del producto al enviar la cotización: queda como se pidió aunque el catálogo cambie |
| `title`, `body` | `notifications.notification` | Texto ya armado con la plantilla: queda como se vio |
| `content_hash` | `storage.file_version`, `purchasing.purchase_order` | SHA-256 en hexadecimal. En la orden, del contenido al firmarla |
| Disponible | `catalog.presentation_stock` | No es columna: cajas en stock de la agencia − sus reservas vigentes |
| Contadores de rechazos y de abuso | `customers.customer` | No son columnas: se cuentan en `customer_incident` |

---

## Datos personales (Ley 1581)

Campos que pueden identificar a una persona. Solo los ven los roles que los necesitan y nunca salen en los registros del sistema (`RNF-PRI-03`).

| Módulo | Campos |
|--------|--------|
| `security` | `app_user.email`; en `user_profile`: nombres, documento y teléfono; las IP de sesiones, intentos y auditoría |
| `customers` | `customer.tax_id` (si es persona natural), `address`, `latitude`, `longitude` |
| `quotes` | `customer_order.delivery_address`; el texto del chat (`quote_message.body`) |
| `purchasing` | `supplier.contact_name`, `phone`, `email` |
| `customer_service` | PQRSF (`description`), hojas de vida y soportes en storage, y en `contact_message`: nombre, correo, teléfono, mensaje e IP |
| `notifications` | `email_delivery.recipient_email` y el cuerpo de los correos |
| `storage` | El contenido de hojas de vida y soportes: se borra a los 90 días |

Contraseñas, códigos y tokens nunca se guardan como texto: solo su hash.

---

## Valores configurables

Se cambian como datos, sin tocar el esquema.

| Qué | Dónde |
|-----|-------|
| Plazos de borrado y formatos por tipo de archivo | `storage.file_category`, `storage.file_category_media_type` |
| Qué avisos van también por correo | `notifications.notification_type.sends_email` |
| Horario laboral y días sin atención | `quotes.business_hours`, `quotes.non_working_day` |
| Lunes de referencia, regla de festivos y días para datos viejos del ERP | `merchandising.merchandising_setting` |
| Jornada de los mercaderistas | `merchandising.workday` |
| Límites de envío de PQRSF, postulaciones y contacto | `customer_service.submission_limit` |
| Estados de cotización, pedido, orden de compra y PQRSF | Sus tablas de catálogo |
