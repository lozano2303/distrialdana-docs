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

---

## Alternativas evaluadas

| Alternativa | A favor | En contra | Por qué no |
|-------------|---------|-----------|------------|
| JWT HS256 + renovación rotativa | Simple; revocable; sin consulta en cada petición | Hay que cuidar la llave | — (elegida) |
| JWT RS256 o ES256 | Otros sistemas pueden verificar sin la llave privada | Más complejo | Ningún sistema externo necesita verificar los tokens |
| HS512 | Firma más larga | Ninguna ventaja práctica con una llave de 256 bits | Innecesario |
| Sesiones de servidor con cookie | Revocación inmediata | Estado en el servidor para todo | No encaja con el tiempo real y la app |

Pospuestos: autenticación en dos pasos (2FA) y cuentas de servicio con llaves de API. Descartados por sobreingeniería: jerarquía de roles y control de acceso por atributos.

---

## Consecuencias

**Positivas:**
- Las reglas de seguridad quedan medibles (`RNF-SEG-01` a `RNF-SEG-05`).

**Negativas o costos:**
- Un token de acceso robado sirve hasta 15 minutos.

**Documentos afectados:**
- [security-rules.md](../../00-governance/security-rules.md)
- Modelo de datos de Security (`06-data`).
