# Pruebas de seguridad — Plataforma Distrialdana

> Qué se revisa en seguridad, con qué herramienta, en qué momento y qué hallazgo bloquea una versión. La meta es encontrar las vulnerabilidades en QA, antes de publicar.
>
> **Estado:** borrador. Las reglas que se prueban están en [security-rules.md](../00-governance/security-rules.md) y en los requisitos `RNF-SEG` y `RNF-PRI` de [non-functional.md](../04-requirements/non-functional.md).

---

## Capas de revisión

| Qué | Herramienta | Cuándo | Bloquea |
|-----|-------------|--------|---------|
| Secretos en el código | gitleaks | Cada PR | Siempre |
| Dependencias con vulnerabilidades conocidas | Dependabot y Trivy sobre los archivos del repositorio | Cada PR y semanal | Críticas y altas con arreglo disponible |
| Código propio | SpotBugs con FindSecBugs en el backend (plugin de Maven, corre en `./mvnw verify`); reglas de seguridad del linter en la web y la app (por confirmar cuáles) | Cada PR | Desde prioridad media en el backend |
| Imágenes de contenedor | Trivy | Merge a `main` | Críticas y altas con arreglo disponible |
| Permisos por rol y por recurso | Pruebas automáticas ([Matriz de permisos](#matriz-de-permisos)) | Cada PR | Siempre |
| Abuso de las reglas del negocio | Pruebas automáticas ([Casos de abuso](#casos-de-abuso)) | Cada PR | Siempre |
| La aplicación corriendo | OWASP ZAP ([Escaneo con ZAP](#escaneo-con-zap)) | QA, antes de cada tag | Según la severidad |
| Lista de verificación | OWASP ASVS ([ASVS](#asvs)) | Antes de la primera salida y en versiones grandes | Lo que falte del nivel exigido |

- El monorepo es privado: la revisión de dependencias propia de GitHub y CodeQL piden GitHub Advanced Security, que es de pago. Trivy y SpotBugs cubren lo mismo sin costo.
- **Contraseñas en las pruebas:** son inventadas y van en constantes; el JSON se arma con `%s`. Escritas dentro del JSON, GitGuardian las marca como un secreto filtrado.
- SpotBugs bloquea desde **prioridad media**: FindSecBugs marca como media fallas reales, como una inyección de comandos con un dato que llega de afuera, y bloquear solo las altas las dejaría pasar. Se comprobó con una clase de prueba al configurarlo.

---

## Matriz de permisos

`RNF-SEG-07` exige que **cada acción valide el permiso en el servidor**. Con 159 operaciones y 7 roles, no se puede probar a mano. Los contratos ya dicen quién puede hacer qué (`x-roles`), así que las pruebas se generan desde ellos.

### Por rol (función)

Por cada operación de los contratos de [07-api](../07-api/README.md):

| Quién llama | Resultado esperado |
|-------------|--------------------|
| Sin sesión, si la ruta no es pública | `401` |
| Un rol que está en `x-roles` | No es `401` ni `403` |
| Un rol que no está en `x-roles` | `403` |
| Un usuario bloqueado o con la sesión revocada | `401` |

- Una ruta nueva sin `x-roles` hace fallar la prueba: no se puede publicar una ruta sin decir quién la usa.
- **Pendiente para que se pueda generar:** hoy algunos `x-roles` son descripciones (`'coordinador de mercadeo'`, `'aprobador'`, `'quien elabora órdenes'`). Cuando se decida si son roles o permisos ([entities-and-rules.md](../02-domain/entities-and-rules.md#seguridad-security)), los contratos deben quedar solo con códigos de rol (por confirmar).

### Por recurso (de quién es)

El rol no basta: un cliente puede ver cotizaciones, pero **solo las suyas**. Esto no está en `x-roles`, así que se prueba aparte. Es el primer riesgo de la lista de OWASP para APIs (acceso a objetos de otro).

| Recurso | Prueba |
|---------|--------|
| Carrito, cotizaciones, pedidos y chat | Un cliente no ve ni cambia los de otro cliente, aunque adivine el id |
| Cotización tomada | Un asesor no pone precios ni cancela la de otro asesor |
| Pendientes de la agencia | Un asesor solo ve las solicitudes de su agencia |
| Ruta del día y planilla | Un mercaderista solo ve la suya |
| Mis sesiones, mis avisos, mi cuenta | Nadie ve ni cierra las de otro |
| Hojas de vida y soportes de PQRSF | Solo recursos humanos y administración; el enlace firmado vence (`RNF-PRI-04`) |
| Órdenes de compra | Tesorería solo ve las aprobadas; quien elabora solo anula las suyas pendientes |
| Tiempo real | No se puede suscribir a `/topic/quotes/{id}` de otro ni a los pendientes de otra agencia ([realtime.md](../07-api/realtime.md)) |

Los identificadores son UUID v7 ([ADR-005](../05-architecture/decisions/ADR-005-identifiers-uuidv7.md)) y difíciles de adivinar, pero eso no reemplaza la revisión del dueño: las pruebas usan ids reales de otro usuario.

---

## Casos de abuso

Pruebas automáticas de las reglas que protegen al negocio. Corren en cada PR.

| Caso | Qué se intenta | Resultado esperado | Requisito |
|------|----------------|--------------------|-----------|
| Acaparar el stock | Reservar sin cuenta vinculada, pasar el tope por presentación, abrir una tercera cotización | Bloqueado con `403` o `409` | `RNF-CON-05` |
| Órdenes falsas repetidas | Acumular cancelaciones por posible orden falsa | Al llegar al límite, las reservas quedan suspendidas | `HU-CUS-003` |
| Adivinar contraseñas | Muchos intentos a una cuenta y desde una IP | `423` y `429` con `Retry-After` | `RNF-SEG-05` |
| Ráfaga de contraseñas | Muchas contraseñas a la vez contra una cuenta | Solo 5 se revisan; el resto responde `423` | `RNF-SEG-05`, S-04 |
| Cambiar de dirección IPv6 | Intentos y registros desde muchas direcciones del mismo `/64` | Comparten el límite: `429` | `RNF-SEG-05`, `RNF-SEG-11`, S-09 |
| Robar una sesión | Reusar un token de renovación ya cambiado | Se revoca la sesión completa | `RNF-SEG-04` |
| Token manipulado | JWT con otra firma, con `alg: none`, vencido o de otra sesión | `401` | `RNF-SEG-03` |
| Firmar sin confirmar | Firmar sin token de reautenticación, con uno vencido o de otra sesión | `401` | `RNF-SEG-12` |
| Cambiar una orden firmada | Editar el contenido de una orden aprobada | Se rechaza; la verificación detecta el cambio | `RNF-SEG-12` |
| Archivo disfrazado | Un ejecutable con extensión `.pdf`, un ZIP, un archivo más grande que el límite | Rechazado por el tipo real y el tamaño | `HU-STO-001` |
| Formularios públicos | Envíos masivos de contacto y registro desde una IP | `429` y verificación contra bots | `RNF-SEG-10` |
| Averiguar correos | Registrarse o pedir recuperación con un correo que existe y con uno que no | Misma respuesta en los dos casos | [authentication.md](../07-api/authentication.md) |
| CSRF en la renovación | Llamar a `/auth/refresh` sin `X-Requested-With` o desde otro origen | Rechazado | [authentication.md](../07-api/authentication.md) |
| Repetir una acción | Confirmar dos veces la misma cotización, firmar dos veces el mismo lote | Un solo efecto; la segunda vez `409` o `412` | [guidelines.md](../07-api/guidelines.md#acciones-que-no-se-deben-repetir) |
| Datos sensibles en registros | Un flujo completo de registro, inicio de sesión y firma | Ningún registro tiene contraseñas, tokens ni códigos | `RNF-PRI-03` |

---

## Escaneo con ZAP

**OWASP ZAP** ataca la plataforma corriendo en QA, como lo haría alguien de afuera.

| Escaneo | Qué hace | Cuándo |
|---------|----------|--------|
| Base (pasivo) | Recorre la web y la API y revisa respuestas: encabezados de seguridad, cookies, información que se filtra | Antes de cada tag |
| De la API (activo) | Importa los contratos OpenAPI de 07-api y prueba cada ruta con ataques: inyección, entradas inválidas, errores que revelan detalles | Antes de versiones grandes (`X` o `Y` del tag) y antes de la primera salida |
| Completo con sesión | Lo mismo, con un usuario de cada rol, para llegar a las rutas que piden sesión | Antes de la primera salida y una vez por trimestre (por confirmar) |

Además se revisa en la configuración de Caddy:

| Encabezado | Valor esperado |
|------------|----------------|
| `Strict-Transport-Security` | Activo, con un año o más |
| `Content-Security-Policy` | Sin `unsafe-inline` en scripts (por confirmar con la web). `frame-src https://www.google.com` para los mapas de Contacto |
| `X-Content-Type-Options` | `nosniff` |
| `Referrer-Policy` | `strict-origin-when-cross-origin` o más estricto |
| Cookies de sesión | `HttpOnly`, `Secure`, `SameSite=Strict` |

Y que la IP del visitante llegue bien ([guidelines.md](../07-api/guidelines.md#de-dónde-sale-la-ip)): `trusted_proxies` solo con los rangos de Cloudflare, `client_ip_headers CF-Connecting-IP` y `header_up X-Forwarded-For {client_ip}` hacia la API. En QA, una petición con un `X-Forwarded-For` inventado no cambia la IP que registra la API.

---

## Qué bloquea una versión

| Severidad del hallazgo | Qué pasa |
|------------------------|----------|
| **Crítica o alta** | **Bloquea.** No se pone el tag hasta arreglarla y volver a probar |
| **Media** | No bloquea si queda **escrito por qué** se acepta y cuándo se arregla. Sin justificación, bloquea |
| **Baja o informativa** | Se anota y se agrupa para una versión siguiente |
| Falso positivo | Se marca como tal en la configuración de ZAP, Trivy o SpotBugs, con el motivo, para que no vuelva a aparecer |

### Falsos positivos marcados

| Herramienta | Qué se marcó | Motivo | Dónde |
|-------------|--------------|--------|-------|
| SpotBugs | `EI_EXPOSE_REP` y `EI_EXPOSE_REP2` en los campos `ipAddress` de tipo `InetAddress` | `InetAddress` no tiene métodos para cambiarlo, así que devolverlo o recibirlo no expone nada. SpotBugs no lo conoce como inmutable | `backend/spotbugs-exclude.xml` del monorepo |

Ningún hallazgo crítico o alto se acepta "por ahora", ni siquiera con justificación.

---

## ASVS

**OWASP ASVS 5.0** es la lista de verificación de seguridad para aplicaciones web. Se usa como checklist, no como herramienta:

| Parte de la plataforma | Nivel exigido |
|------------------------|:-------------:|
| Toda la plataforma | 1 |
| Autenticación, sesiones y recuperación de contraseña | 2 |
| Firma de órdenes de compra y verificación | 2 |
| Datos personales (PQRSF, postulaciones, hojas de vida) | 2 |

- La primera revisión completa se hace antes de la primera salida a producción. Después, en cada versión grande, solo lo que cambió.
- El resultado (cada punto cumple, no cumple o no aplica) queda en el registro de QA ([qa-gate.md](./qa-gate.md#registro-de-qa)).

---

## Si se encuentra algo en producción

1. Se reproduce en QA y se escribe la prueba que lo detecta (debe fallar).
2. Se arregla con un PR y sale como versión de parche (`vX.Y.Z+1`).
3. Si hubo datos expuestos, se sigue [Datos personales expuestos](../13-operations/incident-management.md#datos-personales-expuestos) y la ley de protección de datos ([security-rules.md](../00-governance/security-rules.md)).
