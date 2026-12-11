# Reglas de la API — Plataforma Distrialdana

> Las reglas que siguen todos los contratos de [contracts/](./contracts/). Si una ruta se sale de una regla, lo explica en su contrato.
>
> **Estado:** borrador. Sale de los [ADR](../05-architecture/README.md#decisiones-registradas), de las [convenciones de datos](../06-data/modeling-conventions.md) y de los requisitos no funcionales.

---

## Rutas

| Regla | Detalle | Ejemplo |
|-------|---------|---------|
| Base | `/api/v1` | `https://[dominio]/api/v1` (dominio por confirmar) |
| Prefijo por módulo | Cada módulo publica bajo su prefijo | `/api/v1/catalog/…`, `/api/v1/quotes/…` |
| Idioma | Inglés, igual que el código ([ADR-008](../05-architecture/decisions/ADR-008-language.md)) | `purchase-orders`, no `ordenes-compra` |
| Recursos | Sustantivos en plural y en `kebab-case` | `/api/v1/purchasing/purchase-orders` |
| Identificadores | Solo UUID v7 o un código visible; nunca una llave interna | `/api/v1/quotes/quotes/{quoteId}` |
| Lo del usuario | `me` para lo que es de quien inició sesión | `/api/v1/notifications/me/notifications` |
| Profundidad | Máximo un nivel de anidación | `/quotes/{quoteId}/messages`, no `/quotes/{id}/items/{id}/…` |

### Prefijos

| Módulo | Prefijo |
|--------|---------|
| `security` | `/api/v1/security` |
| `storage` | `/api/v1/files` |
| `notifications` | `/api/v1/notifications` |
| `locations` | `/api/v1/locations` |
| `catalog` | `/api/v1/catalog` |
| `customers` | `/api/v1/customers` |
| `quotes` | `/api/v1/quotes` |
| `merchandising` | `/api/v1/merchandising` |
| `purchasing` | `/api/v1/purchasing` |
| `customer_service` | `/api/v1/customer-service` |
| `erp_integration` | `/api/v1/erp` |

---

## Métodos

| Método | Para qué | Respuesta |
|--------|----------|-----------|
| `GET` | Leer. Nunca cambia nada | `200` |
| `POST` | Crear o ejecutar una acción | `201` con `Location` al crear; `200` o `202` en una acción |
| `PATCH` | Cambiar algunos campos | `200` con el recurso actualizado |
| `PUT` | Reemplazar entero (casi no se usa) | `200` |
| `DELETE` | Quitar. En la plataforma casi nada se borra: se desactiva o se cancela | `204` |

### Acciones que no son crear o editar

Las acciones del negocio son un `POST` a un subrecurso con un verbo en inglés. Así quedan claras en el contrato y en la auditoría.

| Acción | Ruta |
|--------|------|
| Enviar el carrito como solicitud | `POST /api/v1/quotes/carts/me/submit` |
| Tomar una solicitud | `POST /api/v1/quotes/quotes/{quoteId}/take` |
| Poner precios | `POST /api/v1/quotes/quotes/{quoteId}/price` |
| Cancelar una cotización | `POST /api/v1/quotes/quotes/{quoteId}/cancel` |
| Confirmar una cotización como pedido | `POST /api/v1/quotes/quotes/{quoteId}/confirm` |
| Firmar un lote de órdenes de compra | `POST /api/v1/purchasing/signings` |
| Verificar una orden firmada | `GET /api/v1/purchasing/verifications/{verificationCode}` |
| Aprobar la planilla de una semana | `POST /api/v1/merchandising/planned-weeks/{weekId}/approve` |

---

## Formato

| Dato | Regla | Ejemplo |
|------|-------|---------|
| Cuerpo | JSON en UTF-8 (`application/json`) | |
| Campos | `camelCase` en inglés | `quoteNumber`, `createdAt` |
| Fechas con hora | ISO 8601 en UTC, con `Z` | `"2026-11-20T14:42:00Z"`. La interfaz la muestra en hora de Colombia (`RNF-MAN-03`) |
| Fechas sin hora | ISO 8601 | `"2026-11-23"` |
| Dinero | **Texto** decimal con dos decimales, en pesos colombianos | `"550000.00"`. Como número, JavaScript podría perder precisión |
| Cantidades | Número entero | `"boxes": 12` |
| Valores fijos | El código en inglés, igual que en la base | `"status": "in_review"`. La interfaz muestra el nombre en español |
| Campos vacíos | Se omiten o van en `null`; nunca `""` en lugar de un valor ausente | |
| Listas | Siempre dentro de un objeto, nunca un arreglo suelto | `{ "items": [ … ], "page": { … } }` |

---

## Errores

Todos los errores usan **Problem Details** (RFC 9457), que Spring ya trae (`spring.mvc.problemdetails.enabled=true`), con el tipo `application/problem+json`.

```json
{
  "type": "https://[dominio]/problems/stock-not-available",
  "title": "No hay cajas suficientes",
  "status": 409,
  "detail": "De esta presentación quedan 3 cajas disponibles.",
  "instance": "/api/v1/quotes/carts/me/items",
  "code": "stock_not_available",
  "traceId": "8f1c2a7e4b9d"
}
```

| Campo | Regla |
|-------|-------|
| `title` y `detail` | En español, para mostrarle a la persona. Nunca la traza del error ni detalles internos |
| `code` | Código propio en inglés y en `snake_case`, para que la web y la app decidan qué hacer |
| `errors` | Solo en errores de validación: la lista de campos con su problema |
| `traceId` | Para encontrar el error en los registros, sin exponer nada más (por confirmar: llega con el rastreo de Micrometer) |

Códigos que usa toda la API, además de los propios de cada módulo:

| `code` | Estado | Cuándo |
|--------|:------:|--------|
| `validation_failed` | 400 | Un campo no cumple su formato; trae `errors` con cada campo |
| `malformed_request` | 400 | El cuerpo no es un JSON válido o no viene en UTF-8. También lo que el servidor rechaza antes de llegar a la API, como un `%2F` en la ruta: igual sale en Problem Details, nunca con la página de error del servidor |
| `invalid_parameter` | 400 | Un parámetro de la ruta o de la consulta no tiene el tipo que espera la ruta (`?size=abc`, un UUID mal escrito). El `detail` dice cuál |
| `not_found` | 404 | La ruta o el recurso no existe |
| `method_not_allowed` | 405 | La ruta no acepta ese método |
| `unsupported_media_type` | 406 o 415 | El cuerpo o la respuesta no es `application/json` |
| `request_failed` | Otros | Cualquier otro error de la plataforma, con un detalle genérico |
| `unauthorized` | 401 | Falta el token de acceso, no es válido o venció. Lleva `WWW-Authenticate: Bearer` |
| `forbidden` | 403 | Hay sesión, pero el rol no tiene permiso |
| `precondition_failed` | 412 | El `If-Match` no coincide: alguien cambió el recurso antes |
| `precondition_required` | 428 | Falta el `If-Match` en una ruta que lo exige |
| `invalid_paging` | 400 | `page` es negativo, o `size` o `limit` no están entre 1 y 100 |
| `invalid_sort` | 400 | El campo o el sentido de `sort` no se permite en esa lista |
| `invalid_cursor` | 400 | El `after` no es un cursor que haya devuelto la API |
| `too_many_requests` | 429 | Se pasó un límite de peticiones ([Límites](#límites)). Lleva `Retry-After` |
| `service_busy` | 503 | Hay demasiadas peticiones de autenticación a la vez ([authentication.md](./authentication.md#tope-de-peticiones-de-autenticación)). Lleva `Retry-After`. Se declara en cada ruta que lo usa |
| `service_unavailable` | 503 | La base no responde: el pool se rinde en 3 s en vez de dejar la petición esperando. Lleva `Retry-After: 5`. Como el `500`, puede salir en cualquier ruta y no se repite en cada contrato |
| `conflict` | 409 | La base rechazó el cambio: una llave única, una relación o una regla que otra petición alcanzó a romper primero, o un cambio simultáneo sobre la misma fila. Es el respaldo de los códigos propios: el detalle de la base no sale de la API |

| Código HTTP | Cuándo |
|-------------|--------|
| `400` | La petición está mal formada |
| `401` | No hay sesión o el token venció |
| `403` | Hay sesión, pero el rol no tiene permiso (`RNF-SEG-07`) |
| `404` | No existe, o existe pero no es de quien pregunta (para no revelar que existe) |
| `409` | Choca con el estado actual: sin stock, cotización ya tomada, orden ya firmada |
| `412` | Alguien cambió el recurso antes (ver Concurrencia) |
| `428` | Falta el `If-Match` en una ruta que lo exige |
| `422` | Los datos están bien formados, pero no cumplen una regla: archivo ZIP, cantidad cero |
| `423` | La cuenta está bloqueada por intentos fallidos, con `Retry-After` ([authentication.md](./authentication.md#inicio-de-sesión)) |
| `429` | Se superó un límite (ver Límites) |
| `500` | Error de la plataforma. El `detail` es genérico |
| `503` | Algo pasajero: la base no responde (`service_unavailable`) o hay demasiados ingresos a la vez (`service_busy`). Lleva `Retry-After` |

---

## Paginación, filtros y orden

| Tipo de lista | Paginación | Ejemplo |
|---------------|------------|---------|
| Listas que crecen sin fin y se leen de lo más nuevo hacia atrás: chat, avisos, auditoría, historial | **Por cursor** | `?limit=30&after=0193a2f4…` |
| Paneles con páginas y total: cotizaciones, órdenes, PQRSF, clientes | **Por página** | `?page=0&size=20` |

- Tamaño por defecto 20 y máximo 100.
- Filtros con el nombre del campo: `?status=in_review&agencyId=3`.
- Orden con `sort`: `?sort=createdAt,desc`.
- La respuesta dice cómo seguir: `{ "items": [ … ], "page": { "size": 20, "totalElements": 134 } }` o `{ "items": [ … ], "nextCursor": "…" }`.

---

## Concurrencia

Lo que dos personas pueden editar a la vez tiene una columna `version` ([convenciones de datos](../06-data/modeling-conventions.md#columnas-comunes)). En la API viaja así:

- `GET` devuelve el encabezado `ETag` con la versión.
- `PATCH` y las acciones sobre ese recurso mandan `If-Match` con la versión que vieron.
- Si alguien lo cambió antes, la respuesta es `412` y la interfaz vuelve a cargar el recurso. Si la ruta exige `If-Match` y no llega, `428`.
- Cuando la tabla no tiene `version`, el `ETag` puede ser un hash de los campos que se editan: así es el de `GET /me` ([authentication.md](./authentication.md#mi-perfil-y-documentos-legales)).

Tomar una cotización es el caso típico: si dos asesores la toman a la vez, el segundo recibe `409` con el código `quote_already_taken`.

---

## Acciones que no se deben repetir

Si la conexión falla y la web o la app reintentan, la acción no debe pasar dos veces. Se resuelve con el estado, sin encabezados extra:

| Acción | Por qué no se repite |
|--------|----------------------|
| Enviar la solicitud | El carrito queda vacío: el segundo envío responde `409` |
| Confirmar el pedido | Un pedido por cotización (llave única): el segundo responde `409` |
| Firmar un lote | Las órdenes ya firmadas responden `409` |
| Pagar en línea | La referencia de la pasarela es única (por confirmar si se cobra en línea; si se cobra, se evalúa el encabezado `Idempotency-Key`) |

---

## Límites

| Qué | Límite | Referencia |
|-----|--------|------------|
| Inicio de sesión | 5 fallos por cuenta y 20 por IP en 15 minutos. Los fallos de una cuenta se revisan uno detrás de otro, así que una ráfaga tampoco pasa de 5 ([authentication.md](./authentication.md#inicio-de-sesión)) | [security-rules.md](../00-governance/security-rules.md) |
| Registro | 5 por IP por hora | TD-012 |
| Reenviar un código y recuperar la contraseña | 3 por correo y 10 por IP cada 15 minutos, **compartidos** entre las dos rutas: las dos envían un correo con código | TD-012 |
| PQRSF, postulaciones y contacto | Según `customer_service.submission_limit` | `RNF-SEG-09`, `RNF-SEG-10` |
| Peticiones en general | 300 por IP por minuto en toda `/api/**`, antes de revisar el token. Cloudflare pone otro límite delante, en producción (por confirmar el número) | `RNF-SEG-11`, TD-012 |

Al superarse, la respuesta es `429` con el encabezado `Retry-After` (segundos) y el código `too_many_requests` (el inicio de sesión usa `too_many_attempts`).

- Los números son un punto de partida: se ajustan con lo que pase en el piloto. Cada límite es un `RateLimit` en el código.
- Los contadores viven en memoria (Bucket4j y Caffeine), con un máximo de 100.000 que se olvidan tras una hora sin uso. Sirve mientras la API corra en un solo proceso; con varios, pasan a la base o a Redis.
- Solo cuentan las peticiones bien formadas que llegan a la ruta: un cuerpo inválido responde `400` antes y no envía nada.
- El límite por correo aplica exista o no la cuenta, así que tampoco revela qué correos están registrados.
- **"Por IP" quiere decir por red:** con IPv4 es la dirección, y con IPv6 es todo su `/64`, porque un proveedor le da a cada conexión un `/64` entero y una sola máquina podría cambiar de dirección para tener un límite nuevo cada vez. Lo calcula `ClientNetwork`, igual para los contadores en memoria y para los 20 intentos de inicio de sesión, que se cuentan en `login_attempt` con `ip_address <<= red` (hallazgo S-09 de la revisión técnica).

### De dónde sale la IP

En producción, la API no ve al visitante: le llega Caddy, y a Caddy le llega Cloudflare. Si la API contara por la IP de la conexión, todos los visitantes compartirían la de Caddy, y 20 inicios de sesión fallidos de cualquiera bloquearían a todos. La IP real se toma así, y cada salto solo le cree al anterior:

| Salto | A quién le cree | De dónde saca la IP |
|-------|-----------------|---------------------|
| Cloudflare → Caddy | Solo a los rangos de IP publicados por Cloudflare (`trusted_proxies`) | `CF-Connecting-IP`, que escribe Cloudflare: el visitante no lo puede poner. `X-Forwarded-For` no se usa porque el visitante sí lo puede mandar |
| Caddy → API | Solo a las redes internas de Docker (`server.tomcat.remoteip.internal-proxies`, por defecto las privadas) | `X-Forwarded-For`, que Caddy reescribe con una sola IP: `header_up X-Forwarded-For {client_ip}` |

- En la API lo hace Tomcat (`server.forward-headers-strategy: native`), así que todo lo que usa la IP la recibe bien: los límites, `login_attempt`, las sesiones y la auditoría.
- Una petición que no viene de un proxy de confianza conserva su propia IP, aunque traiga `X-Forwarded-For`. Así nadie se inventa otra IP para saltarse los límites.
- Por eso el puerto de la API no se publica fuera del VPS: solo Caddy llega a ella.
- Lo comprueba `ClientIpTests`, con un servidor real, y la prueba de carga en QA, pasando por Caddy con los límites prendidos.

---

## Seguridad

- Solo HTTPS (`RNF-SEG-06`).
- El token de acceso viaja en `Authorization: Bearer …`. Nunca en la URL ([authentication.md](./authentication.md)).
- Nada sensible en la URL: ni tokens, ni códigos, ni datos personales.
- CORS solo para los dominios de la plataforma.
- Cada ruta valida el permiso en el servidor (`RNF-SEG-07`); ocultar un botón no basta.
- Las rutas públicas (catálogo, contacto, documentos legales) se marcan como tales en su contrato.

---

## Versiones

- La versión va en la ruta: `/api/v1`.
- Agregar un campo o una ruta no cambia la versión. La web y la app deben ignorar los campos que no conocen.
- Quitar o cambiar el significado de un campo es un cambio que rompe: va en `/api/v2`, y `/api/v1` se mantiene mientras haya apps de campo sin actualizar (por confirmar cuánto tiempo).

---

## Contratos

- Un archivo **OpenAPI 3.1** por módulo, en [contracts/](./contracts/).
- El contrato se escribe primero y el código se valida contra él.
- Cada ruta indica qué historia de usuario cubre y qué roles la pueden usar.
- El código no genera su propio OpenAPI (TD-003): el contrato de aquí es el único. `ContractRoutesTests` compara las rutas de Spring con las operaciones de los contratos en los dos sentidos, y la validación de cada respuesta revisa el resto ([testing-strategy.md](../11-quality/testing-strategy.md#validación-contra-el-contrato)).
