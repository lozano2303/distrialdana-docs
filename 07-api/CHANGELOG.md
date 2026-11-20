# Changelog — 07-api

Cambios de la carpeta `07-api`.
Formato basado en [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/); las entradas más recientes van arriba.

## [Sin publicar]

### Agregado

- 2026-11-20 — `realtime.md` (borrador): el tiempo real solo avisa y se escribe por REST; conexión STOMP con el token en el `CONNECT`, latidos y reconexión; destinos del chat, pendientes por agencia, stock por presentación, avisos y carrito, con permisos por recurso; formato común de los mensajes; `LISTEN` / `NOTIFY` de PostgreSQL para llevar los eventos al proceso de tiempo real (ADR-016).
- 2026-11-20 — `authentication.md` (borrador): dónde guarda los tokens la web (acceso en memoria, renovación en cookie `HttpOnly`) y la app de campo (almacenamiento seguro del dispositivo); registro y activación sin revelar qué correos existen; inicio de sesión con contraseña o Google; renovación con rotación; sesiones; recuperar y cambiar contraseña y correo; reautenticación de 2 minutos para firmar; token en el `CONNECT` de STOMP. `guidelines.md`: código `423` para cuenta bloqueada.
- 2026-11-20 — `guidelines.md` (borrador): rutas en inglés bajo `/api/v1` con prefijo por módulo, acciones del negocio como `POST` a un subrecurso, JSON en `camelCase` con dinero como texto, errores con Problem Details (RFC 9457) en español, paginación por cursor o por página, concurrencia con `ETag` e `If-Match`, acciones que no se repiten por su estado, límites con `429`, seguridad y versiones.
- 2026-11-20 — `README.md` de la sección: una sola API con prefijo por módulo, documentos previstos y orden propuesto de los contratos.
- 2026-11-20 — Este `CHANGELOG.md`.
