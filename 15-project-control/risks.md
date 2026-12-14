# Riesgos — Plataforma Distrialdana

> Lo que puede salir mal en el proyecto, qué tan probable es, cuánto dolería y qué se hace al respecto.
>
> **Revisado:** 2026-11-21. **Documento vivo:** se revisa al terminar cada versión y cuando algo cambia.

---

## Cómo se mide

| | Impacto bajo | Impacto medio | Impacto alto |
|---|:---:|:---:|:---:|
| **Probabilidad alta** | 🟡 Moderado | 🔴 Alto | 🔴 Crítico |
| **Probabilidad media** | 🟢 Bajo | 🟡 Moderado | 🔴 Alto |
| **Probabilidad baja** | 🟢 Bajo | 🟢 Bajo | 🟡 Moderado |

**Estrategias:** **Mitigar** (bajar la probabilidad o el impacto) · **Aceptar** (anotar y vigilar) · **Transferir** (que lo asuma otro, por contrato o servicio) · **Evitar** (cambiar el plan para que no pase).

---

## Resumen

| ID | Riesgo | Categoría | Nivel | Estrategia | Estado |
|----|--------|-----------|:-----:|------------|--------|
| [R-001](#r-001) | La fase 2 no se aprueba o se aprueba recortada | Negocio | 🔴 Alto | Mitigar | Activo |
| [R-002](#r-002) | El ERP no permite integrarse como se necesita | Externo | 🔴 Crítico | Mitigar | Activo |
| [R-003](#r-003) | El stock de la plataforma y el del ERP no coinciden | Técnico | 🔴 Alto | Mitigar | Activo |
| [R-004](#r-004) | Una sola persona desarrolla y opera, en etapa práctica | Equipo | 🔴 Alto | Mitigar | Activo |
| [R-005](#r-005) | Los tenderos no adoptan la plataforma | Negocio | 🔴 Alto | Mitigar | Activo |
| [R-006](#r-006) | Los asesores no atienden a tiempo y las cotizaciones vencen | Negocio | 🟡 Moderado | Mitigar | Activo |
| [R-007](#r-007) | Un solo VPS: si se cae, se cae todo | Técnico | 🟡 Moderado | Mitigar | Activo |
| [R-008](#r-008) | El plan del VPS no alcanza para la carga real | Técnico | 🟡 Moderado | Mitigar | Activo |
| [R-009](#r-009) | Se exponen datos personales | Legal | 🔴 Alto | Mitigar | Activo |
| [R-010](#r-010) | Clientes que acaparan stock con órdenes falsas | Negocio | 🟡 Moderado | Mitigar | Activo |
| [R-011](#r-011) | Se pasa el límite de correos del proveedor | Técnico | 🟡 Moderado | Mitigar | Activo |
| [R-012](#r-012) | Las tablets son iPad: costo anual y otra forma de instalar | Externo | 🟢 Bajo | Aceptar | Activo |
| [R-013](#r-013) | El alcance crece mientras se construye | Negocio | 🟡 Moderado | Evitar | Activo |
| [R-014](#r-014) | Un plan gratuito cambia o se queda corto | Externo | 🟢 Bajo | Aceptar | Activo |
| [R-015](#r-015) | La documentación y el código se separan | Técnico | 🟡 Moderado | Mitigar | Activo |
| [R-016](#r-016) | La versión local de las órdenes de compra falla o se pierden sus datos antes de migrarla | Técnico | 🟡 Moderado | Mitigar | Activo |

---

## Fichas

### R-001

**La fase 2 no se aprueba, o se aprueba con menos presupuesto o tiempo del que necesita.**

| Campo | Valor |
|-------|-------|
| Probabilidad / impacto | Media / Alto → 🔴 Alto |
| Mitigación | Llevar a la gerencia una propuesta por versiones ([roadmap](./roadmap.md)) para que pueda aprobar por partes; mostrar el valor del núcleo (cotizaciones) primero; costos de infraestructura bajos con planes gratuitos |
| Contingencia | Aprobar solo v0.1 y v0.2 como piloto, y decidir lo demás con resultados |
| Señal | La reunión con la gerencia se aplaza o pide recortar |
| Pregunta relacionada | [Q-001](./open-questions.md#q-001) |

### R-002

**El ERP no tiene API ni avisos, o sus reportes no traen lo que la plataforma necesita** (nombre comercial, stock al día, maestro de productos).

| Campo | Valor |
|-------|-------|
| Probabilidad / impacto | Alta / Alto → 🔴 Crítico |
| Mitigación | El diseño ya funciona solo con reportes subidos a mano ([seq-erp-import](../08-uml/diagrams/seq-erp-import.md)); la API y los avisos son opcionales. Pedir muestras reales de los reportes **antes** de construir la importación (sin subirlas a este repositorio) |
| Contingencia | Completar en la plataforma lo que el ERP no trae (nombre comercial, imágenes); stock con la frecuencia que permitan los reportes |
| Señal | El proveedor del ERP no responde o dice que no exporta lo necesario |
| Pregunta relacionada | [Q-030](./open-questions.md#q-030), [Q-033](./open-questions.md#q-033), [Q-035](./open-questions.md#q-035) |

### R-003

**El stock que muestra la plataforma no es el real**: se reserva o se cotiza lo que ya no hay, o se esconde lo que sí hay.

| Campo | Valor |
|-------|-------|
| Probabilidad / impacto | Alta / Medio → 🔴 Alto |
| Mitigación | Una sola fuente que manda ([05-catalog.dbml](../06-data/models/05-catalog.dbml)); la cotización la revisa un asesor, que puede ajustar antes de que sea pedido; mostrar la fecha de la última actualización |
| Contingencia | Desactivar la reserva y dejar solo la cotización mientras se corrige |
| Señal | Pedidos que no se pueden despachar por falta de mercancía |
| Pregunta relacionada | [Q-031](./open-questions.md#q-031) |

### R-004

**Una sola persona diseña, desarrolla y opera la plataforma, y está en etapa práctica.**

Que sea una sola persona es una decisión aceptada, no el problema: un monolito modular, bien documentado y automatizado, lo puede llevar una persona. El riesgo está en tres cosas concretas:

| Frente | Qué puede pasar |
|--------|-----------------|
| **Capacidad** | Son 56 historias en seis versiones, más la operación (alertas, respaldos, actualizaciones), con el tiempo de una sola persona. Sin herramientas que multipliquen su trabajo, el roadmap se alarga |
| **Continuidad** | La etapa práctica tiene fecha de fin. Si para entonces no está definido quién mantiene la plataforma, la empresa queda con un sistema en producción y nadie que lo conozca |
| **Conocimiento concentrado** | Si la persona se enferma o no está disponible, nadie más sabe operar la plataforma |

| Campo | Valor |
|-------|-------|
| Probabilidad / impacto | Media / Alto → 🔴 Alto |
| Mitigación de la capacidad | **Licencia de una herramienta de IA para desarrollo** ([costs.md](./costs.md#licencia-de-ia)): genera y revisa código, pruebas y documentación con la misma calidad de esta documentación, que se hizo así. Roadmap por versiones que se puede ajustar a la capacidad real |
| Mitigación de la continuidad | Decidir **antes de que termine la etapa práctica** quién mantiene la plataforma después ([Q-060](./open-questions.md#q-060)). Esta documentación, el onboarding ([technical-onboarding.md](../14-training/technical-onboarding.md)) y los runbooks ([runbooks.md](../13-operations/runbooks.md)) permiten que otra persona continúe si hiciera falta |
| Mitigación del conocimiento | Automatización (CI, respaldos, alertas) para que el día a día no dependa de la memoria de nadie. Accesos y secretos en un gestor de contraseñas que también tenga la gerencia |
| Contingencia | Una persona de la empresa que conozca los runbooks básicos para lo urgente: reiniciar, volver a la versión anterior, avisar (por confirmar quién) |
| Señal | La fecha de fin de la práctica se acerca sin una decisión; versiones que se atrasan una tras otra; alertas sin atender fuera de horario |
| Pregunta relacionada | [Q-001](./open-questions.md#q-001), [Q-060](./open-questions.md#q-060), [Q-061](./open-questions.md#q-061) |

### R-005

**Los tenderos no usan la plataforma** y siguen pidiendo por teléfono o WhatsApp.

| Campo | Valor |
|-------|-------|
| Probabilidad / impacto | Media / Alto → 🔴 Alto |
| Mitigación | La web del cliente se basa en lo que mejor funcionó del prototipo; el asesor enseña en la visita; videos cortos por WhatsApp; piloto con un grupo de tenderos antes de ampliar ([training-plan.md](../14-training/training-plan.md)) |
| Contingencia | El asesor crea la cotización por el cliente desde el panel (por confirmar si se agrega) |
| Señal | En el piloto, menos del 70 % de las cotizaciones pasan por la plataforma |

### R-006

**Los asesores no toman las solicitudes a tiempo** y las cotizaciones se cancelan solas a las 2 horas.

| Campo | Valor |
|-------|-------|
| Probabilidad / impacto | Media / Medio → 🟡 Moderado |
| Mitigación | Recordatorios a los 15 min y a la hora, también al supervisor; tablero de solicitudes sin tomar por agencia; el horario real de los asesores ([Q-010](./open-questions.md#q-010)) |
| Contingencia | Ajustar los plazos con la gerencia (son configurables) |
| Señal | Muchas cancelaciones por `review_expired` |

### R-007

**Todo corre en un solo VPS**: si falla, se cae la plataforma completa.

| Campo | Valor |
|-------|-------|
| Probabilidad / impacto | Baja / Alto → 🟡 Moderado |
| Mitigación | Respaldos fuera del VPS con pérdida de minutos; monitoreo externo; runbook para levantar un VPS nuevo en 4 horas, ensayado cada mes ([backup-and-recovery.md](../13-operations/backup-and-recovery.md)) |
| Contingencia | [El VPS no vuelve](../13-operations/runbooks.md#el-vps-no-vuelve) |
| Señal | Caídas repetidas del proveedor |

### R-008

**El plan del VPS no alcanza** para el uso real y la plataforma se pone lenta en el pico.

| Campo | Valor |
|-------|-------|
| Probabilidad / impacto | Media / Medio → 🟡 Moderado. La primera prueba de carga lo confirmó con el KVM 2: no cumple ni el uso normal ([performance-testing.md](../11-quality/performance-testing.md#primera-medición-catálogo)). Con el catálogo optimizado, el KVM 4 aguanta 2.600 usuarios con p95 de 4 ms y la base usa menos de un tercio de su CPU ([segunda medición](../11-quality/performance-testing.md#segunda-medición-catálogo-optimizado)). Con el carrito, el p95 con 2.600 usuarios sigue por debajo de 5 ms ([cuarta medición](../11-quality/performance-testing.md#cuarta-medición-el-carrito)). No baja más porque faltan medir las cotizaciones, los demás módulos y el VPS real |
| Mitigación | Contratar el KVM 4 (por confirmar con la gerencia); consultas del catálogo optimizadas (hecho, 2026-11-30); medir cada módulo nuevo con k6 antes de su versión; repetir la prueba de carga en QA con todos los servicios; imágenes por Cloudflare |
| Contingencia | Subir al KVM 8 (unos minutos de corte) |
| Señal | p95 cerca de 500 ms o memoria sobre el 80 % en el tablero |

### R-009

**Se exponen datos personales** de clientes, empleados o postulantes.

| Campo | Valor |
|-------|-------|
| Probabilidad / impacto | Baja / Alto → 🟡 Moderado, tratado como 🔴 Alto por la ley |
| Mitigación | Permisos en el servidor por rol y por recurso, pruebas de abuso, ZAP, ASVS nivel 2 en lo sensible ([security-testing.md](../11-quality/security-testing.md)); archivos personales borrados a los 90 días; registros sin datos personales |
| Contingencia | [Datos personales expuestos](../13-operations/incident-management.md#datos-personales-expuestos), con el reporte a la SIC |
| Señal | Accesos raros en la auditoría; hallazgos altos de seguridad |
| Pregunta relacionada | [Q-050](./open-questions.md#q-050), [Q-052](./open-questions.md#q-052) |

### R-010

**Clientes que apartan todo el stock** con carritos o cotizaciones que no piensan confirmar.

| Campo | Valor |
|-------|-------|
| Probabilidad / impacto | Media / Medio → 🟡 Moderado |
| Mitigación | Solo reservan cuentas vinculadas, tope por presentación, máximo 2 cotizaciones abiertas, máximo 3 cancelaciones al día (por confirmar), reserva de 5 minutos y suspensión por órdenes falsas (`RNF-CON-05`) |
| Contingencia | Suspender las reservas del cliente a mano |
| Señal | Muchas cancelaciones por posible orden falsa |
| Pregunta relacionada | [Q-015](./open-questions.md#q-015), [Q-018](./open-questions.md#q-018) |

### R-011

**Se pasa el límite diario de correos** de Gmail (~500) o de Google Workspace (~2.000 por usuario) y dejan de salir los códigos y avisos.

| Campo | Valor |
|-------|-------|
| Probabilidad / impacto | Media / Medio → 🟡 Moderado |
| Mitigación | Solo van por correo los avisos importantes; alerta de correos fallidos; elegir el proveedor según el volumen ([deployment.md](../05-architecture/deployment.md#por-confirmar)) |
| Contingencia | [Los correos no salen](../13-operations/runbooks.md#los-correos-no-salen); cambiar de proveedor |
| Señal | La cola de correos crece cada día |
| Pregunta relacionada | [Q-045](./open-questions.md#q-045) |

### R-012

**Las tablets son iPad**: hace falta la cuenta de Apple Developer (99 dólares al año) y distribuir por TestFlight o de forma ad hoc.

| Campo | Valor |
|-------|-------|
| Probabilidad / impacto | Baja / Bajo → 🟢 Bajo |
| Estrategia | Aceptar: Expo construye para los dos sistemas sin cambiar el código |
| Pregunta relacionada | [Q-008](./open-questions.md#q-008) |

### R-013

**El alcance crece mientras se construye**: el prototipo tiene más funciones que las de la fase 2 (estadísticas, viáticos, informes) y es fácil ir sumando.

| Campo | Valor |
|-------|-------|
| Probabilidad / impacto | Media / Medio → 🟡 Moderado |
| Mitigación | El alcance está escrito ([scope.md](../01-context/scope.md)); lo nuevo entra como historia en una versión futura del [roadmap](./roadmap.md), no en la que está en curso |
| Señal | Una versión que se alarga por "solo una cosa más" |
| Pregunta relacionada | [Q-025](./open-questions.md#q-025) |

### R-014

**Un plan gratuito cambia sus condiciones o se queda corto**: Grafana Cloud, Cloudflare R2, GitHub Actions o Expo.

| Campo | Valor |
|-------|-------|
| Probabilidad / impacto | Media / Bajo → 🟢 Bajo |
| Estrategia | Aceptar: el consumo se revisa cada mes ([maintenance.md](../13-operations/maintenance.md#cada-mes)); los planes pagos de entrada son baratos y todo usa estándares (S3, OpenTelemetry) que permiten cambiar de proveedor |

### R-015

**La documentación y el código se separan**: el código cambia una regla y el documento no.

| Campo | Valor |
|-------|-------|
| Probabilidad / impacto | Alta / Medio → 🔴 Alto, bajado a 🟡 por la mitigación |
| Mitigación | La revisión de código exige actualizar el documento en el mismo trabajo ([code-review.md](../11-quality/code-review.md#reglas-del-negocio)); los contratos se validan contra el código en el CI |
| Señal | Preguntas "¿cuál está bien, el documento o el código?" |

### R-016

**La versión local de las órdenes de compra falla o se pierden sus datos** antes de migrarla a la fase 2 ([local-purchase-orders.md](../01-context/local-purchase-orders.md)).

| Campo | Valor |
|-------|-------|
| Probabilidad / impacto | Media / Alto → 🟡 Moderado |
| Causas | Todo vive en un solo computador; el respaldo fuera de él depende de que alguien copie la carpeta a una USB; los PIN están en texto plano en ese equipo; corre por HTTP en la red de la oficina; la firma es una imagen que se puede copiar |
| Mitigación | Mientras llega la v0.3: copiar la carpeta de datos fuera del equipo cada semana (por confirmar quién), mantener la red como privada, usar PIN de varios dígitos y no compartir el equipo. En la v0.3, migrar todo y apagarla ([roadmap.md](./roadmap.md#v03--compras)) |
| Señal | El computador se daña o se formatea, la copia más reciente es vieja, o aparece una orden firmada que nadie reconoce |
