# Secuencia: firma de órdenes de compra

> El aprobador firma un lote de órdenes con aprobación electrónica, sin imagen de firma, y tesorería recibe el correo en el momento.
>
> **Sale de:** [ADR-015](../../05-architecture/decisions/ADR-015-electronic-approval.md), [authentication.md](../../07-api/authentication.md#reautenticación-para-firmar), [09-purchasing.yaml](../../07-api/contracts/09-purchasing.yaml) y [security-rules.md](../../00-governance/security-rules.md).

---

```mermaid
sequenceDiagram
    autonumber
    actor AP as Aprobador
    participant W as Web
    participant SEC as API (security)
    participant PUR as API (purchasing)
    participant DB as PostgreSQL
    participant WK as Worker
    participant S3 as RustFS
    participant M as Correo SMTP
    actor T as Tesorería

    AP->>W: elige las órdenes pendientes y presiona "Firmar"
    W->>AP: pide la contraseña otra vez
    AP->>W: contraseña
    W->>SEC: POST /auth/reauthenticate
    alt contraseña mala
        SEC-->>W: 401 (cuenta como intento fallido)
    else bien
        SEC-->>W: token de reautenticación (2 min, propósito signing)
    end

    W->>PUR: POST /signings (orderIds) + X-Reauth-Token
    PUR->>SEC: valida el token: sesión, propósito y vigencia
    PUR->>DB: ¿todas pendientes de firma?
    alt alguna ya firmada o no pendiente
        PUR-->>W: 409, no se firma ninguna
    else todas pendientes
        PUR->>DB: crea el lote (quién, cuándo, IP)
        PUR->>DB: cada orden: approved + huella del contenido<br/>+ código de verificación
        PUR->>DB: PurchaseOrderApproved en el Outbox (misma transacción)
        PUR-->>W: 201 códigos de las órdenes y de verificación
    end

    WK->>DB: toma PurchaseOrderApproved
    WK->>S3: genera y guarda el PDF de cada orden<br/>con su código de verificación
    WK->>DB: encola el correo con los PDF adjuntos
    WK->>M: envía a tesorería (dirección en configuración)
    M-->>T: correo con las órdenes aprobadas

    T->>PUR: GET /verifications/{verificationCode}
    PUR->>DB: compara la huella guardada con el contenido actual
    PUR-->>T: quién firmó, cuándo y si el contenido coincide
```

---

| Regla | Nota |
|-------|------|
| Sin imagen de firma | No se guarda ninguna; si se filtrara, sería un riesgo muy grave ([ADR-015](../../05-architecture/decisions/ADR-015-electronic-approval.md)) |
| El token de reautenticación | Solo sirve para firmar, en esa sesión y por 2 minutos |
| Dirección de tesorería | Configurable; no va en el repositorio |
| Dónde se genera el PDF | En el worker, después de confirmar la firma (por confirmar si se genera en la API) |
| Si el correo falla | El worker reintenta; la firma ya quedó hecha |
| Aprobador que entra con Google | Debe tener contraseña o volver a entrar con Google para firmar (por confirmar cuál) |
