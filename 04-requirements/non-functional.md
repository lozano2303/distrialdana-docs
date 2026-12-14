# Requisitos no funcionales — Plataforma Distrialdana

> Con qué calidad debe funcionar la plataforma. Cada requisito tiene una meta que se puede medir o verificar.
>
> **Estado:** borrador. Los valores ya decididos salen de [security-rules.md](../00-governance/security-rules.md) y de las historias de usuario.
> Las metas marcadas **(sugerida, por confirmar)** son una propuesta inicial: dependen de la infraestructura y del uso real.

---

## Convenciones

- **Identificador:** `RNF-[CATEGORÍA]-[NN]`. Ejemplo: `RNF-SEG-01`.
- **Cómo se verifica:** cada requisito dice con qué se comprueba (prueba automática, prueba de carga, revisión, auditoría).
- **Norma:** a qué característica de ISO/IEC 25010:2023 responde cada uno está en [iso-25010.md](../11-quality/iso-25010.md).

| Prefijo | Categoría |
|---------|-----------|
| `SEG` | Seguridad |
| `PRI` | Privacidad y datos personales |
| `REN` | Rendimiento |
| `DIS` | Disponibilidad |
| `TRE` | Tiempo real |
| `OFF` | Uso sin conexión |
| `CON` | Consistencia de los datos |
| `USA` | Usabilidad y compatibilidad |
| `MAN` | Mantenibilidad |
| `AUD` | Auditoría y retención |

---

## Seguridad (`SEG`)

| ID | Requisito | Meta | Cómo se verifica |
|----|-----------|------|------------------|
| RNF-SEG-01 | Las contraseñas se guardan solo como hash | Argon2id, 19 MiB de memoria, 2 iteraciones, paralelismo 1 | Revisión de código y prueba automática |
| RNF-SEG-02 | Los códigos de verificación y los tokens de renovación se guardan solo como hash | Ningún código ni token en texto plano en la base de datos | Revisión del modelo de datos |
| RNF-SEG-03 | El token de acceso dura poco | JWT HS256, llave de 256 bits o más, 15 minutos | Prueba automática |
| RNF-SEG-04 | El token de renovación rota en cada uso | 7 días de vigencia; sesión máxima de 30 días; si se reutiliza un token reemplazado, se revoca la sesión | Prueba automática |
| RNF-SEG-05 | La cuenta se protege contra intentos repetidos | 5 fallos en 15 minutos bloquean 15 minutos, también si llegan a la vez; máximo 20 intentos por IP en 15 minutos (con IPv6, por `/64`) | Prueba automática, con una ráfaga en paralelo |
| RNF-SEG-06 | Toda comunicación va cifrada | Solo HTTPS en todos los entornos expuestos | Revisión de la configuración |
| RNF-SEG-07 | Cada acción valida el permiso en el servidor | Ninguna acción depende solo de ocultar un botón en la interfaz | Pruebas de permisos por rol |
| RNF-SEG-08 | No hay secretos en el código | Llaves y contraseñas solo en variables de entorno | Revisión del repositorio |
| RNF-SEG-09 | Los formularios que suben archivos exigen identidad | PQRSF y postulación solo con cuenta y correo verificado, con límite de envíos por usuario | Prueba automática |
| RNF-SEG-10 | Los formularios públicos resisten el abuso | Límite de envíos por IP y verificación contra bots en el formulario de contacto y en el registro | Prueba automática |
| RNF-SEG-11 | La plataforma resiste ataques de denegación de servicio | Límite de peticiones por IP en la API (300 por minuto, TD-012) y protección delante del servidor (por confirmar el servicio con el despliegue) | Prueba de carga y revisión de la configuración |
| RNF-SEG-12 | Firmar una orden exige confirmar la identidad | Contraseña otra vez al firmar; no se guarda ninguna imagen de firma; código de verificación por orden (ADR-015) | Prueba automática y revisión del modelo |

