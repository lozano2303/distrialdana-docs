# Plan de capacitación — Plataforma Distrialdana

> A quién se capacita, en qué, cómo y cuándo; cómo se sale a producción con un piloto y cómo se sabe si la capacitación funcionó.
>
> **Estado:** borrador. Las fechas, la agencia piloto y las personas se definen con la gerencia (por confirmar).

---

## Por rol

| Rol | Qué aprende | Cómo | Duración | Guía |
|-----|-------------|------|:--------:|------|
| **Asesor comercial** | Tomar solicitudes, poner precios, chat, plazos, cancelar por inactividad, pedidos; catálogo sin internet en la tablet; **enseñarle al tendero** | Sesión práctica en grupo, con su tablet | 2 h | [asesor](./user-guides/sales-advisor.md) |
| **Mercaderista** | Instalar y actualizar la app, descargar el catálogo, ver la ruta del día, qué hacer sin internet | Sesión práctica corta, con su tablet | 45 min | [mercaderista](./user-guides/merchandiser.md) |
| **Coordinador de mercadeo** | Ruta base, calendario, ausencias, planillas, recepción, importaciones y avisos | Sesión práctica individual | 2 h | [coordinador](./user-guides/marketing-coordinator.md) |
| **Compras: quien elabora y aprobador** | Crear órdenes, firmar por lote con la contraseña, recurrentes, recibida, pagada, anular, verificar | Sesión práctica individual | 1 h 30 min | [compras](./user-guides/purchasing.md) |
| **Tesorería** | Ver las órdenes aprobadas, verificar el código, descargar los PDF; el correo que llega al firmar | Sesión corta | 30 min | [tesorería](./user-guides/treasury.md) |
| **Recursos humanos** | PQRSF, postulaciones y mensajes: listar, responder, marcar; qué pasa a los 90 días con los archivos | Sesión corta | 45 min | [recursos humanos](./user-guides/human-resources.md) |
| **Administrador** | Usuarios y roles, desbloqueo, agencias y cobertura, catálogo e imágenes, importaciones del ERP, plantillas de avisos, auditoría, suspensión de reservas | Sesión práctica individual | 3 h | [administrador](./user-guides/admin.md) |
| **Tendero** | Ingresar, registrar su negocio, armar el carrito, solicitar, conversar, confirmar y seguir el pedido | **Sin sesión:** ayuda dentro de la plataforma, videos cortos por WhatsApp y su asesor en la visita | 3 videos de menos de 2 min | [tendero](./user-guides/customer.md) |

- Las sesiones son **prácticas**: cada persona hace sus tareas en la plataforma, no mira una presentación.
- Cada sesión termina con una **prueba práctica corta**: hacer tres tareas clave de su guía sin ayuda.
- Quien no pudo asistir tiene la guía y una sesión de repaso.

### El tendero

El tendero no va a ir a una capacitación ni va a leer un manual. Aprende así:

| Medio | Qué cubre |
|-------|-----------|
| **Ayuda en la plataforma** | Textos cortos en cada paso ("Sus cajas quedan reservadas 5 minutos"), estados vacíos que dicen qué hacer, mensajes de error claros ([interaction-patterns.md](../12-ux-ui/interaction-patterns.md)) |
| **Videos cortos** (menos de 2 min) | 1: Ingresar y registrar su negocio. 2: Armar el carrito y solicitar la cotización. 3: Conversar con el asesor y confirmar el pedido. Se graban con datos ficticios y se comparten por WhatsApp |
| **Su asesor** | En la visita le muestra la plataforma en su celular y le ayuda con la primera cotización |

---

## Dónde se practica

QA corre en el equipo de desarrollo ([environments.md](../10-devops/environments.md)), así que no sirve para que practique el personal. Propuesta:

- **Antes de abrir la plataforma**, el VPS de producción corre unos días con **datos ficticios** como ambiente de **ensayo**: ahí se hacen las sesiones.
- Antes de salir de verdad, la base se vacía y se cargan los datos reales con las importaciones del ERP.
- Después de la salida, las sesiones de repaso se hacen con la guía y cuentas de práctica en un ambiente de ensayo aparte (por confirmar si hace falta y cuánto cuesta).

Así nunca se practica sobre datos reales ni se mezclan con los de práctica.

---

## Piloto

**Primero una agencia, después todas.**

| Fase | Duración | Qué pasa |
|------|:--------:|----------|
| **1. Ensayo** | 1 semana | Sesiones de todos los roles internos en el ambiente de ensayo. Se corrigen las guías con lo que preguntan |
| **2. Piloto** | 2 a 4 semanas | Una agencia (por confirmar cuál) usa la plataforma con sus asesores, mercaderistas y un grupo de tenderos. Las demás siguen como hoy. Compras, tesorería y recursos humanos, que no dependen de la agencia, empiezan aquí |
| **3. Ajuste** | 1 semana | Se arregla lo que el piloto encontró y sale como versión de parche |
| **4. Todas las agencias** | Por agencia, una cada semana (por confirmar) | Las demás agencias, con lo aprendido del piloto |

### Durante el piloto

- **Soporte cercano:** un canal directo (grupo de la empresa, por confirmar) para preguntas y fallas, atendido en horario comercial.
- **Una revisión corta cada semana** con los asesores de la agencia: qué funciona, qué no, qué confunde.
- Se puede volver a la forma anterior de trabajar si algo crítico falla (por confirmar con la gerencia).

### Para pasar a todas las agencias

| Criterio | Meta (por confirmar) |
|----------|----------------------|
| Cotizaciones de la agencia piloto hechas por la plataforma | Al menos el 70 % en la última semana |
| Tiempo para tomar una solicitud, en horario laboral | La mayoría antes del primer recordatorio (15 min) |
| Incidentes P1 en las últimas 2 semanas | Ninguno |
| Preguntas de soporte por semana | Bajando |
| Asesores que pasan la prueba práctica | Todos |

---

## Cómo se sabe si funcionó

| Qué se mide | De dónde sale |
|-------------|---------------|
| Personas que pasaron la prueba práctica, por rol | Registro de las sesiones |
| Uso: cotizaciones, firmas, planillas hechas en la plataforma | Tablero de negocio ([observability.md](../13-operations/observability.md#tableros)) |
| Errores que comete la gente (validaciones que fallan una y otra vez en el mismo paso) | Métricas de la API |
| Preguntas de soporte, agrupadas por tema | Registro del canal de soporte |

Si un tema concentra muchas preguntas, se mejora la pantalla o el texto de ayuda antes que la capacitación: casi siempre el problema es la pantalla.

---

## Mantener al día

- Cada versión que cambia algo visible actualiza la guía del rol afectado **en el mismo trabajo**.
- Si cambia mucho, se graba de nuevo el video del tendero o se hace una sesión corta de lo nuevo.
- Las personas nuevas en la empresa reciben su guía y una sesión individual con alguien de su mismo rol.
