# 06-data — Datos

> Cómo guarda la plataforma sus datos: las tablas de cada módulo, qué significa cada campo
> y cómo cambia el esquema con el tiempo.

---

## Principio

**Cada módulo es dueño de sus tablas.** Ningún módulo lee ni escribe las tablas de otro (`RNF-MAN-01`).
Si necesita un dato ajeno, lo pide por la interfaz pública del módulo o lo recibe por un evento
([ADR-002](../05-architecture/decisions/ADR-002-module-events-observer-outbox.md)).
Todos los módulos comparten una sola base PostgreSQL 18 ([ADR-004](../05-architecture/decisions/ADR-004-postgresql-18.md)).

---

## Documentos en esta sección

| Archivo | Propósito | Estado |
|---------|-----------|--------|
| [CHANGELOG.md](./CHANGELOG.md) | Registro de cambios de esta carpeta | ✅ |
| [modeling-conventions.md](./modeling-conventions.md) | Reglas de nombres, identificadores, fechas, estados, borrado y auditoría | Borrador |
| [models/](./models/) | Un modelo en DBML por módulo y el modelo completo, generado | 11 de 11 en borrador |
| [data-dictionary.md](./data-dictionary.md) | Qué significa cada campo con reglas de negocio o valores posibles | Borrador |
| [erp-reports.md](./erp-reports.md) | Qué columnas de cada reporte del ERP se leen, a dónde van y qué pasa si vienen mal | Borrador |
| [migration-strategy.md](./migration-strategy.md) | Cómo se aplican y se revierten los cambios del esquema | Borrador |

---

## Modelos por módulo

Se construyen uno por uno, empezando por los que usan todos los demás. El orden es una propuesta.

| Orden | Módulo | Archivo | Estado |
|:-----:|--------|---------|--------|
| 1 | Seguridad (`security`) | [models/01-security.dbml](./models/01-security.dbml) | Borrador |
| 2 | Archivos (`storage`) | [models/02-storage.dbml](./models/02-storage.dbml) | Borrador |
| 3 | Notificaciones (`notifications`) | [models/03-notifications.dbml](./models/03-notifications.dbml) | Borrador |
| 4 | Ubicaciones (`locations`) | [models/04-locations.dbml](./models/04-locations.dbml) | Borrador |
| 5 | Catálogo (`catalog`) | [models/05-catalog.dbml](./models/05-catalog.dbml) | Borrador |
| 6 | Clientes (`customers`) | [models/06-customers.dbml](./models/06-customers.dbml) | Borrador |
| 7 | Cotizaciones (`quotes`) | [models/07-quotes.dbml](./models/07-quotes.dbml) | Borrador |
| 8 | Mercadeo (`merchandising`) | [models/08-merchandising.dbml](./models/08-merchandising.dbml) | Borrador |
| 9 | Compras (`purchasing`) | [models/09-purchasing.dbml](./models/09-purchasing.dbml) | Borrador |
| 10 | Atención al cliente (`customer_service`) | [models/10-customer-service.dbml](./models/10-customer-service.dbml) | Borrador |
| 11 | Integración con el ERP (`erp_integration`) | [models/11-erp-integration.dbml](./models/11-erp-integration.dbml) | Borrador |

**Modelo completo:** [models/00-full-system.dbml](./models/00-full-system.dbml) junta los 11 en un solo diagrama, con las tablas agrupadas por módulo y las referencias entre módulos como líneas grises. No son llaves foráneas en la base: cada módulo solo guarda el identificador. Sirve para la vista general; el detalle de cada tabla sigue en el modelo de su módulo.

- **Se genera, no se edita:** se cambia el modelo del módulo y se corre `node .github/scripts/build-dbml.mjs` ([build-dbml.mjs](../.github/scripts/build-dbml.mjs)). El workflow `docs` falla si el completo no coincide con los 11.
- **Las referencias salen de las notas:** el script lee la nota de cada columna que viene de otro módulo (`app_user_id de security`, `Archivo en storage, sin llave foránea`) y los campos `*_by`. Si la nota apunta a una tabla que no existe, el workflow falla.

- Los modelos usan datos ficticios en los ejemplos. Nunca datos reales de la empresa.
- Cada modelo sale de las entidades y reglas de [entities-and-rules.md](../02-domain/entities-and-rules.md).

---

## Si cambias algo aquí, revisa también

| Si cambia... | Revisar... |
|--------------|------------|
| Una tabla o un campo | Las entidades del dominio (`02-domain`) y los contratos de la API (`07-api`) |
| Una convención | Los ADR de base de datos e identificadores (`05-architecture`) |
| Un estado o un valor posible | El [glosario](../01-context/glossary.md) y las historias de usuario (`04-requirements`) |
