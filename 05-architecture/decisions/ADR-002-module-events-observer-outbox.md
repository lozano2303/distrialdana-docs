# ADR-002 — Comunicación entre módulos con Observer y Outbox

- **Fecha:** 2026-11-19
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
- Qué eventos van por Observer y cuáles por Outbox se define evento por evento (por confirmar).

**Documentos afectados:**
- [domain-events.md](../../02-domain/domain-events.md)
- [non-functional.md](../../04-requirements/non-functional.md): `RNF-CON-03`, `RNF-CON-04`
