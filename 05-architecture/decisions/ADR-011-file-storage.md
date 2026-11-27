# ADR-011 — Archivos en almacenamiento de objetos compatible con S3

- **Fecha:** 2026-11-20 (actualizada el 2026-11-27: RustFS en lugar de MinIO)
- **Estado:** Aceptada
- **Autor:** Cristofer Lozano

---

## Contexto

La plataforma guarda imágenes del catálogo, soportes de PQRSF, hojas de vida y firmas. Cada cambio de un archivo debe quedar versionado y en un registro de cambios para auditoría (`HU-STO-001`, `RNF-AUD-02`). Además, el catálogo sin internet necesita saber qué archivos cambiaron desde la última descarga ([ADR-009](./ADR-009-offline-catalog.md)).

---

## Decisión

**Decidimos:**
- Los **archivos** van a un almacenamiento de objetos **compatible con S3**.
- Los **datos de cada archivo** (versiones, huella SHA-256, tamaño, quién lo subió y el registro de cambios) van en PostgreSQL, en el módulo `storage`.
- Cada versión se guarda aparte; reemplazar un archivo no borra la versión anterior.
- El módulo `storage` responde qué archivos cambiaron desde una fecha, con su huella. Con eso la app descarga solo lo nuevo.
- Las imágenes del catálogo se pueden ver sin sesión; las hojas de vida y los soportes de PQRSF solo con permiso (`RNF-PRI-04`).

### Tipos de archivo

| Archivo | Quién lo sube | Formato |
|---------|---------------|---------|
| Imágenes del catálogo | Solo personal autorizado | **WebP** |
| Firmas de órdenes de compra | El aprobador | Imagen generada por la plataforma |
| Hojas de vida | Usuario con cuenta, desde "Trabaje con nosotros" | PDF |
| Soportes de PQRSF | Usuario con cuenta, desde el formulario de PQRSF | PDF, JPG o PNG. **No se aceptan ZIP**, porque no se pueden revisar sin abrirlos |

- Como solo el personal sube imágenes del catálogo, no hace falta revisar su contenido.
- Las hojas de vida y los soportes los sube **cualquier usuario con cuenta y correo verificado**, con un límite de envíos (`RNF-SEG-09`). Aun así, se valida el tipo real del archivo (no solo la extensión) y su tamaño, y nunca se ejecutan ni se muestran como página.
- Tamaños máximos (TD-013): imágenes del catálogo, 2 MB; hojas de vida, soportes de PQRSF y PDF de órdenes, 5 MB; reportes del ERP, 20 MB. Ninguna subida pasa de 20 MB.

**Por qué:** el almacenamiento de objetos está hecho para imágenes y documentos y no hace crecer la base de datos. "Compatible con S3" deja cambiar de servidor (uno propio o un servicio en la nube) sin cambiar el código.

**Proveedor:** **RustFS** en el mismo VPS ([ADR-014](./ADR-014-infrastructure.md)), con copia diaria en Cloudflare R2 ([backup-and-recovery.md](../../13-operations/backup-and-recovery.md)). El mismo contenedor corre en local y en las pruebas automáticas. El backend le habla con el SDK de AWS para Java v2. Ver [Actualización: RustFS en lugar de MinIO](#actualización-rustfs-en-lugar-de-minio).

---

## Alternativas evaluadas

| Alternativa | A favor | En contra | Por qué no |
|-------------|---------|-----------|------------|
| Almacenamiento de objetos S3 + datos en PostgreSQL | Hecho para archivos; proveedor intercambiable; auditoría en la base | Un servicio más que operar | — (elegida) |
| Disco del servidor | Nada extra | Se pierde al cambiar de servidor; difícil de respaldar | Frágil |
| Archivos dentro de PostgreSQL | Todo en un lugar | La base y los respaldos crecen mucho | No escala con las imágenes |

---

## Consecuencias

**Positivas:**
- La huella permite saber si un archivo cambió sin descargarlo.

**Negativas o costos:**
- Guardar versiones ocupa espacio. Por eso, el **archivo** de una versión vieja de una imagen del catálogo se borra **45 días** después de ser reemplazado (valor configurable). El **registro** de esa versión (quién la subió, cuándo y su huella) se conserva siempre, para la auditoría.
- El **archivo** de una hoja de vida o de un soporte de PQRSF se borra **90 días** después de recibido (valor configurable), para no guardar datos personales más tiempo del necesario (Ley 1581). Queda el **registro** de la postulación o la PQRSF en la base de datos, que se puede consultar desde el panel de recursos humanos o de administración.
- Qué datos personales se conservan en ese registro después de borrar el archivo lo define la política de tratamiento de datos (por confirmar con la empresa).

**Documentos afectados:**
- Modelo de datos de `storage` (`06-data`).
- `infra/compose.yaml`, `10-devops` y `13-operations`: RustFS en lugar de MinIO.

---

## Actualización: RustFS en lugar de MinIO

- **Fecha:** 2026-11-27

**Qué pasó:** MinIO dejó de publicar su imagen gratis en Docker Hub y archivó su repositorio. Seguir con MinIO obligaba a compilarlo o a usar la imagen de un tercero.

**Decidimos:** usar **RustFS** (`rustfs/rustfs`), compatible con S3 y con licencia Apache 2.0, en local, en las pruebas y en el VPS. Su versión 1.0 es estable desde septiembre de 2026. El código no cambia, porque solo habla S3.

| Alternativa | A favor | En contra | Por qué no |
|-------------|---------|-----------|------------|
| RustFS | Se usa como MinIO (consola, llaves por variables); Apache 2.0; imagen oficial con versiones frecuentes; ya se usó en TuEvento | Proyecto joven: algunas funciones siguen en vista previa | — (elegida) |
| Garage | Muy liviano | Licencia AGPL; se configura distinto | Más trabajo de operación |
| SeaweedFS | Maduro, Apache 2.0 | Más piezas y más memoria | Pesado para un VPS pequeño |
| Cloudflare R2 directo | No gasta memoria del VPS | Depende de los costos ([Q-007](../../15-project-control/open-questions.md#q-007)) y saca los documentos privados del VPS | Se queda para los respaldos |
| Una copia de MinIO de un tercero | Nada cambia | Depende de quien la mantenga | Riesgo de seguridad |

**Cómo quedó:**
- Dos buckets: `distrialdana-public` para las imágenes del catálogo, con lectura para todos y caché sin vencimiento (la llave lleva la huella), y `distrialdana-private` para los documentos, que solo se abre con enlaces firmados de 5 minutos.
- La API crea los buckets y la política del público la primera vez que los usa.
- El modelo de datos decía "disco local en desarrollo y pruebas": ya no, porque con el mismo RustFS en todas partes no queda un camino que solo se prueba en producción.

