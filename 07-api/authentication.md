# Autenticación — Plataforma Distrialdana

> Cómo entra cada usuario, cómo viajan y se guardan los tokens, y cómo se recuperan o se cierran las sesiones.
>
> **Estado:** borrador. Sale del [ADR-006](../05-architecture/decisions/ADR-006-authentication.md), del [ADR-015](../05-architecture/decisions/ADR-015-electronic-approval.md) y de [security-rules.md](../00-governance/security-rules.md). Las tablas están en el [modelo de Security](../06-data/models/01-security.dbml).

---

## Resumen

| Pieza | Valor |
|-------|-------|
| Formas de entrar | Correo y contraseña, o cuenta de Google. Un usuario puede tener las dos |
| Token de acceso | JWT firmado con HS256, dura **15 minutos** |
| Token de renovación | Texto aleatorio (se guarda solo su hash), dura **7 días** y cambia en cada uso |
| Máximo de una sesión | **30 días**; después hay que volver a entrar |
| Reutilizar un token de renovación ya cambiado | Se revoca la sesión completa (señal de robo) |
| Dos renovaciones a la vez con el mismo token | Solo una gana: la API bloquea la fila del token mientras renueva, así que la segunda lo ve ya cambiado y cuenta como reúso |
| Bloqueo | 5 fallos en 15 minutos bloquean la cuenta 15 minutos; máximo 20 intentos por IP (con IPv6, por `/64`) en 15 minutos |
| Muchas contraseñas a la vez | Solo se revisan 5: la API bloquea la fila del contador de la cuenta mientras revisa cada intento, así que el siguiente ve los fallos anteriores. La fila se crea sin chocar si dos intentos llegan a la vez |
| Códigos de verificación | 6 dígitos, 15 minutos, 5 intentos, un solo uso |

