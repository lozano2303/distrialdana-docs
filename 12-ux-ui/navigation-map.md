# Mapa de navegación — Plataforma Distrialdana

> Todas las pantallas de la web y de la app de campo, cómo se llega a cada una y qué rol entra.
>
> **Estado:** borrador. Las rutas de la web son una propuesta (en español, porque las ve el usuario); las de la API están en [07-api](../07-api/README.md). Quién entra sale de los `x-roles` de los contratos y de las historias de usuario.

---

## Las dos aplicaciones

| Aplicación | Para quién | Dónde | Decisión |
|------------|------------|-------|----------|
| **Web** | Visitantes, tenderos y todo el personal interno | Navegador, en celular, tablet y computador | [ADR-013](../05-architecture/decisions/ADR-013-frontend.md) |
| **App de campo** | Asesores y mercaderistas | Tablet, también sin internet | [ADR-013](../05-architecture/decisions/ADR-013-frontend.md), [ADR-009](../05-architecture/decisions/ADR-009-offline-catalog.md) |

El tendero usa la **web** desde el celular. Lo que en el prototipo era la "app del tendero" pasa a ser la web adaptada al celular, con la misma tarjeta y el mismo carrito ([prototype-to-platform.md](./prototype-to-platform.md)).

---

## Web

### Zona pública (sin sesión)

```
/                          Inicio
├── /catalogo              Líneas y aliados
│   ├── /catalogo/{línea}  Aliados de una línea
│   ├── /aliados/{aliado}  Catálogo de un aliado: categoría → segmento → marca
│   └── /producto/{slug}   Detalle del producto y sus presentaciones
├── /buscar?q=             Resultados de búsqueda (también se abre con "/" o Ctrl+K)
├── /nosotros              Quiénes somos, modelo, cobertura, línea de tiempo, y políticas y cultura
├── /contacto              Agencias, cobertura y mensaje de contacto
├── /politicas              Políticas públicas y a quién escribir; con cuenta del personal, también las internas
│   └── /politicas/{política}  Texto completo de una política (las internas no abren para los demás)
├── /aviso-legal           Titular del sitio y cookies
├── /ingresar              Correo y contraseña, o Google
├── /registro
├── /activar               Código de 6 dígitos
└── /recuperar             Recuperar la contraseña
```

