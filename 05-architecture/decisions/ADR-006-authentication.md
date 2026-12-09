# ADR-006 — Autenticación con JWT, tokens de renovación y Google

- **Fecha:** 2026-11-19
- **Estado:** Aceptada
- **Autor:** Cristofer Lozano

---

## Contexto

La plataforma tiene usuarios internos (asesores, mercaderistas, compras, administración) y clientes. El catálogo es público, pero cotizar y todo lo demás exige saber quién es el usuario. Hay que poder cerrar sesiones a distancia, por ejemplo al cambiar la contraseña.

---

## Decisión

**Decidimos:**
- **Token de acceso:** JWT firmado con **HS256**, llave de 256 bits o más, de **15 minutos**.
- **Token de renovación:** de **7 días**, que **rota** en cada uso; sesión máxima de **30 días**. Si se usa un token ya reemplazado, se revoca la sesión.
- **Sesiones:** se guarda el `jti` del JWT, no el token, para poder revocarlas.
- **Contraseñas:** hash **Argon2id** (19 MiB, 2 iteraciones, paralelismo 1).
- **Google:** inicio de sesión con Google como alternativa a la contraseña.
- **Autorización:** roles y permisos, con varios roles por usuario.

El detalle está en [security-rules.md](../../00-governance/security-rules.md).

**Por qué:** en un monolito la misma aplicación firma y verifica los tokens, así que una llave simétrica (HS256) basta; HS512 no aporta nada útil aquí. Los tokens cortos con renovación rotativa permiten revocar el acceso rápido sin consultar la base de datos en cada petición.

### Actualización (2026-12-07): una sesión cerrada deja de servir al momento

En las pruebas de punta a punta se vio el costo de la decisión original: al cerrar una sesión desde otro dispositivo, la pestaña cerrada seguía funcionando hasta 15 minutos y no se enteraba de nada. Si quien la usa es un intruso, son 15 minutos de daño después de que el dueño reaccionó. Se cambia así:

- **El servidor revisa la sesión en cada petición.** Además de la firma y la fecha, el token de acceso se rechaza (`401`) si su sesión (`jti`) está cerrada. Para no ir a la base de datos en cada petición, el resultado se guarda en memoria (Caffeine) hasta **30 segundos**, y al cerrar una sesión se borra de esa memoria apenas se confirma la transacción. En el mismo proceso el efecto es inmediato; en otra instancia, máximo 30 segundos. Lo mismo aplica al `CONNECT` del WebSocket.
- **El aviso llega en vivo.** Al cerrar una sesión se avisa al proceso de tiempo real ([ADR-016](./ADR-016-realtime-event-delivery.md)), que cierra la conexión de esa sesión con el código `4003` ("La sesión se cerró"), o `4004` si fue porque la cuenta se suspendió o se desactivó. La web borra sus tokens y lleva a iniciar sesión con el aviso.
- **Cerrar sesiones pide la contraseña.** Cerrar otra sesión o todas las demás exige un token de reautenticación con el propósito `sessions`, igual que la firma de órdenes de compra ([ADR-015](./ADR-015-electronic-approval.md)): así, quien entró con una contraseña robada no echa al dueño de sus otras sesiones sin saberla. Cerrar la sesión propia no la pide. Las cuentas que solo entran con Google no tienen contraseña que pedir: por ahora cierran sin ella (por confirmar si vuelven a entrar con Google).
- **No hay "sesión principal".** Se evaluó que la primera sesión no se pudiera cerrar desde las demás. Se descarta: el privilegio queda en el aparato, no en la persona, y quien tome ese equipo se queda con la cuenta sin que el dueño pueda echarlo; además, la sesión vence a los 30 días. La raíz de la confianza es el correo, y por ahí va lo siguiente.
- **Siguiente entrega: "No fui yo".** Correos de aviso al entrar desde un dispositivo nuevo, al cambiar la contraseña y al cambiar el correo, con un enlace que cierra todas las sesiones y, en el cambio de correo, lo devuelve al anterior. Cambiar el correo pedirá también un código en el correo anterior. La autenticación en dos pasos sigue pospuesta, primero para las cuentas internas.

---

## Alternativas evaluadas

| Alternativa | A favor | En contra | Por qué no |
|-------------|---------|-----------|------------|
| JWT HS256 + renovación rotativa | Simple; revocable | Hay que cuidar la llave | — (elegida) |
| "Sesión principal" que las demás no pueden cerrar | El primer equipo nunca pierde el acceso | El privilegio es del aparato: quien lo tome se queda con la cuenta | Ver la actualización del 2026-12-07 |
| JWT RS256 o ES256 | Otros sistemas pueden verificar sin la llave privada | Más complejo | Ningún sistema externo necesita verificar los tokens |
| HS512 | Firma más larga | Ninguna ventaja práctica con una llave de 256 bits | Innecesario |
| Sesiones de servidor con cookie | Revocación inmediata | Estado en el servidor para todo | No encaja con el tiempo real y la app |

Pospuestos: autenticación en dos pasos (2FA) y cuentas de servicio con llaves de API. Descartados por sobreingeniería: jerarquía de roles y control de acceso por atributos.

---

## Consecuencias

**Positivas:**
- Las reglas de seguridad quedan medibles (`RNF-SEG-01` a `RNF-SEG-05`).

**Negativas o costos:**
- ~~Un token de acceso robado sirve hasta 15 minutos.~~ Desde el 2026-12-07 deja de servir al cerrar su sesión (máximo 30 segundos en otra instancia).
- Cada petición con sesión depende de una consulta guardada en memoria por 30 segundos.
- Cerrar otras sesiones pide la contraseña otra vez.

**Documentos afectados:**
- [security-rules.md](../../00-governance/security-rules.md)
- Modelo de datos de Security (`06-data`).
- [authentication.md](../../07-api/authentication.md), [realtime.md](../../07-api/realtime.md) y el contrato `01-security.yaml`.
