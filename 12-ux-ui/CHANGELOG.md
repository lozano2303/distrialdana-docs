# Changelog — 12-ux-ui

Cambios de la carpeta `12-ux-ui`.
Formato basado en [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/); las entradas más recientes van arriba.

## [Sin publicar]

### Cambiado

- 2026-12-17 — `quote-advisor-cancel.md`: solo cuentan los mensajes del asesor que la tiene, y la API no le muestra al cliente el motivo posible orden falsa. `quote-chat.md`: el mensaje del sistema tampoco lo dice.
- 2026-12-17 — `quote-advisor-cancel.md`: especificación de cancelar por inactividad del cliente o posible orden falsa (HU-QUO-014). Los 15 minutos cuentan desde que el asesor escribe.
- 2026-12-17 — `quote-chat.md`: la API y la web del chat, hechas.
- 2026-12-17 — `quote-chat.md`: el texto vacío o de más responde `400 validation_failed`, y la web pide los mensajes de a 30.
- 2026-12-17 — `quote-chat.md`: especificación del chat de la cotización (HU-QUO-008), con las opciones rápidas como atajos y el aviso con espera.
- 2026-12-17 — `quote-adjust.md`: la web de ajustar, hecha.
- 2026-12-17 — `quote-adjust.md`: la API de ajustar, hecha. Las reservas vuelven al carrito como `in_cart`, no `reserved`.
- 2026-12-16 — `quote-adjust.md`: devolver al carrito no responde `branch_required`, porque el carrito queda con la sucursal de la cotización.
- 2026-12-16 — `quote-adjust.md`: especificación de ajustar las cantidades (HU-QUO-005), solo con el carrito vacío y sin soltar las cajas.
- 2026-12-16 — `quote-deadlines.md`: la web de los plazos, hecha.
- 2026-12-16 — `quote-deadlines.md`: la API de los plazos, hecha.
- 2026-12-16 — `quote-deadlines.md`: las fechas de los plazos quedan en null al salir de su estado, y los campos del contrato van en `QuoteSummary`.
- 2026-12-16 — `quote-deadlines.md`: nueva, los plazos de las cotizaciones en horario laboral (HU-QUO-013 y HU-QUO-015). `README.md`: la suma al índice.
- 2026-12-16 — `quote-confirm.md`: la API de confirmar, la del pago y la web, hechas.
- 2026-12-16 — `quote-confirm.md`: los nombres de las columnas de pago, como quedaron en el modelo.
- 2026-12-16 — `quote-confirm.md`: especificación de HU-QUO-004. Contra entrega y transferencia por PSE con la pasarela de prueba; el pedido, el pago y lo que ve el asesor. `quote-pricing.md` enlaza a ella.
- 2026-12-15 — `quote-pricing.md`: la web, hecha.
- 2026-12-15 — `quote-pricing.md`: las pendientes en vivo por `/user/queue/quote-requests`; las pendientes usan el índice por agencia que ya existe.
- 2026-12-15 — `quote-pricing.md`: la API, hecha.
- 2026-12-15 — `quote-pricing.md`: el destino en vivo de las pendientes es `quote-requests`, como en realtime.md, y los códigos `view_required`, `invalid_prices`, `quote_other_agency`, `quote_not_yours` y el 428.
- 2026-12-15 — `quote-pricing.md`: nueva especificación de tomar una solicitud y poner precios (HU-QUO-003), en borrador. `quote-request.md` y el índice la enlazan.
- 2026-12-15 — `quote-request.md`: segunda entrega hecha, la web; los textos de los límites no dicen el número.
- 2026-12-15 — `quote-request.md`: primera entrega hecha, la API.
- 2026-12-14 — `quote-request.md`: especificación aprobada de solicitar, ver y cancelar una cotización (HU-QUO-002, 006 y 007). `cart.md`, `wireframes.md`, `interaction-patterns.md` y `navigation-map.md` la enlazan.
- 2026-12-14 — `cart.md`: lo agotado se responde sin hacer fila.
- 2026-12-14 — `cart.md`: tercera entrega hecha; queda por corregir un `503` en la última caja.
- 2026-12-14 — `cart.md`: precisiones de la tercera entrega (en vivo): qué se ve cambiar, cuándo se avisa y qué no; CA4 hecho.
- 2026-12-14 — `cart.md`: segunda entrega hecha (la web); los mensajes cuando ya llevaba cajas y al volver a reservar, y a dónde pasa el foco.
- 2026-12-14 — `cart.md`: primera entrega hecha (la API); qué pasa si el stock baja o la sucursal ya no puede pedir, y cuánto se espera por un bloqueo.
- 2026-12-12 — `interaction-patterns.md`, `wireframes.md` y `navigation-map.md`: el carrito para una sucursal, "Volver a reservar" y el contador con la hora del servidor.
- 2026-12-12 — `my-business.md`: tercera entrega hecha, el aviso de la ubicación de antes y cómo se ve un cambio cerrado. `navigation-map.md`: las rutas de los cambios por revisar.
- 2026-12-12 — `my-business.md`: segunda entrega hecha, el texto que se ve mientras llega la tercera y cómo queda el barrio al aprobar.
- 2026-12-12 — `my-business.md`: primera entrega hecha; cómo quedan las líneas para el ERP al deshabilitar y habilitar una sucursal, y el mensaje cuando no queda ninguna habilitada.
- 2026-12-11 — `catalog-redesign.md`: en la página del aliado, la lista de aliados lleva el logo de cada uno, las columnas de los lados quedan fijas por debajo del encabezado y en el celular las líneas van en una fila debajo de la de aliados.
- 2026-12-10 — `navigation-map.md`: después de ingresar se va siempre al inicio, y con la sesión abierta las pantallas de entrada también llevan al inicio; ya no se vuelve a la página anterior.
- 2026-12-10 — `navigation-map.md`: Mi negocio se ve dentro de Mi cuenta, con su menú lateral.
- 2026-12-10 — `catalog-redesign.md`: las etiquetas de categoría toman el número de `productCount`; `?presentacion=` acepta también el id de la presentación; enlace a la tercera medición.
- 2026-12-10 — `prototype-to-platform.md`: la tarjeta sigue sin girar; muestra las miniaturas de las demás referencias y más datos al frente.
- 2026-12-10 — `design-system.md`: el modo del sistema solo manda la primera vez; el botón cambia entre claro y oscuro.
- 2026-12-10 — `navigation-map.md` y `public-site.md`: políticas públicas e internas (las internas solo con cuenta del personal, fuera del pie y del sitemap); Nosotros suma políticas y cultura.
- 2026-12-10 — `navigation-map.md`: la auditoría se filtra por persona, por lo que cambió (por nombre) y por fechas.
- 2026-12-09 — `navigation-map.md`: Mi cuenta queda con Mis datos y Seguridad (contraseña, correo y sesiones); las rutas anteriores llevan a Seguridad. El detalle del usuario dice "Bloqueada hasta las…".
- 2026-12-07 — `navigation-map.md`: Importaciones del ERP y su detalle ya tienen pantalla.
- 2026-12-07 — `navigation-map.md`: el detalle de la agencia suma su personal, que el administrador busca entre las cuentas internas (Q-054).
- 2026-12-07 — `navigation-map.md`: `/panel/clientes` y su detalle tienen pantalla, de solo lectura, con la búsqueda en la URL (HU-CUS-001).
- 2026-12-05 — `navigation-map.md`: Mi negocio registra el negocio y muestra su estado; el panel suma `/panel/clientes/registros` (con su detalle) y `/panel/clientes/cambios-erp` (HU-CUS-002).
- 2026-12-05 — `navigation-map.md`: las miniaturas no repiten la presentación de la imagen principal, y el detalle abre con esa presentación.
- 2026-12-05 — `navigation-map.md`: las miniaturas de las presentaciones van sobre la imagen, no al lado.
- 2026-12-04 — `navigation-map.md`: la tarjeta de la app de campo muestra miniaturas de las presentaciones en vez de "3 presentaciones".
- 2026-12-04 — `navigation-map.md`: en la app de campo se cambia entre presentaciones en el detalle del producto, y la tarjeta dice cuántas hay.
- 2026-12-04 — `navigation-map.md`: estado "Faltan imágenes" en Descargas.
- 2026-12-04 — `navigation-map.md`: Descargas ya no queda con un "Pronto".
- 2026-12-04 — `navigation-map.md`: el catálogo sin internet en la app de campo y los estados de Descargas. `interaction-patterns.md`: abrir la app sin internet con la sesión guardada.
- 2026-12-04 — `design-system.md`: en la app de campo los segmentos dejan de flotar: van arriba de los productos y no vuelven hasta llegar arriba; la pestaña muestra el segmento actual y la barra lateral no se cierra al desplazarse.
- 2026-12-04 — `design-system.md`: al bajar por los productos de la app de campo, los segmentos quedan en una pestaña del borde derecho que abre una barra lateral; se cierra al escoger.
- 2026-12-04 — `design-system.md` y `navigation-map.md`: el riel de la app de campo va solo con íconos; los segmentos flotan sobre los productos en vez de cambiar el alto de la lista, y en horizontal el catálogo va en 4 columnas.
- 2026-12-04 — `design-system.md` y `navigation-map.md`: en la app de campo, las pestañas pasan a un riel a la izquierda en horizontal, el buscador y el título de "Aliados" se desplazan con la lista y los segmentos se esconden al bajar.
- 2026-12-04 — `public-site.md`: primera medición con Lighthouse (rendimiento de 87 a 91; accesibilidad y SEO en 100) y el salto de diseño que se arregló al medir.
- 2026-12-04 — `navigation-map.md`: `/aviso-legal` en la zona pública y enlace a `public-site.md`.
- 2026-12-03 — `navigation-map.md`: cómo está armada la app de campo (expo-router, sesión y restricción por rol) y qué se construye primero. `design-system.md`: tokens numéricos, íconos y fuentes en la app (TD-025).
- 2026-12-02 — `navigation-map.md`: Contacto muestra los municipios de cada agencia desde `GET /locations/coverage`.
- 2026-12-02 — `navigation-map.md`: Contacto con el mapa de Google de cada sede; los municipios de cobertura, por confirmar con una consulta pública en `04-locations`.
- 2026-12-02 — `navigation-map.md`: el pie con las columnas de la propuesta (aliados, líneas, políticas y sedes).
- 2026-12-02 — `navigation-map.md`: `/politicas` con el índice y una página por política, con los textos de la propuesta.
- 2026-12-02 — `navigation-map.md`: inicio, Nosotros y Contacto pasan del contenido de ejemplo al de la propuesta web de la fase 1, aprobado por el jefe inmediato.
- 2026-12-01 — `navigation-map.md` y `design-system.md`: menú del celular y la tablet (desde 900 px hacia abajo) con las páginas de la empresa e "Ingresar" sin sesión.
- 2026-12-01 — `navigation-map.md`: inicio, Nosotros y Contacto ya tienen pantalla, con contenido de ejemplo en `web/src/site/content.ts`; Contacto todavía sin mapa ni mensaje.
- 2026-12-01 — `design-system.md`: tokens `brand-dark`, `brand`, `brand-mid` y `on-brand` (iguales en los dos modos), sombras `shadow-bar` y `shadow-bar-top`, y cómo se ven el encabezado, el hero y el pie, que siguen el prototipo de la propuesta. Al compararlos, mandan los tokens del monorepo: modo oscuro, Inter en párrafos y `accent-pale-2` se quedan como estaban.
- 2026-11-28 — `design-system.md`: los íconos son Lucide (TD-009).
- 2026-11-28 — `navigation-map.md`: el botón "Continuar con Google" en ingresar y crear cuenta, y el paso de aceptar los documentos con un correo nuevo, en el PR #34 de `distrialdana`.

