# Estrategia de migraciones — Plataforma Distrialdana

> Cómo se crea y se cambia el esquema de la base de datos, desde la primera versión hasta los cambios con datos en producción.
>
> **Estado:** borrador. Sigue las [convenciones de modelado](./modeling-conventions.md) y los modelos de [models/](./models/).

---

## Herramienta

| Pieza | Elección |
|-------|----------|
| Migraciones | **Flyway**, con el módulo de PostgreSQL (`flyway-database-postgresql`) |
| Formato | Scripts SQL de PostgreSQL. La primera versión se **genera desde los DBML**; no se genera desde las entidades de JPA |
| Integración | Con Spring Boot, pero **no se ejecuta al arrancar la aplicación** (ver abajo) |

Los DBML de [models/](./models/) son el **diseño**; las migraciones son lo que de verdad existe. Todo cambio de una tabla actualiza los dos en el mismo cambio.

### De dónde sale el SQL

| Momento | Cómo |
|---------|------|
| **Primera versión** | Cada DBML se convierte a SQL de PostgreSQL con la herramienta oficial de DBML (`dbml2sql --postgres`). Ese SQL es la primera migración de cada módulo: trae schemas, enums, tablas, llaves, índices y restricciones `CHECK` |
| **Lo que DBML no expresa** | Se agrega en la misma migración, a mano: los índices parciales (`WHERE …`), los índices de búsqueda (GIN con `pg_trgm` y `unaccent`) y los permisos. Cada uno ya está anotado en la nota de su tabla en el DBML |
| **Cambios posteriores** | Migraciones pequeñas. Se actualiza el DBML y se escribe la migración, o se genera de nuevo el SQL del DBML y se toma solo la diferencia |
| **Comprobar que no se separan** | Generar el SQL desde los DBML y compararlo con la base que dejan las migraciones. Si difieren, uno de los dos quedó desactualizado |

**Por qué no desde JPA:** los modelos usan índices parciales, restricciones `CHECK`, `citext`, `pg_trgm` y enums con schema. Generar el esquema desde las entidades no los produce bien y esconde lo que de verdad llega a la base.

---

## Quién ejecuta las migraciones

