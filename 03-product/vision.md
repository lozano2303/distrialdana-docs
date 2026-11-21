# Visión del producto — Plataforma Distrialdana

> Hacia dónde va la plataforma, con qué principios se decide y cómo se sabe si funcionó.
>
> **Estado:** borrador, para validar con la gerencia.

---

## Declaración de visión

> **Para** los tenderos que le compran a Distrialdana y el equipo que los atiende,
> **que** hoy piden en la visita del asesor y trabajan con presentaciones, hojas de cálculo y papel,
> **la Plataforma Distrialdana** es el lugar único donde se consulta el catálogo, se cotiza, se organizan las rutas y se aprueban las compras,
> **que** permite pedir en cualquier momento, ahorra horas de trabajo manual y deja un registro de todo.
> **A diferencia de** las presentaciones y hojas de cálculo de hoy, **nuestra plataforma** muestra el stock real, calcula sola lo repetitivo y funciona en el celular del tendero y en la tablet del asesor, también sin señal.

---

## Pilares

| Pilar | Qué significa | Dónde se ve |
|-------|---------------|-------------|
| **El tendero pide cuando lo necesita** | No depende de la visita para hacer un pedido | Catálogo y cotizaciones ([wireframes](../12-ux-ui/wireframes.md#1-catálogo-en-el-celular)) |
| **El asesor vende con mejores herramientas** | Catálogo que busca y funciona sin señal; solicitudes ordenadas en un solo lugar | App de campo y panel del asesor |
| **Lo repetitivo lo hace la plataforma** | Festivos, semanas del ciclo, plazos, consecutivos, correos | Mercadeo, compras, plazos de las cotizaciones |
| **Todo deja registro** | Quién hizo qué y cuándo; nada se pierde entre archivos | Auditoría, historiales, firma electrónica |
| **Los datos se cuidan** | Datos personales con permisos, evidencia y borrado a tiempo | [security-rules.md](../00-governance/security-rules.md) |

---

## Principios del producto

Cuando haya que decidir entre dos caminos, se elige con estos principios:

1. **El negocio manda sobre la técnica.** Cajas, no unidades; la cotización no es un pedido; el asesor pone el precio. La plataforma se adapta a cómo vende la empresa.
2. **Complementa la visita, no la reemplaza.** El asesor sigue siendo la relación con el tendero; la plataforma le da herramientas.
3. **Simple para el tendero.** Si un paso necesita explicación, se rediseña el paso antes que escribir la explicación.
4. **Honesta.** Muestra el stock real, los tiempos reales y lo que pasó; no promete lo que la operación no cumple.
5. **Barata de operar.** Una persona y un servidor deben poder mantenerla ([costs.md](../15-project-control/costs.md)).
6. **Por versiones.** Se entrega en partes que ya sirven, empezando por el núcleo ([roadmap](../15-project-control/roadmap.md)).

---

## Roadmap

El orden de construcción, las historias de cada versión y el piloto están en [15-project-control/roadmap.md](../15-project-control/roadmap.md):

**v0.1** Fundaciones → **v0.2** Cotizaciones y piloto → **v0.3** Compras → **v0.4** Mercadeo y app de campo → **v0.5** Atención al cliente → **v0.6** Ciclo del pedido → **v1.0** Todas las agencias.

---

## Indicadores de éxito

| Indicador | Cómo se mide | Meta (por confirmar con la gerencia) | Pilar |
|-----------|--------------|--------------------------------------|-------|
| **% de cotizaciones por la plataforma** (métrica principal) | Cotizaciones en la plataforma sobre el total de la agencia | 70 % en la agencia piloto al terminar el piloto | El tendero pide cuando lo necesita |
| Tiempo para tomar una solicitud | De enviada a tomada, en horario laboral | La mayoría antes de 15 minutos | El asesor vende con mejores herramientas |
| Cotizaciones que vencen sin atender | Canceladas por `review_expired` | Menos del 5 % | El asesor vende con mejores herramientas |
| Tiempo para armar las rutas del mes | Medido antes y después, con la coordinación | La mitad o menos | Lo repetitivo lo hace la plataforma |
| Tiempo entre crear y aprobar una orden de compra | Del registro de la orden | Menos de un día hábil | Lo repetitivo lo hace la plataforma |
| PQRSF con respuesta | Respondidas sobre recibidas | 100 % dentro del plazo | Todo deja registro |
| Disponibilidad | SLO en horario comercial | 99,5 % | — ([observability.md](../13-operations/observability.md#metas-de-disponibilidad-slo)) |

Antes de salir, se mide **cómo está hoy** cada indicador que se pueda (por ejemplo, cuánto tarda la coordinación en armar el mes), para poder comparar.