| Pantalla | Historias | API |
|----------|-----------|-----|
| Catálogo, aliado y producto | HU-CAT-001, HU-CAT-002 | `05-catalog`: líneas, aliados, `/product-pages/{slug}` |
| Buscar | HU-CAT-003 | `05-catalog`: búsqueda sin tildes |
| Contacto | HU-SER-003, HU-LOC-001 | `10-customer-service`, `04-locations` |
| Nosotros | — | Ninguna: contenido fijo |
| Políticas | — | Ninguna: los textos de la propuesta, sin reescribirlos (`web/src/site/policies.ts`). La de datos personales es la misma que se acepta al crear la cuenta (Q-050) |
| Aviso legal | — | Ninguna: los datos de la empresa de `web/src/site/content.ts` ([public-site.md](./public-site.md#aviso-legal)) |
| Ingresar, registro, activar, recuperar | HU-SEC-001 a 003 | `01-security`: `/auth/*` |

**Páginas de la empresa (inicio, Nosotros y Contacto):** ya tienen pantalla con el diseño del prototipo y **el contenido de la propuesta web de la fase 1**, que aprobó el jefe inmediato el 2 de diciembre: cifras, razón social, sede, agencias, historia y valores, todo en un solo archivo de la web, `web/src/site/content.ts`. Si un dato cambia, se cambia ahí, sin tocar las pantallas. Esta documentación no copia esos datos. Contacto muestra las agencias en pestañas, cada una con su dirección, teléfonos, horario y **mapa de Google** (el enlace "embed" de la propuesta), todavía sin el mensaje de contacto (llega con `10-customer-service`). Cada agencia muestra también los municipios que atiende, desde `GET /locations/coverage`, que es pública (`/agencies` pide sesión). Una agencia de la página se reconoce por el municipio donde queda. Nosotros y Contacto van en el encabezado desde 901 px y siempre en el pie. El pie, como el de la propuesta, tiene además cuatro columnas: aliados (de `05-catalog`), las tres líneas, las políticas y las sedes. Desde 900 px hacia abajo van en un **menú** (botón de tres rayas a la derecha del encabezado) que baja a todo el ancho; sin sesión también lleva "Ingresar", que sale del encabezado para darle espacio al logo, y "Crear cuenta" se queda a la vista. Se cierra al escoger una página o con Escape, y el foco vuelve al botón.

**Entrar con Google:** ingresar y crear cuenta llevan el botón oficial "Continuar con Google" debajo del formulario. Con un correo que ya tiene cuenta se entra directo; con uno nuevo, antes de crear la cuenta se aceptan los documentos legales, sin escribir nada más.

**Buscadores, redes y canales:** cada página pública tiene su título y su descripción; la sesión, la cuenta, el panel y la búsqueda no se indexan. Los mapas de Contacto cargan al hacer clic, y el botón de WhatsApp sale cuando haya número. Todo eso, con la lista de salida a internet, está en [public-site.md](./public-site.md).

En la zona pública **no se ven precios ni se puede reservar**, y del stock solo se ve "agotado": las cajas disponibles aparecen al ingresar y escoger la sucursal. El botón "Agregar" lleva a ingresar y luego vuelve al producto.

### Cliente (sesión de tendero)

```
/carrito                   Carrito para una sucursal, con el contador de la reserva
/cotizaciones              Mis cotizaciones
└── /cotizaciones/{id}     Detalle, cancelar, chat con el asesor, confirmar
/pedidos                   Mis pedidos
└── /pedidos/{número}      Estado del pedido y pedir la cancelación
/mi-negocio                Registrar mi negocio, ver y cambiar sus datos y sus sucursales, y la verificación rápida
/avisos                    Mis avisos
/cuenta                    Mi cuenta (lleva a datos)
├── /cuenta/datos          Nombre, documento y teléfono
└── /cuenta/seguridad      Contraseña, correo y sesiones abiertas, en ese orden. Es el enlace de los avisos
                           de seguridad; /cuenta/contrasena, /cuenta/correo y /cuenta/sesiones llevan aquí
/pqrsf                     Enviar una PQRSF
/trabaje-con-nosotros      Postularse
```

| Pantalla | Historias | API |
|----------|-----------|-----|
| Carrito | HU-QUO-001, HU-QUO-002 | `07-quotes`: `/carts/me`, `/carts/me/submit` |
| Cotizaciones y detalle | HU-QUO-004 a 008, HU-QUO-015 | `07-quotes`: `/quotes`, mensajes; tiempo real `/topic/quotes/{id}` |
| Pedidos | HU-QUO-009, HU-QUO-010 | `07-quotes`: `/orders` |
| Mi negocio | HU-CUS-002, HU-CUS-005 | `06-customers` |
| Avisos | HU-NOT-001 | `03-notifications` |
| Cuenta | HU-SEC-003, HU-SEC-004 | `01-security`: `/me/*` |
| PQRSF y postulación | HU-SER-001, HU-SER-002 | `10-customer-service` (cuenta con correo verificado) |

PQRSF y postulación las puede usar **cualquier cuenta con correo verificado**, no solo los tenderos.

**Mi cuenta** es para cualquier cuenta, interna o de cliente. Sin sesión, `/cuenta` lleva a ingresar y, al entrar, vuelve a la sección donde iba. Quien entra solo con Google no ve los formularios de contraseña y de correo, porque los dos piden la contraseña: se le explica cómo crearla. En el celular, el encabezado muestra un ícono de persona en vez de "Hola, nombre", y se sale desde Mi cuenta.

### Panel interno

```
/panel                                 Inicio: lo pendiente de cada rol
├── /panel/cotizaciones                Pendientes de mi agencia · Mis cotizaciones
│   └── /panel/cotizaciones/{número}   Tomar, poner precios, chat, cancelar por inactividad
├── /panel/pedidos                     Pedidos y solicitudes de cancelación
├── /panel/clientes                    Buscar clientes
│   ├── /panel/clientes/registros      Registros del negocio por revisar (verificaciones rápidas primero)
│   │   ├── /panel/clientes/registros/{id}  Al lado del ERP: aprobar, pasar a cartera o rechazar
│   │   └── /panel/clientes/registros/cambios  Cambios de un negocio aprobado
│   │       └── /panel/clientes/registros/cambios/{id}  Lo de hoy y lo que pide: aprobar, pasar a cartera o rechazar
│   ├── /panel/clientes/cambios-erp    Cambios para el ERP: descargar para Excel y marcar como cargados
│   └── /panel/clientes/{id}           Cliente, incidencias y suspensión de reservas
├── /panel/mercadeo
│   ├── /rutas                         Ruta base por mercaderista
│   ├── /calendario                    Mes con semana del ciclo y festivos
│   ├── /ausencias                     Ausencias y cobertura
│   ├── /planillas                     Armar, aprobar, imprimir y recibir la planilla
│   └── /configuracion
├── /panel/compras
│   ├── /ordenes                       Lista con filtros y exportar
│   ├── /ordenes/nueva
│   ├── /ordenes/{código}              Detalle, anotaciones e historial
│   ├── /firmas                        Firmar por lotes
│   ├── /recurrentes                   Aprobar el mes
│   ├── /proveedores
│   └── /verificar                     Verificar un código
├── /panel/atencion
│   ├── /pqrsf
│   ├── /postulaciones
│   └── /mensajes
├── /panel/erp/importaciones           Subir reportes y ver inconsistencias
│   └── /panel/erp/importaciones/{id}  El resumen y las inconsistencias fila por fila
├── /panel/catalogo                    Aliados, marcas, productos e imágenes
├── /panel/ubicaciones                 Agencias y "¿qué agencia atiende…?"
│   ├── /panel/ubicaciones/nueva       Crear una agencia (administrador)
│   └── /panel/ubicaciones/{id}        Datos, cobertura y personal; el administrador los cambia
├── /panel/usuarios                    Usuarios, roles y desbloqueo
│   └── /panel/usuarios/{id}           Roles, estado con motivo y desbloqueo ("Bloqueada hasta las…")
├── /panel/auditoria                   Quién cambió qué, con el antes y el después; se filtra por persona, por lo que cambió
│                                      (por nombre) y por fechas
└── /panel/avisos                      Tipos de aviso y plantillas
```

El menú lateral del panel **solo muestra lo que el rol puede usar**. Esconder no es proteger: cada ruta valida el permiso en el servidor (`RNF-SEG-07`).

El panel es para las cuentas internas: "Panel" aparece en el encabezado solo para ellas (un ícono en el celular). Ya tienen pantalla ubicaciones, catálogo, clientes, registros de clientes, cambios para el ERP, importaciones del ERP, usuarios y auditoría; las demás secciones se suman al menú cuando existan. Mi negocio se abre desde Mi cuenta, solo para las cuentas de cliente, y se ve dentro de ella, con el mismo menú lateral para volver a las otras secciones.

| Pantalla | Historias | API |
|----------|-----------|-----|
| Ubicaciones y el detalle de una agencia | HU-LOC-001, Q-054 | `04-locations`: `/agencies`, `/municipalities` y la cobertura, con `If-Match`; el personal de la agencia (`/agencies/{id}/staff`), que el administrador busca entre las cuentas internas |
| Usuarios y su detalle | HU-SEC-005 | `01-security`: `/users`, `/roles`, estado, roles y desbloqueo con `If-Match` |
| Auditoría | HU-SEC-005 CA2 | `01-security`: `/audit-log`, con cursor |
| Clientes y el detalle de uno, solo lectura | HU-CUS-001 | `06-customers`: `/customers` con búsqueda sin tildes, agencia, estado y orden, y `/customers/{id}` (asesor comercial y administrador) |
| Registros de clientes y su revisión | HU-CUS-002 CA5 a CA7 y CA9 | `06-customers`: `/business-registrations`, aprobar, pasar a cartera y rechazar con `If-Match` (asesor comercial, cartera y administrador) |
| Cambios para el ERP | HU-CUS-002 CA8 | `06-customers`: `/erp-changes`, `/erp-changes/export` (CSV) y `/erp-changes/mark-exported` (cartera y administrador) |
| Importaciones del ERP y el detalle de una | HU-ERP-001 | `02-storage`: `/uploads` como `erp_report`; `11-erp-integration`: `/imports`, `/imports/{id}` y `/imports/{id}/issues` (administrador). Por ahora solo el maestro de clientes; el detalle se actualiza solo mientras carga |

- **Cobertura:** se arma la lista de municipios y se guarda entera; antes de guardar se ve qué municipio pasa de otra agencia y cuál queda fuera de cobertura. Una agencia inactiva no atiende municipios.
- **Buscador de municipios en el panel:** pide sin la copia del navegador (`cache: "no-cache"`). `/municipalities` responde con `Cache-Control` de 5 minutos para la web pública, y en el panel una cobertura recién cambiada tiene que verse ya.
- **Filtros en la URL:** la búsqueda de usuarios, la de clientes y la de la auditoría se pueden recargar y compartir.
- **Clientes:** los datos son solo lectura, porque vienen del ERP. El administrador, además, suspende la cuenta o deshabilita la sucursal desde la ficha ([my-business.md](./my-business.md), v0.2). Los cambios que piden los clientes se revisan en Registros de clientes, en su pestaña. El detalle muestra también las incidencias y si tiene las reservas suspendidas. El coordinador de mercadeo entra cuando exista su rol (Q-002).
- **Estado de una cuenta:** pide un motivo, que queda en el historial; suspender o desactivar avisa que cierra sus sesiones. Nadie cambia el estado de su propia cuenta.
- **Auditoría:** muestra el nombre de quien hizo el cambio y de la cuenta cambiada, y el antes y el después de cada entrada.

---

## App de campo

```
Ingresar
└── Inicio
    ├── Catálogo            Sin precios; funciona sin internet
    │   ├── Aliado → segmento → producto
    │   └── Buscar
    ├── Descargas           Estado del catálogo guardado y actualizar
    ├── Mi ruta             Visitas de hoy (mercaderista)
    ├── Avisos
    └── Cuenta
```

| Pantalla | Rol | Historias | Sin internet |
|----------|-----|-----------|:------------:|
| Catálogo y buscar | Asesor, mercaderista | HU-CAT-004, HU-CAT-003 | ✓ |
| Descargas | Asesor, mercaderista | HU-CAT-005 | Muestra el último estado |
| Mi ruta | Mercaderista | HU-MER-006 | Muestra la última ruta descargada (por confirmar) |
| Avisos y cuenta | Ambos | HU-NOT-001 | — |

**Cómo está armada:** expo-router, con una pestaña por sección (TD-022). Al abrirla, la app recupera la sesión con el token de renovación guardado en el dispositivo; sin sesión, va a ingresar. Una cuenta que no es de asesor ni de mercaderista ve "Esta app es para asesores y mercaderistas" y puede cerrar sesión (HU-CAT-004 CA3): la API igual niega lo que no le toca. "Mi ruta" solo aparece para el mercaderista. En horizontal las pestañas pasan a un riel angosto de íconos a la izquierda y lo de arriba de las listas (buscador, título y segmentos) cede el alto a las tarjetas al desplazarse ([design-system.md](design-system.md#otros)).

**Lo primero que se construye:** ingresar, la restricción por rol, Cuenta y el catálogo **con internet** (aliado, segmento, producto y buscar), con las rutas públicas de `05-catalog` que ya existen y sin mostrar nunca precio ni stock. Después llegaron Descargas y el catálogo sin internet. Avisos queda con un "Pronto"; Mi ruta, hasta que exista el módulo `merchandising`.

**Catálogo sin internet ([ADR-009](../05-architecture/decisions/ADR-009-offline-catalog.md#actualización-cómo-se-construye)):** desde Descargas, la persona baja el catálogo a la tablet. Con el catálogo descargado, Catálogo y Buscar leen siempre esa copia, con o sin internet, y muestran "Catálogo del 4 dic". Sin descargar, siguen usando la API. Si al abrir la app no hay internet y hay sesión guardada, entra con el último perfil: el catálogo descargado funciona y lo demás se deshabilita con la razón.

| Descargas | Qué muestra | Acción |
|-----------|-------------|--------|
| Sin descargar | "Descarga el catálogo para verlo sin internet. Mejor con Wi-Fi." | **Descargar catálogo** |
| Descargando | Paso (datos o imágenes) y progreso: "Imágenes: 120 de 340" | — |
| Cortada | "La descarga se interrumpió. Sigue usando el catálogo del 20 nov." | **Reintentar** (sigue desde donde quedó) |
| Descargado | Fecha de la última actualización, productos y lo que ocupa | **Actualizar** (solo lo que cambió) |
| Faltan imágenes | Lo de Descargado, y "Faltan 3 imágenes" | **Reintentar** (solo esas) |
| Sin internet | El último estado, y "Para actualizar necesitas internet" | Botón deshabilitado |

**Presentaciones (como en el prototipo):** en el detalle del producto, "Presentaciones disponibles (3)" muestra una tarjeta por presentación, con su nombre, la referencia y "Caja × 12". Viene escogida la de la imagen de la tarjeta (si no es de ninguna, la primera), o la miniatura que se tocó. Al tocar otra cambian la imagen grande (la de esa presentación; si no tiene, la del producto) y "Información adicional": presentación, referencia, empaque y embalaje. Con una sola presentación no hay selector, solo la información. En la tarjeta del catálogo, cuando hay más de una presentación, sobre el borde derecho de la imagen van las miniaturas de las otras presentaciones (no la que ya se ve en la imagen), sin achicar la tarjeta: hasta 3, o 2 y "+4" con las que faltan (una presentación sin imagen propia cuenta en el "+"). Tocar una miniatura abre el detalle con esa presentación escogida. Igual con o sin internet, y sin precio ni stock.

Si el asesor también atiende cotizaciones y chat desde la app, se agrega esa pestaña (por confirmar: [overview.md](../05-architecture/overview.md#decisiones-pendientes)).

---

## Matriz de acceso

✓ entra · — no entra. "Coordinador", "Aprobador" y "Quien elabora" son funciones que todavía no se sabe si serán roles o permisos (por confirmar).

| Pantalla | Visitante | Cliente | Asesor | Mercaderista | Coordinador | Aprobador | Quien elabora | Tesorería | RR. HH. | Admin |
|----------|:---------:|:-------:|:------:|:------------:|:-----------:|:---------:|:-------------:|:---------:|:-------:|:-----:|
| Catálogo público y buscar | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Carrito, cotizaciones y pedidos propios | — | ✓ | — | — | — | — | — | — | — | — |
| PQRSF y postulación | — | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Panel: cotizaciones y pedidos | — | — | ✓ | — | — | — | — | — | — | ✓ |
| Panel: clientes | — | — | ✓ | — | ✓ | — | — | — | — | ✓ |
| Panel: mercadeo | — | — | — | — | ✓ | — | — | — | — | ✓ |
| Panel: compras, crear y anular propias | — | — | — | — | — | — | ✓ | — | — | ✓ |
| Panel: compras, firmar y aprobar mes | — | — | — | — | — | ✓ | — | — | — | ✓ |
| Panel: compras, ver aprobadas y verificar | — | — | — | — | — | ✓ | ✓ | ✓ | — | ✓ |
| Panel: atención al cliente | — | — | — | — | — | — | — | — | ✓ | ✓ |
| Panel: ubicaciones, consultar | — | — | ✓ | ✓ | — | — | — | — | — | ✓ |
| Panel: ubicaciones, cambiar agencias y cobertura | — | — | — | — | — | — | — | — | — | ✓ |
| Panel: ERP, catálogo, usuarios, auditoría y avisos | — | — | — | — | — | — | — | — | — | ✓ |
| App: catálogo sin precios | — | — | ✓ | ✓ | — | — | — | — | — | — |
| App: mi ruta | — | — | — | ✓ | — | — | — | — | — | — |

- `billing` (facturación) todavía no tiene pantallas (por confirmar).
- Ubicaciones: asesores y mercaderistas consultan las agencias y su cobertura, como dice HU-LOC-001 y permite la API; cambiarlas es solo del administrador.
- Un usuario con varios roles ve la unión de sus pantallas.

---

## Reglas de navegación

- **Volver siempre funciona:** cada pantalla tiene una URL propia; el botón "atrás" del navegador y las migas de pan llevan a donde se espera.
- **Después de ingresar, siempre al inicio**, con contraseña o con Google y vengan de donde vengan. Con la sesión abierta, ingresar, crear cuenta, activar y recuperar la contraseña también llevan al inicio. Antes se volvía a la página de la que se venía, y esa memoria dejaba a la persona en el formulario de ingreso (repaso de las pruebas E2E).
- **Sesión vencida:** la web renueva el token sola; si no puede, lleva a ingresar sin perder el carrito, que vive en el servidor ([interaction-patterns.md](./interaction-patterns.md#sesión-vencida)).
- **Sin permiso:** una pantalla del panel que el rol no puede ver muestra "No tienes acceso a esta sección" con un enlace al inicio, nunca una página en blanco.
- **No existe:** página 404 con el buscador y los accesos principales.
- **El inicio del panel cambia por rol:** el asesor ve sus pendientes, el coordinador lo pendiente de mercadeo, el aprobador las órdenes por firmar, recursos humanos las PQRSF nuevas.
