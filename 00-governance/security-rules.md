# Reglas de seguridad — Distrialdana

> Reglas de seguridad que aplican al repositorio y al diseño de la plataforma de la fase 2.
> El detalle técnico de cada tabla va en el modelo de datos del módulo Security, no aquí.

---

## Principios

1. **Seguridad desde el diseño:** cada módulo piensa en su seguridad desde el primer documento, no al final.
2. **Mínimo privilegio:** cada rol tiene solo los permisos que necesita.
3. **Fallar cerrado:** ante un error, el sistema niega el acceso.
4. **Guardar lo mínimo:** no se guarda un dato sensible que no haga falta. Lo que sí se guarda se protege.

---

## En este repositorio

- ❌ Nunca se suben secretos: contraseñas, llaves de API, tokens, certificados o cadenas de conexión.
- ❌ Nunca se suben datos reales de la empresa (Excel del ERP, precios, clientes, NIT) ni datos personales de personas reales.
- ✅ Los ejemplos usan datos ficticios y valores de relleno como `***SECRETO***`.
- ✅ Si un secreto llega a subirse por error, se cambia de inmediato. Borrarlo del historial no basta.

---

## Datos personales (Ley 1581 de 2012)

- La plataforma guarda datos personales de clientes y empleados, así que aplica la ley de habeas data.
- Cada usuario acepta la política de tratamiento de datos y la autorización de tratamiento **antes** de que se guarden sus datos.
- Se guarda evidencia de cada aceptación: quién aceptó, qué versión del documento, cuándo y desde dónde.
- Los documentos legales no se editan: cada cambio es una versión nueva, que los usuarios deben aceptar otra vez (por confirmar). Mientras tanto, las versiones sin aceptar se informan en `GET /me` (`pendingPolicies`) sin bloquear a nadie.
- El texto de la política y quién responde por el tratamiento de los datos dentro de la empresa (por confirmar).

---

## Autenticación

- **Formas de entrar:** correo y contraseña, o cuenta de Google. Un usuario puede tener una o ambas.
- **Google:** la API valida el token de identidad (firma, emisor, audiencia, vencimiento y correo verificado) y nunca recibe la contraseña de Google.
  - La cuenta se vincula por el identificador fijo de Google, no por el correo: si el correo de Google cambia, la persona sigue entrando a la misma cuenta.
  - Si el correo ya tenía una cuenta sin activar, Google la activa y **se borra su contraseña**: así nadie que la haya registrado con un correo ajeno puede entrar después con la suya.
  - El bloqueo por contraseñas fallidas no impide entrar con Google; el límite por IP sí aplica.
