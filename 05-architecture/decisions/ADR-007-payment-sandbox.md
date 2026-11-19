# ADR-007 — Pasarela de pagos de prueba: CapySoft Payment Sandbox

- **Fecha:** 2026-11-19
- **Estado:** Aceptada
- **Autor:** Cristofer Lozano

---

## Contexto

Al confirmar una cotización el cliente elige la forma de pago. Todavía no está decidido si la fase 2 cobra en línea (por confirmar). Mientras tanto, hace falta poder diseñar y probar el flujo de pago sin dinero real.

---

## Decisión

**Decidimos:** usar **CapySoft Payment Sandbox** como pasarela **solo de pruebas**. Es una pasarela simulada del proyecto anterior del equipo.

**Por qué:** permite construir y probar el flujo completo (crear el cobro, recibir la respuesta, manejar el rechazo) sin contratar todavía una pasarela real ni manejar datos de tarjetas.

La pasarela real, si se cobra en línea, se elegirá con otro ADR (por confirmar).

---

## Alternativas evaluadas

| Alternativa | A favor | En contra | Por qué no |
|-------------|---------|-----------|------------|
| CapySoft Payment Sandbox | Ya existe; sin costo; sin datos reales | Solo sirve para pruebas | — (elegida para pruebas) |
| Modo de pruebas de una pasarela real | Igual al entorno real | Obliga a elegir proveedor ya | Todavía no se sabe si se cobra en línea |
| No probar pagos | Nada que construir | El flujo queda sin probar | Deja un riesgo abierto |

---

## Consecuencias

**Positivas:**
- El flujo de pago se puede probar desde el principio.

**Negativas o costos:**
- Si se cobra en línea, habrá que integrar una pasarela real y escribir su ADR.
- Si se paga en línea, cancelar un pedido implica devolver el dinero ([reglas del pedido](../../02-domain/entities-and-rules.md)).

**Documentos afectados:**
- [scope.md](../../01-context/scope.md): "Pagos en línea" en "Por definir".