---

## Privacidad y datos personales (`PRI`)

| ID | Requisito | Meta | Cómo se verifica |
|----|-----------|------|------------------|
| RNF-PRI-01 | Ningún dato personal se guarda sin autorización | La aceptación de la política se registra antes de guardar los datos (Ley 1581 de 2012) | Prueba automática del registro y de la PQRSF |
| RNF-PRI-02 | Queda evidencia de cada autorización | Usuario, versión del documento, fecha e IP | Revisión del modelo de datos |
| RNF-PRI-03 | Los registros del sistema no exponen datos sensibles | Ningún log incluye contraseñas, tokens, códigos ni datos personales completos | Revisión de los logs |
| RNF-PRI-04 | Los documentos personales no son públicos | Hojas de vida y soportes de PQRSF solo para quien los gestiona | Pruebas de permisos |
| RNF-PRI-05 | Los documentos personales no se guardan de más | El archivo de una hoja de vida o de un soporte de PQRSF se borra a los 90 días; el registro se conserva | Prueba del proceso nocturno |

---

## Rendimiento (`REN`)

| ID | Requisito | Meta | Cómo se verifica |
|----|-----------|------|------------------|
| RNF-REN-01 | Las páginas del catálogo cargan rápido | Menos de 3 segundos en una conexión móvil (sugerida, por confirmar) | Medición en navegador |
| RNF-REN-02 | La API responde rápido | El 95 % de las peticiones en menos de 500 ms (sugerida, por confirmar) | Prueba de carga |
| RNF-REN-03 | El buscador responde mientras se escribe | Resultados en menos de 1 segundo (sugerida, por confirmar) | Prueba de carga |
| RNF-REN-04 | La plataforma soporta el uso esperado | Número de usuarios simultáneos (por confirmar con la gerencia) | Prueba de carga |

---

## Disponibilidad (`DIS`)

