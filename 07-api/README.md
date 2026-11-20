# 07-api — Contratos de la API

> Cómo se comunican la web y la app de campo con la plataforma: las reglas de la API, la autenticación,
> el tiempo real y el contrato de cada módulo.

---

## Principio

La API es **una sola**, porque la plataforma es un monolito modular ([ADR-001](../05-architecture/decisions/ADR-001-modular-monolith.md)). Cada módulo publica sus rutas bajo su propio prefijo y solo expone sus datos ([modelos de datos](../06-data/README.md)). Nunca expone llaves internas (`bigint`): solo los UUID v7 y los códigos visibles ([ADR-005](../05-architecture/decisions/ADR-005-identifiers-uuidv7.md)).

---

## Documentos en esta sección

| Archivo | Propósito | Estado |
|---------|-----------|--------|
| [CHANGELOG.md](./CHANGELOG.md) | Registro de cambios de esta carpeta | ✅ |
| [guidelines.md](./guidelines.md) | Reglas comunes: rutas, versiones, formato, errores, paginación, límites | Borrador |
| [authentication.md](./authentication.md) | Inicio de sesión, tokens, renovación, Google y reautenticación para firmar | Borrador |
| [realtime.md](./realtime.md) | Tiempo real: conexión STOMP, destinos y mensajes | Borrador |
| [validation.md](./validation.md) | Registro de validación: herramienta, reglas, fecha y resultado de cada contrato | ✅ |
| [contracts/](./contracts/) | Un contrato OpenAPI por módulo, más `_common.yaml` con lo que comparten | 11 de 11 en borrador |

---

## Contratos por módulo

Siguen el mismo orden que los [modelos de datos](../06-data/README.md#modelos-por-módulo). El orden es una propuesta.

| Orden | Módulo | Archivo | Estado |
|:-----:|--------|---------|--------|
| 1 | Seguridad (`security`) | [contracts/01-security.yaml](./contracts/01-security.yaml) | Borrador |
| 2 | Archivos (`storage`) | [contracts/02-storage.yaml](./contracts/02-storage.yaml) | Borrador |
| 3 | Notificaciones (`notifications`) | [contracts/03-notifications.yaml](./contracts/03-notifications.yaml) | Borrador |
| 4 | Ubicaciones (`locations`) | [contracts/04-locations.yaml](./contracts/04-locations.yaml) | Borrador |
| 5 | Catálogo (`catalog`) | [contracts/05-catalog.yaml](./contracts/05-catalog.yaml) | Borrador |
| 6 | Clientes (`customers`) | [contracts/06-customers.yaml](./contracts/06-customers.yaml) | Borrador |
| 7 | Cotizaciones (`quotes`) | [contracts/07-quotes.yaml](./contracts/07-quotes.yaml) | Borrador |
| 8 | Mercadeo (`merchandising`) | [contracts/08-merchandising.yaml](./contracts/08-merchandising.yaml) | Borrador |
| 9 | Compras (`purchasing`) | [contracts/09-purchasing.yaml](./contracts/09-purchasing.yaml) | Borrador |
| 10 | Atención al cliente (`customer_service`) | [contracts/10-customer-service.yaml](./contracts/10-customer-service.yaml) | Borrador |
| 11 | Integración con el ERP (`erp_integration`) | [contracts/11-erp-integration.yaml](./contracts/11-erp-integration.yaml) | Borrador |

- Los contratos usan **OpenAPI 3.1** y se pueden abrir en cualquier visor de OpenAPI.
- Lo común (errores, paginación, concurrencia, límites, seguridad y tipos) está en [contracts/_common.yaml](./contracts/_common.yaml) y se usa con `$ref: _common.yaml#/components/...`.
- Extensiones propias: `x-roles` (quién puede usar la ruta) y `x-user-stories` (historias que cubre).
- Se validan con Redocly CLI y la configuración de [redocly.yaml](./redocly.yaml). Desde `07-api`: `npx @redocly/cli lint contracts/01-security.yaml`.
- Los ejemplos usan datos ficticios. Nunca datos reales de la empresa.
- Cada ruta dice qué historia de usuario cubre y qué rol la puede usar.

---

## Si cambias algo aquí, revisa también

| Si cambia... | Revisar... |
|--------------|------------|
| Una ruta o un campo | El modelo de datos (`06-data`) y las historias de usuario (`04-requirements`) |
| La autenticación | [security-rules.md](../00-governance/security-rules.md) y el [ADR-006](../05-architecture/decisions/ADR-006-authentication.md) |
| Un mensaje en tiempo real | El [ADR-010](../05-architecture/decisions/ADR-010-realtime-websocket-stomp.md) |
| Un permiso o un rol | El modelo de Security (`06-data/models/01-security.dbml`) |