- **Límites de peticiones** en el registro, los códigos y la API en general, por IP y por correo ([guidelines.md](../07-api/guidelines.md#límites)).
- **Contraseñas:** solo se guarda su hash, nunca el texto plano.
  - Largo: de **12 a 128 caracteres**. No se exigen mayúsculas, números ni símbolos: una frase larga es más fuerte y más fácil de recordar (NIST SP 800-63B). NIST pide 15 cuando la contraseña es el único factor y 8 con un segundo factor; como no hay 2FA (pospuesto), se eligieron 12 para no frustrar a quien escribe en el celular.
  - Algoritmo: **Argon2id** con 19 MiB de memoria, 2 iteraciones y paralelismo 1 (mínimo recomendado por OWASP).
  - En Spring: `Argon2PasswordEncoder` con esos parámetros a mano (el preset `defaultsForSpringSecurity_v5_8` usa solo 16 MiB), dentro de un `DelegatingPasswordEncoder` con `argon2` como predeterminado. Así el hash se guarda como `{argon2}...` y un cambio futuro de algoritmo migra a los usuarios al iniciar sesión.
- **Historial de contraseñas:** no se pueden reutilizar las **últimas 5**. No hay vencimiento forzado de la contraseña: solo se pide cambiarla si hay sospecha de que se filtró (NIST SP 800-63B).
- **Códigos de verificación** (activación de cuenta, cambio de contraseña, cambio de correo): solo se guarda su hash. Son de **6 dígitos**, vencen a los **15 minutos**, aceptan máximo **5 intentos** y sirven una sola vez. El tope de 5 intentos resiste la concurrencia: al validar un código, su fila se bloquea para escritura (`SELECT … FOR UPDATE`), de modo que varios intentos a la vez se cuentan uno por uno y no se puede agotar el espacio de 6 dígitos con peticiones en paralelo.
- **Sin pistas sobre las cuentas:** las rutas sin sesión responden lo mismo exista o no la cuenta, y hacen el mismo cálculo de Argon2 para que el tiempo tampoco lo delate. Nada sobre la contraseña de una cuenta se responde antes de validar el código.
- **Sesiones:** se guarda el identificador del token (`jti`), nunca el JWT completo. Una sesión se puede revocar (cierre de sesión, cambio de contraseña o acción del administrador).
  - Cada persona ve sus sesiones abiertas con un resumen del dispositivo y la IP sin el último bloque, y puede cerrarlas.
  - Una sesión cerrada deja de servir al momento: cada petición revisa que siga abierta (en memoria hasta 30 segundos) y el WebSocket de esa sesión se cierra con el código `4003`.
  - Cerrar otra sesión o todas las demás pide la contraseña otra vez (token de reautenticación de 2 minutos, propósito `sessions`). No existe una "sesión principal" que no se pueda cerrar ([ADR-006](../05-architecture/decisions/ADR-006-authentication.md)).
- **Cambios con la sesión abierta:** cambiar la contraseña o el correo pide la contraseña actual, y una equivocada cuenta para el bloqueo. Cada cambio avisa por correo: el de contraseña a la cuenta, el de correo al correo anterior.
- **Tokens de renovación:** tienen 256 bits al azar y se guardan con **SHA-256**, que basta para algo imposible de adivinar y permite buscarlo por su hash. Las contraseñas y los códigos de 6 dígitos, que sí se pueden adivinar, van con Argon2id.
- **Tokens:**

| Token | Duración |
|-------|----------|
| Token de acceso (JWT) | 15 minutos |
| Token de renovación | 7 días; cada uso genera uno nuevo y el anterior queda invalidado (rotación) |
| Máximo de una sesión | 30 días; después hay que volver a iniciar sesión |

  - Si se usa un token de renovación que ya fue reemplazado, se revoca la sesión completa (señal de robo).
  - Duraciones distintas por rol (por confirmar).
- **Firma del JWT:** **HS256** con una llave de al menos 256 bits, guardada en una variable de entorno. En el monolito la misma aplicación firma y verifica, así que no hace falta firma asimétrica.
- **Bloqueo por intentos fallidos:** se registran todos los intentos de inicio de sesión.
  - **Por cuenta:** 5 intentos fallidos en 15 minutos bloquean la cuenta durante 15 minutos.
  - **Por IP:** máximo 20 intentos en 15 minutos.
  - El bloqueo es temporal para que nadie pueda dejar bloqueado a otro usuario a propósito. Un administrador puede desbloquear antes.
  - Los intentos al confirmar la contraseña con la sesión abierta (reautenticación) cuentan igual. Si uno de ellos bloquea la cuenta, se cierra esa sesión, porque quizá la abrió otra persona, y el dueño recibe un aviso y un correo.

---

## Autorización

- Control de acceso por roles (RBAC). Un usuario puede tener **varios roles**.
- Roles iniciales: `admin`, `sales_advisor`, `billing`, `merchandiser`, `treasury`, `human_resources` y `customer`.
- `billing` (cartera, por confirmar en [Q-055](../15-project-control/open-questions.md#q-055)) revisa los clientes nuevos, los crea en el ERP y aprueba su registro, y descarga la lista de cambios para el ERP.
- **Un documento no revela nada:** al registrar su negocio, el cliente escribe su NIT o cédula y la plataforma no le devuelve ningún dato del ERP ni le dice si ese documento ya existe o ya tiene cuenta. El cruce lo hace el personal ([Q-017](../15-project-control/open-questions.md#q-017)).
- `treasury` (tesorería) solo ve las órdenes de compra aprobadas, las verifica con su código y descarga sus PDF. No crea, no firma y no anula.
- `human_resources` (recursos humanos) ve y gestiona las PQRSF, las postulaciones y los mensajes de contacto, y descarga sus archivos mientras existan (90 días). No ve compras, cotizaciones ni clientes.
- Cada rol se asigna solo a su tipo de usuario: los internos no pueden ser `customer` y los clientes no pueden tener roles internos.
- Siempre queda al menos una cuenta activa con `admin`: a la última no se le puede quitar ni se puede suspender o desactivar.
- Nadie cambia su propio estado: otro administrador debe hacerlo. Suspender o desactivar una cuenta cierra todas sus sesiones.
- **El primer administrador** (TD-021): el registro solo crea clientes. Al arrancar, si ningún administrador ha entrado nunca, el proceso `api` crea una cuenta interna activa con el rol `admin` y el correo de `DISTRIALDANA_BOOTSTRAP_ADMIN_EMAIL`, sin contraseña, y le envía un código para ponerla: así demuestra que el correo es suyo. Si ese correo ya es de una cuenta interna activa, solo le agrega el rol; uno de un cliente o una cuenta suspendida no se toca. Nunca recibe ni guarda una contraseña, y el registro de la aplicación no muestra el correo. Si el correo tenía un error, se corrige la variable y se reinicia.
- Un cambio de roles llega al token en la siguiente renovación, máximo 15 minutos después, como el cierre de sesión ([ADR-006](../05-architecture/decisions/ADR-006-authentication.md)).
- Los permisos se nombran `modulo.accion`, por ejemplo `order.approve`.
- Qué permisos tiene cada rol (por confirmar).

---

## Firma de órdenes de compra

- **No se guarda ninguna imagen de firma** ([ADR-015](../05-architecture/decisions/ADR-015-electronic-approval.md)). La firma es una aprobación electrónica: quién, cuándo, desde qué IP y la huella SHA-256 del contenido de cada orden.
- **Firmar exige la contraseña otra vez**, aunque haya sesión abierta. Una confirmación firma un lote de una o varias órdenes.
- Cada orden firmada lleva un **código de verificación** impreso en su PDF; con él se comprueba en la plataforma que la orden no cambió.
- Una orden firmada no se edita: si hace falta un cambio, se anula y se crea otra.

---

## Auditoría y registros

- Las acciones sensibles quedan en la auditoría: quién, qué, sobre qué registro, valor anterior, valor nuevo y cuándo. Ejemplos: cambio de precio, cambio de roles, cambio de estado de un usuario.
- Los logs nunca incluyen contraseñas, tokens, códigos de verificación ni datos personales completos.
- **Retención:** cuánto tiempo se guardan los datos de seguridad antes de borrarlos. El worker borra cada noche, a las 2:15 a. m., lo que ya cumplió su plazo, por tandas y con un candado para que dos workers no lo hagan a la vez ([maintenance.md](../13-operations/maintenance.md)).

| Dato | Retención | Por qué |
|------|-----------|---------|
| Intentos de inicio de sesión | 90 días | Alcanza para investigar un ataque o un reclamo reciente; guardarlo más es acumular IPs y correos sin uso |
| Sesiones y tokens vencidos o revocados | 30 días después de vencer o de cerrarse. Los tokens se borran con su sesión | Ya no sirven para entrar; se guardan un mes por si hay que revisar un acceso raro |
| Códigos de verificación usados o vencidos | 30 días | Igual que los tokens: ya no sirven y solo se guardan para revisión |
| Auditoría, historial de estados y aceptación de políticas | No se borran | Son la evidencia de quién hizo qué y de que cada usuario autorizó el tratamiento de sus datos (Ley 1581) |

---

## Pospuesto

- Autenticación en dos pasos (2FA).
- Cuentas de servicio y llaves de API para integraciones.

---

## Relación con otros documentos

- Modelo de datos del módulo Security: [01-security.dbml](../06-data/models/01-security.dbml).
- Manejo de incidentes de seguridad: [incident-management.md](../13-operations/incident-management.md) y, si hay datos personales, [Datos personales expuestos](../13-operations/incident-management.md#datos-personales-expuestos).
