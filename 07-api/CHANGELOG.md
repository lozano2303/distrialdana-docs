# Changelog — 07-api

Cambios de la carpeta `07-api`.
Formato basado en [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/); las entradas más recientes van arriba.

## [Sin publicar]

### Agregado

- 2026-11-20 — `contracts/07-quotes.yaml` (borrador, valida con Redocly): carrito con reserva de 5 minutos, envío como solicitud, listar y ver cotizaciones (pendientes de la agencia y las tomadas), tomar, poner precios, cancelar con motivo, devolver al carrito, confirmar como pedido, chat con opciones rápidas, pedidos con su ciclo, rechazo en la entrega, solicitudes de cancelación, pago en línea con su aviso de la pasarela (por confirmar), formas de pago, horario laboral y días sin atención.
- 2026-11-20 — `contracts/06-customers.yaml` (borrador, valida con Redocly): buscar y ver clientes (sin rutas para editarlos: vienen del ERP), mi negocio, pedir la vinculación de mi cuenta y su revisión por asesores o administradores, incidencias del cliente, historial de suspensiones y levantar una suspensión.
- 2026-11-20 — `contracts/05-catalog.yaml` (borrador, valida con Redocly): catálogo público (líneas, aliados, búsqueda sin tildes, detalle por id o por URL pública, cajas disponibles), cambios para el catálogo sin internet sin precios ni stock, y administración de aliados, marcas, productos e imágenes. Nada en este módulo muestra precios.
- 2026-11-20 — `contracts/04-locations.yaml` (borrador, valida con Redocly): departamentos y municipios públicos con búsqueda sin tildes y la agencia que los atiende; agencias con su cobertura; para el administrador, crear, cambiar o desactivar agencias y cambiar su cobertura (publica AgencyCoverageChanged).
- 2026-11-20 — `contracts/03-notifications.yaml` (borrador, valida con Redocly): mis avisos por cursor, número sin leer, marcar leídos, borrar uno o todos; para el administrador, tipos de aviso (si van por correo), plantillas por canal y revisión de la cola de correos sin mostrar su cuerpo.
- 2026-11-20 — `contracts/02-storage.yaml` (borrador, valida con Redocly): subir con validación del tipo real y del tamaño, reemplazar con versión nueva, ver datos e historial, enlace de descarga firmado para archivos privados (410 si el contenido ya se borró) y cambios desde una fecha para el catálogo sin internet.
- 2026-11-20 — `redocly.yaml`: configuración para validar los contratos con Redocly CLI (reglas recomendadas, sin exigir licencia ni dominio real). `01-security.yaml` pasa sin errores ni advertencias.
- 2026-11-20 — `contracts/_common.yaml`: errores con Problem Details, paginación por página y por cursor, `If-Match`, encabezados de límites, esquemas de seguridad y tipos básicos (UUID, fechas, dinero como texto).
- 2026-11-20 — `contracts/01-security.yaml` (borrador): registro, activación, inicio de sesión con contraseña o Google, renovación, cierre de sesión, recuperación de contraseña, reautenticación para firmar, mi cuenta y mis sesiones, documentos legales vigentes y, para el administrador, usuarios, estados, roles, desbloqueo y auditoría.
- 2026-11-20 — `realtime.md` (borrador): el tiempo real solo avisa y se escribe por REST; conexión STOMP con el token en el `CONNECT`, latidos y reconexión; destinos del chat, pendientes por agencia, stock por presentación, avisos y carrito, con permisos por recurso; formato común de los mensajes; `LISTEN` / `NOTIFY` de PostgreSQL para llevar los eventos al proceso de tiempo real (ADR-016).
- 2026-11-20 — `authentication.md` (borrador): dónde guarda los tokens la web (acceso en memoria, renovación en cookie `HttpOnly`) y la app de campo (almacenamiento seguro del dispositivo); registro y activación sin revelar qué correos existen; inicio de sesión con contraseña o Google; renovación con rotación; sesiones; recuperar y cambiar contraseña y correo; reautenticación de 2 minutos para firmar; token en el `CONNECT` de STOMP. `guidelines.md`: código `423` para cuenta bloqueada.
- 2026-11-20 — `guidelines.md` (borrador): rutas en inglés bajo `/api/v1` con prefijo por módulo, acciones del negocio como `POST` a un subrecurso, JSON en `camelCase` con dinero como texto, errores con Problem Details (RFC 9457) en español, paginación por cursor o por página, concurrencia con `ETag` e `If-Match`, acciones que no se repiten por su estado, límites con `429`, seguridad y versiones.
- 2026-11-20 — `README.md` de la sección: una sola API con prefijo por módulo, documentos previstos y orden propuesto de los contratos.
- 2026-11-20 — Este `CHANGELOG.md`.
