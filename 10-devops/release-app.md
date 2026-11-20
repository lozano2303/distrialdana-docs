# Publicar la app de campo — Plataforma Distrialdana

> Cómo se construye, se reparte y se actualiza la app de Expo que usan los asesores y los mercaderistas.
>
> **Sale de:** [ADR-013](../05-architecture/decisions/ADR-013-frontend.md), [ADR-009](../05-architecture/decisions/ADR-009-offline-catalog.md) y [deployment.md](../05-architecture/deployment.md).
>
> **Estado:** borrador. Supone tablets Android (por confirmar con la gerencia: si son iPad, hace falta el Apple Developer Program).

---

## Dos formas de llegar a la tablet

| Forma | Qué lleva | Cuándo | Cómo llega |
|-------|-----------|--------|------------|
| **APK nuevo** (EAS Build) | La app completa, incluida la parte nativa | Cambia algo nativo: una librería con código nativo, permisos, el ícono, la versión de Expo | Se descarga e instala el APK desde un enlace; sin tienda |
| **Actualización** (EAS Update) | Solo el JavaScript y las imágenes | Cualquier otro cambio: pantallas, textos, reglas | La app la descarga sola al abrir y la aplica al siguiente inicio |

La mayoría de las versiones son **actualizaciones**: no hay que reinstalar nada en las tablets.

### Cómo se sabe cuál toca

Con la política de versión `fingerprint`, Expo calcula una huella de la parte nativa. Si la huella no cambió, basta una actualización. Si cambió, hace falta un APK nuevo, y la actualización **no** llega a las tablets con el APK viejo, así que no hay riesgo de que una tablet reciba código que su parte nativa no soporta.

---

## Perfiles y canales

| Perfil de EAS Build | Para qué | Salida | Canal de EAS Update |
|---------------------|----------|--------|---------------------|
| `development` | Desarrollar con recarga en vivo | APK de desarrollo | — |
| `preview` | QA: probar la app contra el ambiente de QA | APK de distribución interna | `preview` |
| `production` | Las tablets del personal | APK firmado | `production` |

```json
{
  "build": {
    "development": { "developmentClient": true, "distribution": "internal" },
    "preview": { "distribution": "internal", "channel": "preview", "android": { "buildType": "apk" } },
    "production": { "channel": "production", "android": { "buildType": "apk" } }
  }
}
```

- La llave de firma del APK la guarda EAS. Si se pierde, las tablets no aceptan el APK nuevo como actualización y hay que desinstalar e instalar.
- La URL de la API de cada canal va en las variables de entorno de EAS, no en el código.

---

## Flujo con el resto de la plataforma

Sigue el mismo flujo de `main` y tags del monorepo ([ci-cd.md](./ci-cd.md)).

| Momento | Qué pasa con la app |
|---------|---------------------|
| PR que toca `app/` | Lint, tipos, pruebas y `expo-doctor` ([ci-cd.md](./ci-cd.md#pipeline-de-pull-request)) |
| Merge a `main` | Se publica una actualización en el canal `preview`. Si cambió la huella nativa, se construye un APK `preview` |
| QA | Se prueba con una tablet o un emulador en el canal `preview`, contra QA local. Incluye el catálogo sin internet: descargar, apagar la red y navegar |
| Tag `vX.Y.Z` aprobado | Se publica la actualización en `production`, o se construye el APK `production` si cambió la parte nativa |

- La API y la app deben poder convivir con la versión anterior de la otra: un cambio que rompe el contrato necesita primero la API compatible con las dos versiones de la app ([guidelines.md](../07-api/guidelines.md#versiones)).
- Si una actualización sale mal, se vuelve a publicar la anterior en el canal `production` (`eas update:rollback`).

---

## Repartir un APK nuevo

1. EAS Build entrega un enlace de descarga.
2. En cada tablet se abre el enlace, se descarga y se instala. La primera vez, Android pide permitir instalar desde esa fuente.
3. Se revisa en la pantalla "Acerca de" de la app que quedó la versión nueva.

| Pendiente | Estado |
|-----------|--------|
| Cuántas tablets hay y quién las actualiza | Por confirmar |
| Si se usa un administrador de dispositivos (MDM) para instalar el APK en todas a la vez | Por confirmar |
| Si las tablets son iPad: cuenta de Apple Developer (99 dólares al año) y distribución por TestFlight o ad hoc | Por confirmar con la gerencia |
