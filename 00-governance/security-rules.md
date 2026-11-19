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
- Los documentos legales no se editan: cada cambio es una versión nueva, que los usuarios deben aceptar otra vez (por confirmar).
- El texto de la política y quién responde por el tratamiento de los datos dentro de la empresa (por confirmar).

---

## Autenticación

- **Formas de entrar:** correo y contraseña, o cuenta de Google. Un usuario puede tener una o ambas.
- **Contraseñas:** solo se guarda su hash, nunca el texto plano. El algoritmo de hash (por confirmar).
- **Historial de contraseñas:** no se puede reutilizar una contraseña reciente. Cuántas se recuerdan (por confirmar).
- **Códigos de verificación** (activación de cuenta, cambio de contraseña, cambio de correo): solo se guarda su hash. Tienen vencimiento, límite de intentos y sirven una sola vez.
- **Sesiones:** se guarda el identificador del token (`jti`), nunca el JWT completo. Una sesión se puede revocar (cierre de sesión, cambio de contraseña o acción del administrador).
- **Tokens de renovación:** solo se guarda su hash. Cada uso genera uno nuevo y el anterior queda invalidado (rotación).
- **Bloqueo por intentos fallidos:** se registran todos los intentos de inicio de sesión. Después de varios fallos seguidos, la cuenta se bloquea por un tiempo. Número de intentos y duración del bloqueo (por confirmar).
- **Duración de los tokens** y algoritmo de firma del JWT (por confirmar).

---

## Autorización

- Control de acceso por roles (RBAC). Un usuario puede tener **varios roles**.
- Roles iniciales: `admin`, `sales_advisor`, `billing`, `merchandiser` y `customer`.
- Los permisos se nombran `modulo.accion`, por ejemplo `order.approve`.
- Qué permisos tiene cada rol (por confirmar).

---

## Auditoría y registros

- Las acciones sensibles quedan en la auditoría: quién, qué, sobre qué registro, valor anterior, valor nuevo y cuándo. Ejemplos: cambio de precio, cambio de roles, cambio de estado de un usuario.
- Los logs nunca incluyen contraseñas, tokens, códigos de verificación ni datos personales completos.
- Retención de los datos de seguridad (valores sugeridos, por confirmar):

| Dato | Retención |
|------|-----------|
| Intentos de inicio de sesión | 90 días |
| Sesiones y tokens vencidos o revocados | 30 días después de vencer |
| Códigos de verificación usados o vencidos | 30 días |
| Auditoría, historial de estados y aceptación de políticas | No se borran (son evidencia) |

---

## Pospuesto

- Autenticación en dos pasos (2FA).
- Cuentas de servicio y llaves de API para integraciones.

---

## Relación con otros documentos

- Modelo de datos del módulo Security: va en la carpeta de datos del SDD (por confirmar).
- Manejo de incidentes de seguridad (por confirmar).
