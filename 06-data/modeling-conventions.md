# Convenciones de modelado — Plataforma Distrialdana

> Las reglas que siguen todos los modelos de `models/`. Si un modelo se sale de una regla, lo explica en su nota.
>
> **Estado:** borrador. Desarrolla lo que ya deciden el [ADR-004](../05-architecture/decisions/ADR-004-postgresql-18.md), el [ADR-005](../05-architecture/decisions/ADR-005-identifiers-uuidv7.md) y el [ADR-008](../05-architecture/decisions/ADR-008-language.md).

---

## Organización por módulo

| Regla | Detalle |
|-------|---------|
| Un schema por módulo | Las tablas de cada módulo van en un schema de PostgreSQL con el nombre del módulo: `security`, `catalog`, `quotes`… Así se ve a simple vista de quién es cada tabla (`RNF-MAN-01`) |
| Sin llaves foráneas entre módulos | Una tabla puede guardar el identificador de algo de otro módulo (por ejemplo, el `app_user_id` del cliente en una cotización), pero sin llave foránea. Lleva su índice y una nota que diga de qué módulo viene. Dentro de un mismo módulo, las llaves foráneas sí son obligatorias |
| Usuarios de base de datos | Ver [Usuarios de base de datos](#usuarios-de-base-de-datos) (TD-006) |

---

## Nombres

| Elemento | Regla | Ejemplo |
|----------|-------|---------|
| Idioma | Inglés, en `snake_case` ([ADR-008](../05-architecture/decisions/ADR-008-language.md)) | `quote_item` |
| Tablas | En singular | `product`, no `products` |
| Palabras reservadas | Se evitan con un prefijo | `app_user`, porque `user` es reservada |
| Llave primaria | `[tabla]_id` | `quote_id` |
| Llave foránea | El mismo nombre de la llave a la que apunta | `quote_id` en `quote_item` |
| Dos llaves a la misma tabla | Nombre que diga el papel | `changed_by`, `assigned_by` |
| Fechas con hora | Terminan en `_at` | `created_at`, `expires_at` |
| Fechas sin hora | Terminan en `_on` | `visit_on` |
| Verdadero o falso | Empiezan con `is_` o `has_` | `is_active` |
| Hashes | Terminan en `_hash` | `token_hash` |
| Índices | `idx_[tabla]_[columnas]` | `idx_quote_app_user_id` |
| Únicos | `uq_[tabla]_[columnas]` | `uq_app_user_email` |
| Restricciones `CHECK` | `ck_[tabla]_[regla]` | `ck_quote_item_quantity_positive` |

---

## Identificadores

| Tipo de tabla | Llave primaria | Ejemplos |
|---------------|----------------|----------|
| Se expone en la API o en una URL | `uuid` con `default uuidv7()` | `app_user`, `customer`, `quote`, `customer_order`, `purchase_order` |
| Interna | `bigint generated always as identity` | historiales, registros, tokens, renglones |
| Catálogo de valores pequeño | `smallint generated always as identity` | `user_status` |
| Tabla que une dos tablas | Llave compuesta por las dos llaves | `user_role (app_user_id, role_id)` |

- El número que ve el usuario (número de cotización, de pedido) es otra columna, única, aparte de la llave ([ADR-005](../05-architecture/decisions/ADR-005-identifiers-uuidv7.md)). Su formato está en [Números visibles](#números-visibles).
- Un identificador interno (`bigint`) nunca sale en la API.

---

## Usuarios de base de datos

> **Decidido (TD-006):** un solo usuario para la aplicación y otro para las migraciones. Así está en `infra/postgres/init-users.sh`.

| Usuario | Puede | No puede |
|---------|-------|----------|
| De la aplicación (uno solo, para todos los módulos) | Leer y escribir datos en todos los schemas | Crear, cambiar ni borrar tablas |
| De las migraciones | Crear, cambiar y borrar tablas | — Solo se usa al desplegar |

- **Por qué un solo usuario de aplicación:** con un usuario por módulo, el proceso de Spring necesitaría una conexión distinta por módulo, y la configuración se complica. La regla de que un módulo no toca las tablas de otro (`RNF-MAN-01`) se hace cumplir con **Spring Modulith** (`ApplicationModules.verify()` en `ModularityTests`, TD-001), que falla antes de llegar a producción.
- **Por qué separar el de migraciones:** si alguien explota una falla de la aplicación, no puede borrar ni alterar tablas.
- **Alternativa descartada por ahora:** un usuario por módulo, con permisos solo sobre su schema. La base haría cumplir la regla y limitaría el daño de una falla a un solo módulo, pero cuesta más configuración de la que se justifica hoy.
- **Lo que Modulith no ve:** revisa las dependencias entre clases de Java, no el SQL. Una consulta nativa o de `JdbcTemplate` que lea el schema de otro módulo no la detecta. Por eso la revisión de cada PR mira que el SQL de un módulo solo nombre su propio schema. Si eso empieza a fallar, se reabre la decisión del usuario por módulo.
- El detalle irá en `migration-strategy.md`.

---

## Números visibles

> **Propuesta (por confirmar con la gerencia y con compras).**

| Documento | Formato | Ejemplo |
|-----------|---------|---------|
| Cotización | `COT-[año]-[consecutivo de 6 dígitos]` | `COT-2026-000123` |
| Pedido | `PED-[año]-[consecutivo de 6 dígitos]` | `PED-2026-000045` |
| Orden de compra | `[1 o 2 iniciales]-[año en 2 dígitos]-[consecutivo de 4 dígitos]`, con un consecutivo único por año para todas las órdenes (confirmado) | `AB-26-0012`, `A-26-0013` (iniciales ficticias) |

- **Para qué sirve:** el UUID no se puede dictar. El número visible es el que el cliente dice por teléfono o en el chat, el que busca el asesor y el que sale en los PDF y en los correos.
- **Un solo consecutivo para todas las agencias**, que vuelve a empezar cada año.
- **Se permiten huecos:** sale de una secuencia de PostgreSQL. Si una creación se cancela, ese número se pierde (122, 124). Ninguno de estos documentos es una factura legal, así que no hace falta numeración sin huecos, que es más lenta.
- **Formato propio de la plataforma:** no se parece a los códigos del ERP, para que no se confundan.
- **Por qué está por confirmar:** si la empresa ya usa un formato para cotizaciones u órdenes de compra, conviene parecerse a ese. Cambiar el formato no cambia el modelo: solo cambia cómo se arma el texto.

---

## Tipos de datos

| Dato | Tipo | Nota |
|------|------|------|
| Fechas con hora | `timestamptz` | Siempre con zona; se guarda en UTC (`RNF-MAN-03`) |
| Fechas sin hora | `date` | Días de visita, fechas de una planilla |
| Correos | `citext` | No importan mayúsculas ni minúsculas |
| Textos cortos | `varchar(n)` con un límite pensado | Nombres, códigos |
| Textos largos | `text` | Descripciones, mensajes del chat, motivos |
| Dinero | `numeric(14,2)` | En pesos colombianos. Nunca `float` ni `real` |
| Cantidades de cajas o unidades | `integer` con `CHECK (> 0)` | |
| Porcentajes | `numeric(5,2)` | |
| Direcciones IP | `inet` | |
| Contraseñas | `varchar(255)` con el formato `{argon2}…` | Lo genera el codificador de Spring ([security-rules.md](../00-governance/security-rules.md)) |
| Códigos y tokens | `varchar(255)` con su hash | Nunca el valor original |
| Valores antes y después en la auditoría | `jsonb` | Solo en la auditoría y en datos sin forma fija. No reemplaza columnas |

---

## Estados y valores fijos

| Caso | Cómo se guarda | Por qué |
|------|----------------|---------|
| Estado de negocio con historial o que la gerencia puede ajustar (estado del usuario, del pedido, de la PQRSF) | **Tabla de catálogo** con `code`, `name` y `description`, y una tabla de historial | Se agregan estados con una migración de datos, el nombre se muestra en pantalla y el historial apunta a la tabla |
| Lista técnica que casi no cambia (tipo de usuario, proveedor de inicio de sesión, motivo de un código) | **Enum de PostgreSQL**, con sufijo `_enum` | Ocupa poco y la base rechaza valores inválidos. Agregar un valor es fácil; quitarlo, no: por eso solo se usa en listas estables |

- Los `code` de los catálogos van en inglés y en `snake_case` (`pending_activation`). El nombre que se muestra va en español.
- Los estados del pedido siguen siendo una propuesta (por confirmar con la gerencia); al ser tabla de catálogo, cambiarlos no exige cambiar el esquema.

---

## Columnas comunes

| Columna | Dónde va | Regla |
|---------|----------|-------|
| `created_at` | Todas las tablas | `timestamptz not null default now()` |
| `updated_at` | Tablas que se editan | `timestamptz not null default now()`; la actualiza la aplicación |
| `version` | Entidades que dos personas pueden editar a la vez (cotización, producto, cliente) | `integer not null default 0`. Bloqueo optimista con `@Version` de JPA |
| `created_by`, `updated_by` | Solo donde el negocio necesita saber quién fue (por ejemplo, quién aprobó una orden de compra) | `uuid` del usuario, sin llave foránea si es de otro módulo |

- Las acciones sensibles no dependen de estas columnas: quedan en la tabla de auditoría del módulo `security` (`RNF-AUD-01`).
- Las reservas de stock usan bloqueo pesimista, no `version` ([ADR-012](../05-architecture/decisions/ADR-012-stock-reservations.md)).

---

## Borrado

| Caso | Regla |
|------|-------|
| Entidades del negocio (productos, clientes, usuarios) | **No se borran.** Se desactivan con su estado y queda en el historial (`ProductDeactivated`, `CustomerDeactivated`) |
| Datos con retención | Se borran de verdad, con el proceso nocturno del worker, según los plazos de `RNF-AUD-03` y `RNF-PRI-05` |
| Archivos | Se borra el archivo del almacén; el registro en la base se conserva (`RNF-AUD-02`, `RNF-PRI-05`) |
| Evidencia (auditoría, historial de estados, aceptación de políticas) | **Nunca** se borra ni se cambia (`RNF-AUD-04`). La base lo impone: un trigger por sentencia rechaza `UPDATE`, `DELETE` y `TRUNCATE`, sea cual sea el usuario (`security.reject_evidence_change()`) |

No se usa una columna genérica `deleted_at` en todas las tablas: cada caso tiene su regla y su estado.

---

## Índices y restricciones

- Cada llave foránea lleva su índice explícito, porque PostgreSQL no lo crea solo ([ADR-004](../05-architecture/decisions/ADR-004-postgresql-18.md)).
- Lo mismo para los identificadores de otros módulos, que no tienen llave foránea.
- Las reglas simples del dominio van como `CHECK` en la base (cantidades positivas, fechas en orden), además de en el código.
- Índices parciales para las consultas frecuentes con condición (por ejemplo, las reservas activas).
- No se crean índices "por si acaso": cada uno responde a una consulta conocida.

---

## Formato de los modelos

- Un archivo DBML por módulo en `models/`, con el número de orden del [README](./README.md#modelos-por-módulo).
- Cada archivo empieza con un encabezado: módulo, schema, retención de sus datos y las referencias a otros módulos.
- Se puede pegar en [dbdiagram.io](https://dbdiagram.io) para ver el diagrama.
- Una columna que guarda el identificador de otro módulo lo dice en su nota con la forma `<columna> de <módulo>` (por ejemplo, `app_user_id de security`) o nombrando el módulo (`Archivo en storage, sin llave foránea`). De ahí salen las referencias del [modelo completo](./models/00-full-system.dbml). Los campos `*_by` de tipo `uuid` se toman como el `app_user_id` de security aunque no lo digan.
- `models/00-full-system.dbml` se genera con `node .github/scripts/build-dbml.mjs` y no se edita a mano ([README](./README.md#modelos-por-módulo)).
- Una llave foránea que admite nulos se marca como relación opcional: `ref: >?` (o `-?` si es uno a uno). DBML rechaza `>` sobre una columna que admite nulos.
- Las restricciones `CHECK` solo aceptan `name`; su explicación va en un comentario `//` encima.
- Las notas de las tablas y columnas van en español; los nombres, en inglés.
- Los ejemplos usan datos ficticios. Nunca datos reales de la empresa.

---

## Por confirmar

- [Usuarios de base de datos](#usuarios-de-base-de-datos): un usuario de aplicación y otro de migraciones, en lugar de uno por módulo.
- [Números visibles](#números-visibles): formato, consecutivo único por año y huecos permitidos.
