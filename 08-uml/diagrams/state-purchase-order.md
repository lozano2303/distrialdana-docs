# Estados de la orden de compra

> Desde que se crea la orden hasta que se paga y se archiva, o se anula.
>
> **Sale de:** [entities-and-rules.md](../../02-domain/entities-and-rules.md#ciclo-de-vida-de-la-orden), [ADR-015](../../05-architecture/decisions/ADR-015-electronic-approval.md), [09-purchasing.dbml](../../06-data/models/09-purchasing.dbml) y [09-purchasing.yaml](../../07-api/contracts/09-purchasing.yaml).

---

```mermaid
stateDiagram-v2
    direction LR

    [*] --> pending_signature: quien elabora la crea<br/>(o la copia de otra)

    pending_signature --> approved: el aprobador la firma<br/>(solo o en lote, con contraseña)
    approved --> received: recibida a satisfacción
    received --> paid: pagada
    paid --> archived: archivada<br/>(por confirmar cómo)

    pending_signature --> cancelled: quien la elaboró<br/>o el aprobador
    approved --> cancelled: el aprobador
    received --> cancelled: el aprobador

    archived --> [*]
    cancelled --> [*]
```

---

| Estado | Código | Qué se puede hacer |
|--------|--------|--------------------|
| Pendiente de firma | `pending_signature` | Editarla. Es el único estado editable |
| Aprobada | `approved` | Tiene huella del contenido y código de verificación en su PDF. Sale el correo a tesorería en el momento de firmar. Tesorería la ve y la verifica |
| Recibida a satisfacción | `received` | Con fecha, porcentaje de saldo pendiente y quién la registró |
| Pagada | `paid` | Ya no se puede anular |
| Archivada | `archived` | Final. Cuándo y quién la archiva (por confirmar) |
| Anulada | `cancelled` | Final. No cuenta en los totales y no se edita |

| Regla | Nota |
|-------|------|
| Una orden firmada no se edita | Si hace falta un cambio, se anula y se crea otra tomándola como modelo |
| Recurrentes | Además de su estado, necesitan el visto bueno del aprobador en cada mes que les toca según su periodicidad |
| Historial | Toda acción sobre la orden queda en su historial |