- 2026-11-28 — `navigation-map.md`: ubicaciones en el panel (crear una agencia, detalle con su cobertura, el resumen antes de guardar y el buscador de municipios sin la copia del navegador).

- 2026-11-28 — `design-system.md`: el tono es **tú**, como quedó la web desde el principio y como hablan la API y los correos; los ejemplos de `design-system.md`, `interaction-patterns.md`, `wireframes.md` y `prototype-to-platform.md` pasan a tú.

- 2026-11-28 — `navigation-map.md`: usuarios y auditoría del panel (detalle del usuario, filtros en la URL, estado con motivo, nombres en la auditoría); la matriz separa consultar ubicaciones (asesor, mercaderista y administrador) de cambiarlas (administrador); el texto sin permiso es "No tienes acceso a esta sección". `design-system.md`: el resultado de guardar va en su sección.

- 2026-11-28 — `navigation-map.md`: las secciones de `/cuenta` (datos, contraseña, correo y sesiones), cómo se llega sin sesión, qué ve quien entra solo con Google y el encabezado en el celular, y `/cuenta/seguridad` (el enlace de los avisos de cuenta bloqueada y contraseña cambiada) lleva a las sesiones. `design-system.md`: los errores de la API que se refieren a un campo van debajo de ese campo. `prototype-to-platform.md`: Mi cuenta entre lo nuevo.