| ID | Requisito | Meta | Cómo se verifica |
|----|-----------|------|------------------|
| RNF-DIS-01 | La plataforma está disponible en horario comercial | 99,5 % en horario comercial, medido en 30 días (propuesta; por confirmar el horario y la meta con la gerencia) | Chequeo externo y SLO ([observability.md](../13-operations/observability.md#metas-de-disponibilidad-slo)) |
| RNF-DIS-02 | Los datos se respaldan | Fuera del VPS; se pierden menos de 5 minutos de la base y se vuelve en 4 horas (propuesta; por confirmar con la gerencia) | Prueba de restauración mensual ([backup-and-recovery.md](../13-operations/backup-and-recovery.md)) |

---

## Tiempo real (`TRE`)

| ID | Requisito | Meta | Cómo se verifica |
|----|-----------|------|------------------|
| RNF-TRE-01 | Los mensajes del chat llegan al instante | Menos de 2 segundos entre enviar y ver el mensaje (sugerida, por confirmar) | Prueba automática |
| RNF-TRE-02 | Un mensaje no se pierde si la otra persona no está conectada | Queda guardado y se notifica | Prueba automática |
| RNF-TRE-03 | El stock disponible se ve al día | Un cambio de stock o una reserva se refleja en los demás usuarios en segundos (por confirmar el tiempo) | Prueba automática |

---

## Uso sin conexión (`OFF`)

| ID | Requisito | Meta | Cómo se verifica |
|----|-----------|------|------------------|
| RNF-OFF-01 | El catálogo para asesores funciona sin internet | Recorrer y buscar sin conexión después de descargarlo | Prueba en dispositivo sin red |
| RNF-OFF-02 | La actualización baja solo lo que cambió | Solo los archivos y datos modificados desde la última descarga | Prueba automática |
| RNF-OFF-03 | Una descarga cortada no deja el catálogo a medias | Se retoma o se repite; el catálogo anterior sigue usable mientras tanto | Prueba con corte de red |
| RNF-OFF-04 | El catálogo descargado cabe en una tablet | Tamaño máximo de la descarga (por confirmar) | Medición |

---

## Consistencia de los datos (`CON`)

| ID | Requisito | Meta | Cómo se verifica |
|----|-----------|------|------------------|
| RNF-CON-01 | Nunca se reservan más cajas de las que hay | Dos clientes a la vez no pueden apartar la misma última caja de una agencia | Prueba de concurrencia |
| RNF-CON-02 | Las reservas vencen solas | En el carrito, 5 minutos sin cambios. En revisión, 2 horas en horario laboral sin que nadie la tome. Cotizada, 2 horas en horario laboral sin respuesta del cliente | Prueba automática |
| RNF-CON-03 | Un evento repetido no duplica efectos | Quien escucha un evento lo procesa una sola vez aunque llegue dos veces | Prueba automática |
| RNF-CON-04 | Un evento no se pierde si falla la entrega | Se guarda junto con el cambio y se reintenta (patrón Outbox) | Prueba con fallo simulado |
| RNF-CON-05 | Nadie acapara el stock | Solo reservan cuentas vinculadas a un cliente; tope de cajas por presentación, contando el carrito y las cotizaciones abiertas (se propone 50, por confirmar); máximo 2 cotizaciones abiertas por cuenta; máximo 3 cancelaciones al día por cuenta (por confirmar) | Prueba automática |

---

## Usabilidad y compatibilidad (`USA`)

| ID | Requisito | Meta | Cómo se verifica |
|----|-----------|------|------------------|
| RNF-USA-01 | Funciona en celular, tablet y computador | Sin desborde horizontal desde 390 px de ancho | Revisión en cada tamaño |
| RNF-USA-02 | Un solo catálogo y un solo carrito | Mismos componentes y estilos en todas las vistas | Revisión de diseño |
| RNF-USA-03 | Todo en español | Interfaz, avisos y correos en español; sin varios idiomas por ahora | Revisión |
| RNF-USA-04 | Navegadores soportados | Lista de navegadores y versiones (por confirmar) | Pruebas en navegador |
| RNF-USA-05 | Accesibilidad | WCAG 2.2, nivel AA ([design-system.md](../12-ux-ui/design-system.md#accesibilidad-wcag-22-nivel-aa)) | axe en las pruebas de punta a punta y revisión con teclado y lector de pantalla |

---

## Mantenibilidad (`MAN`)

| ID | Requisito | Meta | Cómo se verifica |
|----|-----------|------|------------------|
| RNF-MAN-01 | Cada módulo es dueño de sus datos | Ningún módulo lee las tablas de otro; usa su interfaz pública o sus eventos | Revisión de código |
| RNF-MAN-02 | El formato del ERP no se filtra | Solo Integración con el ERP conoce los nombres y códigos del ERP | Revisión de código |
| RNF-MAN-03 | Las fechas se guardan con zona horaria | `timestamptz` en todas las fechas | Revisión del modelo de datos |

---

## Auditoría y retención (`AUD`)

| ID | Requisito | Meta | Cómo se verifica |
|----|-----------|------|------------------|
| RNF-AUD-01 | Las acciones sensibles quedan registradas | Quién, qué, sobre qué, valor anterior, valor nuevo y cuándo | Revisión de la auditoría |
| RNF-AUD-02 | Los archivos guardan su historia | Cada reemplazo crea una versión y una entrada en el registro de cambios. El archivo de una imagen vieja del catálogo se borra a los 45 días; su registro se conserva siempre | Prueba automática |
| RNF-AUD-03 | Los datos de seguridad se purgan a tiempo | Intentos de inicio de sesión: 90 días; sesiones, tokens y códigos vencidos: 30 días | Prueba del proceso nocturno (`SecurityPurgeTests`, en el monorepo) |
| RNF-AUD-04 | La evidencia no se borra | Auditoría, historial de estados y aceptación de políticas se conservan | Revisión del proceso de purga |
