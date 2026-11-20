# Changelog — 06-data

Cambios de la carpeta `06-data`.
Formato basado en [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/); las entradas más recientes van arriba.

## [Sin publicar]

### Agregado

- 2026-11-20 — `models/01-security.dbml` (borrador): 19 tablas y 6 enums en el schema `security`. Sale del borrador de la propuesta, ajustado a las convenciones (nombres de índices y restricciones, `CHECK`, `created_at` en todas las tablas) y a `security-rules.md`. Enums nuevos para el motivo de un intento fallido y de una sesión revocada; `module` en la auditoría. Los roles de coordinador, aprobador y recursos humanos quedan por confirmar como datos, sin cambiar el esquema.
- 2026-11-20 — `modeling-conventions.md` (borrador): un schema por módulo sin llaves foráneas entre módulos, nombres, identificadores, tipos, estados (tabla de catálogo o enum), columnas comunes, borrado, índices y formato de los DBML. Quedan como propuesta (por confirmar) los usuarios de base de datos (uno de aplicación y otro de migraciones) y el formato de los números visibles (`COT-2026-000123`).
- 2026-11-20 — `README.md` de la sección: principio de datos por módulo, documentos previstos y orden propuesto de los modelos.
- 2026-11-20 — Este `CHANGELOG.md`.
