# 15-project-control — Control del proyecto

> Lo que falta decidir, lo que puede salir mal, de qué dependemos, en qué orden se construye y en qué estado está la documentación. La diferencia entre un proyecto que se entrega y uno que "se sigue atrasando".

---

## Principio

**Lo pendiente se ve en un solo lugar.** Cada documento marca **(por confirmar)** justo al lado del dato que falta ([documentation-rules.md](../00-governance/documentation-rules.md)); eso sirve al leer, pero hay más de 400 marcas repartidas en 60 archivos. Aquí se juntan como preguntas únicas, con quién las responde y qué bloquean, para que una reunión con la gerencia desbloquee decenas de una vez.

---

## Documentos en esta sección

| Archivo | Responde | Estado |
|---------|----------|--------|
| [CHANGELOG.md](./CHANGELOG.md) | Registro de cambios de esta carpeta | ✅ |
| [open-questions.md](./open-questions.md) | ¿Qué falta decidir, quién lo decide y qué bloquea? Incluye la agenda para la gerencia | Vivo |
| [risks.md](./risks.md) | ¿Qué puede salir mal y qué se hace al respecto? | Vivo |
| [dependencies.md](./dependencies.md) | ¿De quién y de qué dependemos que no controlamos? | Vivo |
| [costs.md](./costs.md) | ¿Cuánto cuesta operar y construir la plataforma: servicios, licencias y equipo? | Borrador |
| [roadmap.md](./roadmap.md) | ¿En qué orden se construye y qué entra en cada versión? | Borrador |
| [technical-backlog.md](./technical-backlog.md) | ¿Qué pendientes técnicos y de documentación hay? | Vivo |
| [documentation-status.md](./documentation-status.md) | ¿En qué estado está cada carpeta de esta documentación? | Vivo |

"Vivo" quiere decir que se actualiza siempre: cuando se responde una pregunta, aparece un riesgo o se cierra un pendiente.

---

## Cómo se usa

| Cuando… | Se hace |
|---------|---------|
| Alguien responde una pregunta | Se marca respondida en [open-questions.md](./open-questions.md), se actualiza el documento donde estaba el "(por confirmar)" y, si es una decisión técnica grande, se escribe un ADR |
| Aparece algo que no se sabe | Se marca "(por confirmar)" en su documento y se agrega aquí como pregunta |
| Un riesgo cambia de nivel o se materializa | Se actualiza su ficha en [risks.md](./risks.md) |
| Se termina una versión | Se actualiza el [roadmap](./roadmap.md) y el [estado de la documentación](./documentation-status.md) |

---

## Qué cambió frente a TuEvento

| En TuEvento | Aquí | Por qué |
|-------------|------|---------|
| Solo `risks.md` escrito, con ejemplos de microservicios | Riesgos propios de Distrialdana | Un monolito en un VPS tiene otros riesgos |
| `open-questions.md` mencionado | Escrito, con las 400+ marcas agrupadas por quién responde | Es lo que hoy frena el proyecto |
| `dependencies.md` y `technical-backlog.md` mencionados | Escritos | — |
| — | Roadmap por versiones, conectado con los tags y el piloto | Encaja con [ci-cd.md](../10-devops/ci-cd.md) y [training-plan.md](../14-training/training-plan.md) |
| — | Estado de la documentación | Ver de un vistazo qué está y qué falta |
