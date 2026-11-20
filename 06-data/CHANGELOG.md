# Changelog — 06-data

Cambios de la carpeta `06-data`.
Formato basado en [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/); las entradas más recientes van arriba.

## [Sin publicar]

### Cambiado

- 2026-11-20 — `models/04-catalog.dbml` pasa a `models/05-catalog.dbml`, porque Ubicaciones entra como modelo 4. `README.md`: once modelos.

### Agregado

- 2026-11-20 — `models/04-locations.dbml` (borrador): 4 tablas en el schema `locations`. Departamentos y municipios con código DANE, agencias con una sola sede principal y su cobertura (cada municipio con una sola agencia, por confirmar). No guarda direcciones ni coordenadas de personas o negocios.
- 2026-11-20 — `models/06-customers.dbml` (borrador): 5 tablas y 2 enums en el schema `customers`. Canales; cliente que llega del ERP, con dirección y ubicación; vinculación de cuentas con validación; incidencias (rechazos en la entrega y posibles órdenes falsas) de donde salen los contadores; suspensiones de reservas con historial. Todo el módulo se trata como dato personal (Ley 1581); autorización y supresión por confirmar con quien responde por el tratamiento.
- 2026-11-20 — `models/04-catalog.dbml` (borrador): 11 tablas en el schema `catalog`. Línea, categoría y segmento; aliado y marca; producto con URL pública y búsqueda sin tildes; presentación con referencia y unidades por caja; imágenes que apuntan a storage; stock en fila aparte para el bloqueo pesimista y reservas vigentes con vencimiento (ADR-012). El catálogo sin internet pide lo cambiado por `updated_at`. Reservas con estado: en el carrito (5 minutos que se reinician con cada cambio) y en revisión (sin vencimiento propio, ligadas a la cotización). Tres caminos para un solo stock con el ERP (por confirmar con la gerencia).
- 2026-11-20 — `models/03-notifications.dbml` (borrador): 4 tablas y 2 enums en el schema `notifications`. Tipos de aviso con su canal de correo y si son sensibles; una plantilla por tipo y canal; avisos sin repetir por evento, con leído y sin leer; cola de correos con estados, reintentos y error. Los correos con código se envían en el momento y no guardan su contenido. El proveedor de correo se elige con una Strategy. Retención aceptada; el usuario puede borrar sus avisos (`dismissed_at`, luego los elimina la purga). Sugerencia de qué avisos van por correo (por confirmar). Proveedor probable: Google por SMTP.
- 2026-11-20 — `models/02-storage.dbml` (borrador): 5 tablas y 1 enum en el schema `storage`. Categorías con tipos permitidos, visibilidad y plazos de borrado configurables (45 días para imágenes reemplazadas, 90 para hojas de vida y soportes, firmas sin borrado); archivo con versión vigente; versiones con llave en MinIO, tipo real, tamaño y huella SHA-256; registro de cambios con IP que también sirve para el catálogo sin internet. Archivos huérfanos (`attached_at`) borrados a las 24 horas; bucket público para el catálogo y privado para documentos. El proveedor se elige con una Strategy en el backend. Tamaños máximos por confirmar.
- 2026-11-20 — `models/01-security.dbml` (borrador): 19 tablas y 6 enums en el schema `security`. Sale del borrador de la propuesta, ajustado a las convenciones (nombres de índices y restricciones, `CHECK`, `created_at` en todas las tablas) y a `security-rules.md`. Enums nuevos para el motivo de un intento fallido y de una sesión revocada; `module` en la auditoría. Los roles de coordinador, aprobador y recursos humanos quedan por confirmar como datos, sin cambiar el esquema.
- 2026-11-20 — `modeling-conventions.md` (borrador): un schema por módulo sin llaves foráneas entre módulos, nombres, identificadores, tipos, estados (tabla de catálogo o enum), columnas comunes, borrado, índices y formato de los DBML. Quedan como propuesta (por confirmar) los usuarios de base de datos (uno de aplicación y otro de migraciones) y el formato de los números visibles (`COT-2026-000123`).
- 2026-11-20 — `README.md` de la sección: principio de datos por módulo, documentos previstos y orden propuesto de los modelos.
- 2026-11-20 — Este `CHANGELOG.md`.