- 2026-11-27 — `design-system.md`: colores del manual de marca (`#44693d` y `#6ba539`) con sus derivados y contrastes recalculados en los dos modos, token `focus`, Blinker en títulos y botones e Inter en el texto; el paquete es `packages/tokens`. `README.md` y `prototype-to-platform.md`: la identidad sale del manual de marca.
- 2026-11-21 — `navigation-map.md` y `wireframes.md`: sin sesión solo se ve "agotado"; las cajas disponibles, al ingresar.

### Agregado

- 2026-12-12 — `cart.md` (aprobado): carrito por cuenta para una sucursal que se puede cambiar, con las cajas apartadas por agencia.
- 2026-12-11 — `my-business.md` (aprobado): Mi negocio completo (ver, cambiar con revisión y agregar sucursales), y suspender una cuenta o deshabilitar una sucursal desde Clientes. `navigation-map.md`: Mi negocio, los cambios por revisar y la ficha del cliente.
- 2026-12-10 — `catalog-redesign.md` (aprobado): el catálogo web como el prototipo. Cubre la tarjeta con fondo verde, miniaturas y más datos al frente, sin giro; la página del aliado con franja, columnas y filtros por categoría y marca; el detalle que une miniatura y ficha, y la tira de imágenes de cada línea. Incluye los datos, la API y lo que se mide con k6.
- 2026-12-04 — `public-site.md` (borrador): la lista de salida a internet de la zona pública (20 puntos con su estado), títulos y descripción por página, qué se indexa, JSON-LD, robots.txt y sitemap.xml, íconos, cookies, aviso legal, WhatsApp, analítica y cómo se comprueba.
- 2026-11-21 — `prototype-to-platform.md` (borrador): el problema de un prototipo hecho por partes; qué se conserva (la app del tendero, el catálogo para asesores, el final del chat), qué cambia y por qué, qué es nuevo, qué se descarta y las preguntas abiertas de la crítica de diseño.
- 2026-11-21 — `interaction-patterns.md` (borrador): la reserva del carrito con su contador, el stock que cambia mientras se mira, la espera honesta de la solicitud, tomar una solicitud que otro ganó, plazos en hora de Colombia, el chat (enviando, reintentar, visto), conexión perdida, sin internet en la app, sesión vencida, firmar con la contraseña, conflictos de edición, acciones que no se repiten y cómo se muestra cada error de la API.
- 2026-11-21 — `wireframes.md` (borrador): nueve pantallas clave en ASCII con datos ficticios: catálogo en el celular, detalle del producto, carrito con el contador de la reserva, cotización con el chat arriba, pendientes de la agencia, poner precios, firmar órdenes por lote, catálogo sin internet en la tablet y mi ruta del día.
- 2026-11-21 — `design-system.md` (borrador): tokens en un paquete para la web y la app; colores claro y oscuro con su contraste calculado, estados con color, ícono y texto, amarillo solo en el contador del carrito (por confirmar); tipografía Inter con mínimos de 12 y 14 px; espacios y puntos de quiebre; componentes (botones, campos, tarjeta única de producto, avisos, insignias de estado, contador de la reserva); WCAG 2.2 AA; tono de los textos.
- 2026-11-21 — `navigation-map.md` (borrador): la web (zona pública, cliente y panel interno) y la app de campo, con sus rutas propuestas, historias y API de cada pantalla; matriz de acceso por rol; reglas de navegación (volver, sesión vencida, sin permiso, 404).
- 2026-11-21 — `README.md` de la sección: un solo lenguaje de diseño; identidad del prototipo, modo oscuro en la web, WCAG 2.2 AA, wireframes en ASCII y tokens compartidos; qué cambió frente a TuEvento.
- 2026-11-21 — Este `CHANGELOG.md`.