Hay dos usuarios de base de datos ([modeling-conventions.md](./modeling-conventions.md#usuarios-de-base-de-datos)):

| Usuario | Puede | Se usa en |
|---------|-------|-----------|
| De migraciones | Crear, cambiar y borrar tablas; es dueño de los schemas | Solo en el paso de migración del despliegue |
| De la aplicación | Leer y escribir datos en todos los schemas; usar las secuencias | La API, el tiempo real y el worker |

- Las migraciones corren en un **contenedor aparte**, una sola vez por despliegue, **antes** de levantar la API, el tiempo real y el worker. Ese contenedor es el único que conoce la contraseña del usuario de migraciones.
- La aplicación arranca con Flyway desactivado. Si corriera las migraciones al arrancar, necesitaría las credenciales de migraciones, y se perdería la separación. Además, con varias copias de la API, todas intentarían migrar a la vez.
- Los permisos del usuario de la aplicación se dan con privilegios por defecto (`ALTER DEFAULT PRIVILEGES`). Así, cada tabla nueva queda disponible para la aplicación sin una migración extra.
- Esos privilegios incluyen `UPDATE` y `DELETE` en todas las tablas. Por eso las tablas de evidencia se protegen con un trigger y no con permisos ([modeling-conventions.md](./modeling-conventions.md)). Una tabla nueva de evidencia lleva el suyo en la misma migración que la crea.
- Las contraseñas de los dos usuarios van en variables de entorno, fuera del repositorio (`RNF-SEG-08`).

---

## Organización de los scripts

- **Una carpeta por módulo**, todas leídas por Flyway: `db/migration/security`, `db/migration/catalog`…
- **Un solo historial** de migraciones para toda la base (la tabla de historial de Flyway).
- **Nombre:** `V[fecha y hora]__[módulo]_[qué hace].sql`, en inglés y en `snake_case`.
  Ejemplo: `V202611201030__security_create_app_user.sql`.
  La fecha y hora como versión evita que dos ramas choquen con el mismo número.
- **Una migración hace un solo cambio** con sentido propio: crear una tabla, agregar una columna, cargar un catálogo.

### Orden de la primera versión

1. Extensiones: `citext`, `pg_trgm` y `unaccent`. `uuidv7()` ya viene en PostgreSQL 18.
2. Los once schemas.
3. Los módulos en el orden de [models/](./README.md#modelos-por-módulo): `security`, `storage`, `notifications`, `locations`, `catalog`, `customers`, `quotes`, `merchandising`, `purchasing`, `customer_service`, `erp_integration`.

Como no hay llaves foráneas entre módulos, el orden entre módulos no rompe nada; dentro de un módulo, cada tabla va después de las que referencia.

---

## Datos iniciales

| Qué | Cómo se carga | Ejemplos |
|-----|---------------|----------|
| Catálogos técnicos y de negocio | Migración versionada, igual que una tabla | Estados, roles, permisos, categorías de archivos, tipos de aviso, formas de pago, estados de PQRSF |
| Datos públicos | Migración versionada | Departamentos y municipios del DANE |
| Datos reales de la empresa | **Nunca en una migración del repositorio** | Agencias, correo de tesorería, proveedores, usuarios. Se cargan desde el panel de administración o con un archivo privado fuera del repositorio (por confirmar cuál) |
| Datos ficticios para desarrollo | Carpeta aparte (`db/seed`) que Flyway solo lee en `local` y `qa` | Clientes, productos y cotizaciones de ejemplo |

- Los datos ficticios nunca llegan a pruebas de carga ni a producción por error: la carpeta solo se activa con el perfil de desarrollo.
- Un catálogo que la gerencia puede ajustar (estados del pedido, por ejemplo) se cambia con una migración nueva, nunca editando la que lo cargó.

---

## Reglas para cambiar el esquema

1. **Una migración aplicada no se edita.** Flyway guarda su huella y se niega a seguir si cambió. Para corregir, se escribe una migración nueva.
2. **No se deshace hacia atrás.** No se usan migraciones de deshacer: un error se corrige con otra migración hacia adelante.
3. **Antes de cada despliegue con migraciones, se respalda la base.** Si algo sale mal, se restaura el respaldo: pgBackRest a Cloudflare R2 ([backup-and-recovery.md](../13-operations/backup-and-recovery.md)).
4. **Cambios que rompen, en dos pasos** (expandir y contraer). Nunca en un solo despliegue:

| Cambio | Paso 1 (despliegue A) | Paso 2 (despliegue B, cuando el código ya no usa lo viejo) |
|--------|-----------------------|-------------------------------------------------------------|
| Renombrar una columna | Agregar la nueva, copiar los datos, el código escribe en las dos | Quitar la vieja |
| Volver obligatoria una columna | Agregarla con valor por defecto o llenarla | Agregar `not null` |
| Quitar una tabla o columna | El código deja de usarla | Borrarla |
| Cambiar el tipo de una columna | Columna nueva con el tipo nuevo y copia de datos | Quitar la vieja |

5. **Índices sobre tablas grandes:** `CREATE INDEX CONCURRENTLY`, en su propia migración y fuera de una transacción, para no bloquear la tabla.
6. **Valores nuevos de un enum:** `ALTER TYPE … ADD VALUE` en su propia migración. Quitar un valor no se puede de forma directa: por eso los enums solo se usan en listas estables ([modeling-conventions.md](./modeling-conventions.md#estados-y-valores-fijos)).
7. **Datos grandes:** mover o corregir muchas filas se hace por lotes, en el worker, no dentro de una migración que bloquee la tabla.

---

## Cómo se prueban

- Las pruebas automáticas levantan un PostgreSQL 18 vacío y corren **todas** las migraciones desde cero. Si una falla, no se despliega.
- Antes de producción, las migraciones corren en el entorno local que simula producción ([deployment.md](../05-architecture/deployment.md#entornos)), con datos ficticios.
- Se valida que el historial de Flyway coincida con los scripts del código antes de migrar.

---

## Por confirmar

- Dónde viven los datos reales iniciales (agencias, usuarios, proveedores): panel de administración o archivo privado.