Todas las rutas van bajo `/api/v1/security` ([guidelines.md](./guidelines.md#prefijos)).

---

## Dónde se guardan los tokens

| Cliente | Token de acceso | Token de renovación |
|---------|-----------------|---------------------|
| **Web** (cliente, sitio público, panel interno) | Solo **en memoria** de la página. Nunca en `localStorage` | Cookie `HttpOnly`, `Secure`, `SameSite=Strict`, limitada a la ruta `/api/v1/security/auth` |
| **App de campo** (Expo) | En memoria | En el almacenamiento seguro del dispositivo (`expo-secure-store`: Keychain en iOS, Keystore en Android) |

- **Por qué así en la web:** un script malicioso en la página no puede leer una cookie `HttpOnly`, y el token de acceso en memoria se pierde al cerrar la pestaña. Al recargar, la web pide un token de acceso nuevo con la cookie.
- **CSRF:** la cookie solo viaja a las rutas de `auth`, `SameSite=Strict` impide que otro sitio la mande, y además esas rutas exigen el encabezado `X-Requested-With`. Las demás rutas usan `Authorization: Bearer`, que un sitio ajeno no puede poner.
- **Varias pestañas:** todas comparten la misma cookie, y cada renovación la cambia. Si dos pestañas renovaran a la vez, la segunda contaría como reúso y cerraría la sesión. Por eso la web renueva una pestaña a la vez, con un candado del navegador (Web Locks), y la que espera sale con la cookie nueva. Dentro de una pestaña, varias peticiones comparten una sola renovación.
- **La app de campo** dice quién es con el encabezado `X-Client-Type: field-app`. Así el token de renovación llega en el cuerpo de la respuesta y no en una cookie.
- La web y la app viven en el mismo dominio detrás de Caddy, así que no hace falta abrir CORS para la autenticación.

---

## Registro y activación

| Paso | Ruta | Qué pasa |
|------|------|----------|
| 1. Registrarse | `POST /auth/register` | Correo, contraseña, nombres y la **aceptación** de la política de datos y de los términos vigentes. La cuenta queda `pending_activation` y llega un código al correo |
| 2. Activar | `POST /auth/activate` | Correo y código. La cuenta pasa a `active` y el correo queda verificado |
| Reenviar el código | `POST /auth/codes/resend` | Invalida el código anterior. Tiene límite por correo y por IP ([guidelines.md](./guidelines.md#límites)) |

- Sin aceptar la política no se guarda ningún dato personal (`RNF-PRI-01`). Queda la evidencia en `policy_acceptance`.
- **Sin pistas para atacantes:** si el correo ya existe, la respuesta es la misma (`202`) y al correo llega un aviso de que ya tiene cuenta. Así nadie averigua qué correos están registrados.
  - **El tiempo tampoco lo delata:** con o sin cuenta se calcula Argon2 las mismas veces (hallazgo S-02). Vale para registrarse, activar, reenviar el código, pedir y confirmar la recuperación, y cambiar el correo. Quedan unos 5 ms de diferencia por lo que se guarda en la base; se acepta, porque se pierde en la variación normal de la red.
- La contraseña se guarda con Argon2id y va de 12 a 128 caracteres ([security-rules.md](../00-governance/security-rules.md#autenticación)).
- Hay que aceptar **todos** los documentos legales vigentes, ni uno viejo ni que falte uno; si no, `422` con `policy_acceptance_required`. El registro de clientes crea la cuenta con el rol `customer`.
- Para activar solo sirve el **último** código emitido. Un código equivocado responde `422` con `invalid_code`, igual que un correo que no existe o una cuenta ya activa, y el intento queda guardado.
- **Cómo sale el correo:** `security` envía los correos con código con Spring Mail (en local, a Mailpit), sin pasar por la cola de notificaciones, para que el código nunca quede guardado en texto plano ([03-notifications.dbml](../06-data/models/03-notifications.dbml)).
  - **Sale después del commit y en otro hilo**, con timeouts de 5 s para conectar, leer y escribir. Si la transacción se deshace, no sale.
  - **Si el correo falla, el registro igual queda guardado** y responde `202`: el fallo queda en el log y la persona usa "Reenviar código". Antes el correo salía dentro de la transacción: sin servidor de correo, el registro respondía `500` y se deshacía, y un servidor que no contestaba dejaba la petición esperando con una conexión de la base tomada (hallazgo F-03 de las [pruebas de ruptura](../11-quality/performance-testing.md#pruebas-de-ruptura-11-dic)).
  - Vale igual para el código de recuperar la contraseña y el de cambiar el correo.
- **Límites:** el registro admite 5 por IP por hora; reenviar un código y recuperar la contraseña comparten 3 por correo y 10 por IP cada 15 minutos. Al pasarse, `429` con `too_many_requests` y `Retry-After` ([guidelines.md](./guidelines.md#límites)).
- **Ya implementado** en el monorepo: registro, activación, reenvío del código (para activar y para recuperar la contraseña) y sus límites.

---

## Inicio de sesión

| Ruta | Envía | Recibe |
|------|-------|--------|
| `POST /auth/login` | Correo y contraseña | Token de acceso y su duración; el de renovación en la cookie o en el cuerpo, según el cliente |
| `POST /auth/google` | El token de identidad que Google le dio a la web o a la app y, solo la primera vez, `acceptedDocumentIds` | Lo mismo |
| `POST /auth/refresh` | El token de renovación | Un token de acceso nuevo y un token de renovación nuevo; el anterior deja de servir |

- **Google:** la web y la app obtienen el token de identidad de Google y la API lo valida (firma, emisor, audiencia, vencimiento y correo verificado) antes de crear la sesión. La API nunca recibe la contraseña de Google.
  - Busca primero la cuenta vinculada a ese usuario de Google y, si no hay, la del mismo correo, y la vincula. Una cuenta `pending_activation` queda activa y sin contraseña ([security-rules.md](../00-governance/security-rules.md#autenticación)).
  - **Correo nuevo:** sin `acceptedDocumentIds` responde `403` con `policy_acceptance_required` y no guarda nada, ni siquiera el intento (`RNF-PRI-01`). La web muestra los documentos y reenvía el mismo token con los ids aceptados; ahí se crea la cuenta `active`, con el rol `customer` y el nombre que dio Google. El token de Google dura una hora.
  - **Errores propios:** `401` con `invalid_google_token` (token inválido, de otra app, vencido o con el correo sin verificar); `409` con `google_account_mismatch` si la cuenta ya está vinculada a otra cuenta de Google; `503` con `google_login_unavailable` si falta el client ID o Google no responde.
- **Errores:** `401` con el código `invalid_credentials` tanto si el correo no existe como si la contraseña está mal; con un correo inexistente la API hace el mismo trabajo de Argon2, para que el tiempo de respuesta tampoco lo delate. `423` con `account_locked` y `Retry-After` si la cuenta está bloqueada. `403` con `email_not_verified`, `account_inactive` (suspendida o inactiva) o `policy_acceptance_required` cuando aplica, y solo si la contraseña era correcta.
- **Límites:** 5 fallos en 15 minutos bloquean la cuenta 15 minutos y publican `AccountLocked`; desde una misma IP (con IPv6, desde un mismo `/64`) caben 20 intentos en 15 minutos, y el siguiente responde `429` con `too_many_attempts` y `Retry-After` (`RNF-SEG-05`). El bloqueo vive en `account_lockout`: no cambia el estado de la cuenta.
- **Token de renovación:** `401` con `invalid_refresh_token` si no existe, venció, la sesión se cerró o la cuenta ya no está activa.
- **Las rutas de `auth` que usan la cookie** (`login`, `refresh` y `logout`) responden `400` con `requested_with_required` si falta `X-Requested-With: XMLHttpRequest`.
- **Ya implementado** en el monorepo: inicio de sesión con correo y contraseña o con Google, renovación, cierre de sesión y `GET /me`. En la web, el botón de Google está en ingresar y crear cuenta, con el paso de aceptar los documentos cuando el correo es nuevo.
- Cada intento queda en `login_attempt`, con su motivo si falla.
- **Argon2 sin conexión tomada:** el login revisa la cuenta en una transacción corta, calcula Argon2 sin conexión a la base y guarda el resultado en otra transacción corta. Como otro intento pudo bloquear la cuenta mientras tanto, la segunda revisa el bloqueo otra vez, con la fila bloqueada.

### Tope de peticiones de autenticación

Cada petición que calcula Argon2 usa unos 19 MiB de memoria y casi toda la CPU de la API mientras dura. En las [pruebas de ruptura](../11-quality/performance-testing.md#pruebas-de-ruptura-11-dic), unos 12 logins por segundo desde muchas IPs tomaron las 10 conexiones de la base y tumbaron también el catálogo (hallazgo F-01). El límite por IP no sirve contra muchas IPs.

- **Una a la vez** (`distrialdana.auth-bulkhead.max-concurrent`, por defecto `1`). Un hash tarda unos 50 ms, así que caben unos 20 por segundo. Con 4, en el plan KVM 2 los hashes se comían la CPU de la API y el catálogo subía a 224 ms de p95; con 1, el catálogo aguanta lo mismo que sin logins. La que no consigue turno en 1 s (`max-wait`) recibe `503` con `service_busy` y `Retry-After: 2`, sin tocar la base. Así el catálogo y el resto de la API siempre tienen conexiones.
- **Qué rutas entran:** los `POST` de `/auth/` que calculan Argon2 (registro, activación, reenvío del código, recuperación, login, Google y reautenticación) y, con sesión, `/me/password`, `/me/email` y `/me/email/confirm`. `refresh` y `logout` no entran: el token de renovación va con SHA-256.
- **La memoria de Argon2 queda acotada:** 19 MiB por petición con turno, en vez de crecer con cada login en cola.
- El tope va después del límite general por IP y antes que la seguridad y los controladores.
- **Por confirmar:** un límite global de intentos por minuto y una regla de Cloudflare para `/api/v1/security/auth/*` antes de producción.

### Qué lleva el token de acceso

| Campo | Contenido |
|-------|-----------|
| `sub` | `app_user_id` (UUID v7) |
| `jti` | Identificador de la sesión |
| `roles` | Roles del usuario |
| `iat`, `exp` | Emisión y vencimiento (15 minutos) |

No lleva datos personales: ni nombre, ni correo, ni documento.

- Lo firma y lo valida la misma aplicación con la llave `DISTRIALDANA_SECURITY_JWT_SECRET`. Si falta o mide menos de 256 bits (32 caracteres), la API no arranca.
- La API no consulta la base en cada petición: después de cerrar sesión, el token de acceso sigue sirviendo hasta que vence, máximo 15 minutos (ADR-006). El token de renovación sí deja de servir al instante.

---

## Sesiones

| Ruta | Qué hace |
|------|----------|
| `POST /auth/logout` | Cierra la sesión actual y borra la cookie |
| `GET /me/sessions` | Lista mis sesiones abiertas: dispositivo, IP aproximada y fecha. Cada una se identifica por su `jti` |
| `DELETE /me/sessions/{sessionId}` | Cierra una sesión en otro dispositivo. Exige `X-Reauth-Token` |
| `POST /me/sessions/revoke-all` | Cierra todas, menos la actual. Exige `X-Reauth-Token` |

Cambiar la contraseña, desactivar la cuenta o una acción del administrador también cierran sesiones, con su motivo en `revoke_reason`.

- La lista trae solo las sesiones abiertas y sin vencer, la más nueva primero, con `current: true` en la del token que pregunta.
- **Sin datos de más:** `device` es un resumen del User-Agent ("Chrome en Windows", "App de campo en Android"), y `approximateIp` oculta el último bloque (`190.25.10.x`; `local` en el propio equipo).
- Cerrar una sesión ajena o que no existe responde `404` con `not_found`, para no revelar que existe. Una ya cerrada responde `204`. Las dos rutas usan el motivo `logout`.
- **Pedir la contraseña otra vez:** cerrar otra sesión o todas las demás exige el encabezado `X-Reauth-Token` con un token de propósito `sessions` (ver [Reautenticación](#reautenticación)). Sin él, vencido, de otra sesión o de otro propósito, `403` con `reauthentication_required`. Las cuentas sin contraseña (solo Google) no lo necesitan por ahora. Cerrar la sesión actual (`/auth/logout`) no lo pide.
- **Una sesión cerrada deja de servir al momento**, sin esperar a que venza el token de acceso ([ADR-006](../05-architecture/decisions/ADR-006-authentication.md#actualización-2026-12-07-una-sesión-cerrada-deja-de-servir-al-momento)):
  - Cada petición revisa que la sesión del token siga abierta; si no, `401`. El resultado se guarda en memoria hasta 30 segundos y se borra al cerrar la sesión, así que en la misma instancia es inmediato.
  - Si esa sesión tiene el WebSocket abierto, el servidor lo cierra con el código `4003` ([realtime.md](./realtime.md#conexión)) y la web lleva a iniciar sesión con el aviso "Tu sesión se cerró".
  - Pasa igual con cualquier motivo: cierre desde otro dispositivo, cambio de contraseña, acción del administrador o token de renovación reusado.
- **Ya implementado** en el monorepo: las tres rutas de `/me/sessions`.

---

## Recuperar y cambiar datos de acceso

| Ruta | Qué hace |
|------|----------|
| `POST /auth/password-reset` | Pide un código para cambiar la contraseña. Responde `202` siempre, exista o no el correo |
| `POST /auth/password-reset/confirm` | Correo, código y contraseña nueva. Cierra **todas** las sesiones |
| `POST /me/password` | Contraseña actual y nueva. Cierra las demás sesiones. No acepta ninguna de las 5 anteriores |
| `POST /me/email` | Correo nuevo y contraseña actual. Llega un código al correo nuevo |
| `POST /me/email/confirm` | El código. El correo cambia y queda verificado |

- **Recuperar:** solo las cuentas `active` reciben el código; para las demás la respuesta es la misma `202` y no llega nada. El código es como el de activación: 6 dígitos, vence a los 15 minutos, 5 intentos y solo vale el último.
- **No repetir:** la contraseña nueva no puede ser ninguna de las últimas 5 (la actual y las 4 que guarda `password_history`). Si se repite, `422` con `password_recently_used` y el código **no se gasta**: se puede intentar con otra.
- **Primero se revisa el código y después la contraseña.** Con un código equivocado la respuesta siempre es `invalid_code` y el intento cuenta, aunque la contraseña se repita. Al revés, `password_recently_used` le confirmaba a cualquiera cuál era la contraseña de una cuenta, sin gastar intentos ni bloquearla (hallazgo S-03).
- **Al cambiarla** se cierran todas las sesiones con el motivo `password_change` y se olvidan los fallos de inicio de sesión, así que una cuenta bloqueada vuelve a entrar. Una cuenta que solo entraba con Google queda también con contraseña.
- Un código equivocado o vencido responde `422` con `invalid_code`, igual que un correo que no existe, y el intento queda guardado.
- **Con la sesión abierta**, cambiar la contraseña o el correo pide la contraseña actual. Una equivocada responde `422` con `invalid_current_password` y **cuenta para el bloqueo** como al iniciar sesión (`423` al quinto fallo): así un token robado no sirve para adivinarla. Una cuenta que solo entra con Google responde `422` con `password_not_set` y crea su contraseña con la recuperación.
- **`/me/password`** cierra las demás sesiones con `password_change`; la actual sigue abierta. Llega un correo de aviso por si no fue la persona.
- **`/me/email`** responde `202` y el código llega al correo nuevo (propósito `email_change`, el correo nuevo en `target_email`). Si ese correo ya tiene cuenta, la respuesta es la misma y llega un aviso sin código. El mismo correo de hoy responde `422` con `same_email`.
- **`/me/email/confirm`** cambia el correo, lo deja verificado y avisa al anterior, con el nuevo enmascarado (`l***@example.com`). No cierra sesiones. Si otra cuenta tomó ese correo mientras tanto, `409` con `email_taken`. El vínculo con Google no cambia: va por el identificador de Google, no por el correo.
- **Ya implementado** en el monorepo: todas las rutas de esta sección.

---

## Mi perfil y documentos legales

| Ruta | Qué hace |
|------|----------|
| `GET /legal-documents/current` | **Pública.** La versión vigente de cada documento: política de datos, autorización y términos. La web la muestra antes de registrarse o de entrar con Google por primera vez |
| `POST /me/policy-acceptances` | Acepta versiones vigentes. Guarda la evidencia con IP y navegador (`RNF-PRI-02`) y publica `PolicyAccepted` |
| `GET /me` | Mi cuenta, con el documento, `pendingPolicies` y el encabezado `ETag` |
| `PATCH /me/profile` | Cambia nombre, apellido, documento y teléfono. Exige `If-Match` |

- Los documentos vigentes responden con `Cache-Control: public, max-age=300`. Tienen el límite general de la API (`429`, [guidelines.md](./guidelines.md#límites)).
- **Aceptar:** solo sirven versiones vigentes; una vieja o que no existe responde `422` con `policy_not_current`. Aceptar dos veces la misma versión no duplica la evidencia.
- **`pendingPolicies`:** las versiones vigentes que la persona no ha aceptado. Por ahora solo se informan; exigirlas para seguir usando la plataforma es por confirmar ([security-rules.md](../00-governance/security-rules.md#datos-personales-ley-1581-de-2012), Q-050).
- **Perfil:** un campo que no llega no cambia; `""` borra el teléfono o el documento. El nombre y el apellido no se pueden dejar vacíos (`400`).
  - El documento va completo (tipo y número) o vacío: `422` con `document_incomplete`. Formatos: CC solo dígitos, NIT con dígito de verificación opcional (`900123456-7`), CE y PP letras y números; si no cumple, `invalid_document`. Si otra cuenta ya lo tiene, `409` con `document_in_use`.
  - **Versión:** `user_profile` no tiene `version`, así que el `ETag` es un hash de los campos que se editan. Sin `If-Match`, `428` con `precondition_required`; con una versión vieja, `412` con `precondition_failed`. La respuesta trae el `Me` actualizado y el `ETag` nuevo.
- **Ya implementado** en el monorepo: las cuatro rutas.

---

## Roles

El administrador asigna los roles de cada usuario. Solo entra quien tiene `admin` en el token; los demás reciben `403` con `forbidden`.

| Ruta | Qué hace |
|------|----------|
| `GET /roles` | Los roles, con su tipo de usuario y sus permisos, en `items` |
| `PUT /users/{userId}/roles` | Reemplaza los roles del usuario con la lista enviada. Responde `204` con `ETag` |

- `422` con `unknown_role` si un rol no existe; `role_not_allowed` si no es para ese tipo de usuario; `last_admin` si se le quita `admin` a la última cuenta activa que lo tiene. La lista vacía es `400` con `validation_failed`.
- `If-Match` es opcional por ahora: si llega, debe ser el `ETag` de `GET /users/{userId}` (ver abajo); con uno viejo, `412` con `precondition_failed`.
- Cada cambio queda en `audit_log` con la acción `user_role.update`, los roles de antes y los de después, quién lo hizo y su IP. En `user_role.assigned_by` queda quién asignó cada rol.
- El usuario ve sus roles nuevos al renovar el token, máximo 15 minutos después. No se cierran sus sesiones.
- **Ya implementado** en el monorepo: las dos rutas. Los permisos de cada rol todavía no están cargados, así que `permissions` llega vacía.

---

## Administración de usuarios

Solo para `admin`, como los roles. El **primer administrador** de cada ambiente se crea al arrancar ([security-rules.md](../00-governance/security-rules.md#autorización)).

| Ruta | Qué hace |
|------|----------|
| `GET /users` | Busca por correo o nombre (`q`), estado y rol, por páginas, con `sort` |
| `GET /users/{userId}` | Un usuario, con `ETag` |
| `POST /users/{userId}/status` | Cambia el estado a `active`, `suspended` o `inactive`, con un motivo. Exige `If-Match` |
| `POST /users/{userId}/unlock` | Quita antes de tiempo el bloqueo por intentos fallidos |
| `GET /audit-log` | La auditoría, lo más nuevo primero, por cursor |

- **Buscar:** `q` no distingue mayúsculas y toma `%` y `_` como texto. `status=locked` trae las cuentas con el bloqueo por intentos vigente, que vive en `account_lockout` y no en el estado. `sort` acepta `createdAt`, `email` o `lastLoginAt`, con `asc` o `desc` (por defecto `createdAt,desc`); otro valor responde `400` con `invalid_sort`.
- **Una versión por usuario:** el `ETag` sale del estado y de los roles, lo que el administrador puede cambiar. Lo usan el cambio de estado y `PUT /users/{userId}/roles`: si otro administrador cambió cualquiera de los dos, `412`. No usa `app_user.version`, que cambia con cada inicio de sesión y daría `412` sin que nada importante cambiara.
- **Cambiar el estado:**
  - Sin `If-Match`, `428`. Si el estado es el mismo, no hace nada.
  - Nadie cambia su propio estado: `422` con `cannot_change_own_status`. Tampoco se suspende ni se desactiva a la última cuenta activa con `admin`: `last_admin`.
  - Una cuenta `pending_activation` solo puede pasar a `inactive`: activarla le toca a quien tiene el correo (`invalid_status_change`).
  - Suspender cierra todas sus sesiones con `admin_action`; desactivar, con `account_deactivated`. El motivo queda en `user_status_history` con quién lo cambió, y el cambio en `audit_log` como `user.status_change` (solo los estados, no el motivo).
- **Desbloquear** responde `204` aunque no estuviera bloqueada. Si lo estaba, queda en la auditoría como `user.unlock`.
- **Bloqueada no es un estado:** el bloqueo por intentos vive en `account_lockout`, así que una cuenta bloqueada sigue `active`. La lista y el detalle traen `lockedUntil` y la web muestra la etiqueta "Bloqueada hasta las…" mientras esté vigente, sin guardar nada más.
- **Auditoría:** filtros `module`, `entityName`, `entityId`, `userId` (quién hizo el cambio) y las fechas `from` y `to`, que cuentan el día completo en hora de Colombia (`400` con `invalid_date_range` si `from` va después de `to`). La web busca a la persona y lo que cambió (usuario, agencia o producto) por su nombre y manda el id. `limit` va de 1 a 100 (por defecto 20); `nextCursor` es `null` cuando no hay más, y un cursor que no sirve responde `400` con `invalid_cursor`. `oldValues` y `newValues` salen como objetos JSON.
- **Ya implementado** en el monorepo: las cinco rutas.

---

## Reautenticación

Dos acciones piden la contraseña otra vez, aunque haya sesión abierta:

| Propósito | Para qué | Dónde se usa |
|-----------|----------|--------------|
| `sessions` | Cerrar otra sesión o todas las demás ([ADR-006](../05-architecture/decisions/ADR-006-authentication.md)) | `DELETE /me/sessions/{sessionId}` y `POST /me/sessions/revoke-all` |
| `signing` | Firmar órdenes de compra ([ADR-015](../05-architecture/decisions/ADR-015-electronic-approval.md)) | `POST /api/v1/purchasing/signings` |

| Paso | Ruta | Qué pasa |
|------|------|----------|
| 1 | `POST /auth/reauthenticate` | Contraseña y propósito. Devuelve un **token de reautenticación** que dura 2 minutos, ligado a la sesión actual y al propósito |
| 2 | La ruta del propósito | Con el encabezado `X-Reauth-Token` |

- El token de reautenticación no sirve para otro propósito ni en otra sesión. Dentro de sus 2 minutos se puede usar varias veces (cerrar varias sesiones seguidas).
- Una contraseña mal escrita cuenta como intento fallido, igual que al iniciar sesión.
- Si ese intento fallido bloquea la cuenta, además se cierra **esta sesión** con el motivo `reauth_failed` y la respuesta es `401` con `session_closed`: quien la tenía abierta quizá no es el dueño. Las demás sesiones siguen abiertas. El dueño recibe el aviso `session_closed_reauth_failed`, dentro de la plataforma y por correo, en lugar del de cuenta bloqueada; la cuenta queda bloqueada el mismo tiempo que al iniciar sesión.
- Una cuenta sin contraseña responde `422` con `password_not_set`.
- **Ya implementado** en el monorepo: el propósito `sessions`. `signing` llega con compras (v0.3).

### Reautenticación para firmar

- Firmar dos veces el mismo lote no pasa: las órdenes ya firmadas responden `409` ([guidelines.md](./guidelines.md#acciones-que-no-se-deben-repetir)).
- Un aprobador que entra solo con Google debe tener también contraseña para firmar, o volver a entrar con Google en ese momento (por confirmar cuál).

---

## Tiempo real

- La conexión WebSocket se abre sin el token en la URL. El token de acceso viaja en el encabezado `Authorization` del `CONNECT` de STOMP ([ADR-010](../05-architecture/decisions/ADR-010-realtime-websocket-stomp.md)).
- Si el token vence, el servidor cierra la conexión; la web o la app renuevan el token y se vuelven a conectar.
- Si la sesión se cierra, el servidor cierra la conexión con `4003` (o `4004` si fue porque la cuenta se suspendió o se desactivó) y no hay que reconectar: hay que iniciar sesión.
- El detalle está en [realtime.md](./realtime.md).

---

## Por confirmar

- Si un aprobador que entra con Google firma con contraseña o volviendo a entrar con Google, y si las cuentas solo con Google cierran sesiones volviendo a entrar con Google.
- Si una versión nueva de la política obliga a aceptarla otra vez.
- Duraciones distintas por rol.
