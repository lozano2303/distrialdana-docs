# ADR-002 — Comunicación entre módulos con Observer y Outbox

- **Fecha:** 2026-11-19 (actualizada el 2026-11-27: cómo quedó el Outbox)
- **Estado:** Aceptada
- **Autor:** Cristofer Lozano

---

## Contexto

Los módulos necesitan enterarse de lo que pasa en otros: una cotización confirmada mueve el stock, casi todo genera una notificación, una importación del ERP actualiza el catálogo y los clientes ([eventos del dominio](../../02-domain/domain-events.md)). Si un módulo llama directamente a otro para todo, quedan acoplados.

---

## Decisión

**Decidimos:** que los módulos se comuniquen por **eventos de dominio**:
- **Observer:** el módulo publica el evento dentro del mismo proceso y los interesados reaccionan.
- **Outbox:** cuando la reacción no se puede perder (por ejemplo, avisar o mover stock), el evento se guarda en una tabla del mismo módulo, **en la misma transacción** que el cambio, y el worker lo entrega después y reintenta si falla.

Para consultar datos de otro módulo se usa su interfaz pública, nunca sus tablas.

**Por qué:** Observer es simple para lo inmediato; Outbox garantiza que un evento no se pierda si falla algo después de guardar el cambio, sin necesitar un intermediario de mensajes externo.

---

## Alternativas evaluadas

| Alternativa | A favor | En contra | Por qué no |
|-------------|---------|-----------|------------|
| Observer + Outbox | Sin infraestructura extra; no se pierden eventos | Hay que escribir el worker y la tabla de salida | — (elegida) |
| Llamadas directas entre módulos | Lo más simple de escribir | Acopla los módulos entre sí | Rompe los límites del dominio |
| Intermediario de mensajes (Kafka, RabbitMQ) | Muy robusto y escalable | Otro sistema para operar | Sobredimensionado para un monolito |

---

## Consecuencias

**Positivas:**
- Un módulo nuevo puede escuchar eventos sin tocar al que los publica.
- Los eventos guardados sirven de rastro de lo que pasó.

**Negativas o costos:**
- Quien escucha debe tolerar recibir el mismo evento dos veces sin duplicar efectos (`RNF-CON-03`).
- Lo que va por Outbox no es instantáneo: tarda lo que tarde el worker en entregarlo.
- Qué eventos van por Observer y cuáles por Outbox: ver [Cómo quedó el Outbox](#cómo-quedó-el-outbox) (TD-005).

**Documentos afectados:**
- [domain-events.md](../../02-domain/domain-events.md)
- [non-functional.md](../../04-requirements/non-functional.md): `RNF-CON-03`, `RNF-CON-04`

---

## Cómo quedó el Outbox

- **Fecha:** 2026-11-27

**Qué se usa:** el registro de publicaciones de **Spring Modulith** (`spring-modulith-starter-jdbc`), en lugar de una tabla de salida escrita a mano. Hace lo que pide esta decisión sin código propio:

| Pieza | Cómo |
|-------|------|
| Dónde se guarda | `platform.event_publication`: una fila por evento y por cada listener, en la misma transacción que el cambio. La tabla la crea Flyway, no la aplicación: `schema-initialization.enabled: false` va explícito, porque si falta la propiedad Modulith intenta crearla |
| Quién lo atiende | Un `@ApplicationModuleListener`: corre después de confirmar, aparte de la petición, en su propia transacción. Si termina, la fila queda completada |
| Si falla o el proceso se cae | La fila queda pendiente. El worker reenvía cada 5 minutos las que lleven más de 5 minutos pendientes |
| Limpieza | El worker borra cada noche, a las 2:45 a. m., las completadas de hace más de 7 días |
| Repetidos | Cada evento lleva un `eventId`. Quien escucha lo usa para no repetir el efecto, por ejemplo con la llave única de los avisos |

**TD-005, decidido:** todo evento que otro módulo escucha va por el Outbox. No queda ningún caso de Observer puro entre módulos: lo que un módulo hace dentro de su propia transacción no es un evento. Si aparece un listener que no necesita garantía, se decide en su momento.

### Los correos de Security

- **Fecha:** 2026-11-27

Los avisos que van por correo salen de la cola de notificaciones (`email_delivery`), que el worker envía con reintentos. Los correos de la cuenta que manda Security (los códigos, "ya tienes cuenta" y "tu correo cambió") **no** pasan por ella y los sigue enviando Security en el momento:

- Si Security llamara a notificaciones, los dos módulos dependerían uno del otro. Notificaciones ya depende de Security porque escucha sus eventos, y Spring Modulith no acepta ciclos.
- Si fueran por evento, el código quedaría guardado en `platform.event_publication`, con el resto del evento.

Si uno de esos correos falla, la persona pide otro código. El de "tu contraseña cambió" sí pasó a la cola: no lleva código y sale del evento `PasswordChanged`.

