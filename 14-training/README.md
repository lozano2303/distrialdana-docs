# 14-training — Capacitación

> Cómo aprende cada persona a usar la plataforma, y cómo aprende quien llega a desarrollarla.

---

## Principio

**Cada persona aprende solo lo que usa, en el formato que sí va a usar.** Un asesor no necesita saber cómo se firma una orden de compra, y un tendero no va a leer un manual. Por eso hay una guía corta por rol en lugar de un manual largo, y el tendero aprende dentro de la propia plataforma y de su asesor.

Y una segunda regla: **primero una agencia, después todas.** Los problemas reales aparecen con usuarios reales; es mejor encontrarlos con un grupo pequeño ([training-plan.md](./training-plan.md#piloto)).

---

## Documentos en esta sección

| Archivo | Para quién | Estado |
|---------|------------|--------|
| [CHANGELOG.md](./CHANGELOG.md) | Registro de cambios de esta carpeta | ✅ |
| [technical-onboarding.md](./technical-onboarding.md) | Quien llega a desarrollar la plataforma | Borrador |
| [training-plan.md](./training-plan.md) | Quien organiza la capacitación y la gerencia | Borrador |
| [user-guides/](./user-guides/README.md) | Cada rol que usa la plataforma | Borrador: se completan con capturas cuando existan las pantallas |

---

## Decisiones de esta sección

| Decisión | Valor |
|----------|-------|
| Guías de uso | Una por rol, de una o dos páginas, con las tareas enlazadas a sus historias y wireframes. Se escriben ya como borrador para revisar que cada rol tenga lo que necesita |
| Salida a producción | Piloto en **una agencia** durante 2 a 4 semanas; después, las demás (por confirmar cuál y las fechas) |
| Tendero | Ayuda dentro de la plataforma y videos cortos que se comparten por WhatsApp; su asesor le enseña en la visita. Sin capacitación presencial |
| Personal interno | Una sesión práctica por rol, con la guía y QA como ambiente de práctica |

---

## De dónde sale

| Viene de | Qué toma |
|----------|----------|
| [user-stories.md](../04-requirements/user-stories.md) | Qué hace cada rol |
| [navigation-map.md](../12-ux-ui/navigation-map.md) y [wireframes.md](../12-ux-ui/wireframes.md) | Dónde lo hace |
| [interaction-patterns.md](../12-ux-ui/interaction-patterns.md) | Qué ve cuando algo cambia o falla |
| [environments.md](../10-devops/environments.md) | QA como ambiente de práctica, con datos ficticios |
| TuEvento (`14-training`) | El onboarding técnico por días y semanas, y la idea de manuales de usuario y de administración |

## Qué cambió frente a TuEvento

| En TuEvento | Aquí | Por qué |
|-------------|------|---------|
| Onboarding técnico de un repositorio con microservicios | Dos repositorios (documentación y monorepo) y un monolito modular | [ADR-001](../05-architecture/decisions/ADR-001-modular-monolith.md), [ADR-017](../05-architecture/decisions/ADR-017-code-repository.md) |
| Un manual de usuario y uno de administración, al final | Una guía corta por rol, ya en borrador | Cada quien lee solo lo suyo, y escribirlas ya revela huecos |
| — | Plan de capacitación con piloto | Salir a producción con cuatro agencias a la vez es arriesgado |
| — | El tendero aprende en la plataforma y con su asesor | No va a leer un manual |
