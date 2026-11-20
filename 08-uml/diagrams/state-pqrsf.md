# Estados de una PQRSF

> Desde que alguien envía una petición, queja, reclamo, sugerencia o felicitación hasta que se cierra.
>
> **Propuesta (por confirmar).** Los estados y los plazos de respuesta no están definidos todavía; este diagrama usa los códigos que propone el modelo de datos.
>
> **Sale de:** [entities-and-rules.md](../../02-domain/entities-and-rules.md#atención-al-cliente-customer_service), [10-customer-service.dbml](../../06-data/models/10-customer-service.dbml) y [10-customer-service.yaml](../../07-api/contracts/10-customer-service.yaml).

---

```mermaid
stateDiagram-v2
    direction LR

    [*] --> received: un usuario con correo verificado la envía
    received --> in_progress: recursos humanos o el administrador<br/>empieza a atenderla
    in_progress --> answered: se responde
    answered --> closed: se cierra
    closed --> [*]
```

---

| Estado | Código | Nota |
|--------|--------|------|
| Recibida | `received` | Se avisa a recursos humanos (`PqrsfSubmitted`) |
| En trámite | `in_progress` | — |
| Respondida | `answered` | Si quien la envió aceptó recibir comunicaciones, se le avisa (por confirmar) |
| Cerrada | `closed` | Final |

| Pendiente | Estado |
|-----------|--------|
| Los estados definitivos y si se puede saltar de recibida a respondida | Por confirmar |
| Plazos de respuesta por tipo (petición, queja, reclamo…) | Por confirmar |
| Los soportes adjuntos se borran a los 90 días; el registro y su historial de estados se conservan | Definido |
