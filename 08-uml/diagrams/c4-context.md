# C4 nivel 1 — Contexto del sistema

> Quién usa la plataforma y con qué sistemas externos habla.
>
> **Sale de:** [overview.md](../../05-architecture/overview.md#contexto-del-sistema), [01-context/overview.md](../../01-context/overview.md) y los roles de [security-rules.md](../../00-governance/security-rules.md).

---

```mermaid
flowchart TB
    visitor["Visitante<br/><small>sitio público, catálogo sin precios,<br/>contacto</small>"]
    customer["Cliente (tendero)<br/><small>customer · carrito, cotizaciones,<br/>chat, pedidos</small>"]
    field["Asesor y mercaderista<br/><small>sales_advisor · merchandiser<br/>app en tablet, también sin internet</small>"]
    internal["Personal interno<br/><small>admin · coordinación de mercadeo · compras<br/>treasury · human_resources · billing</small>"]

    platform[["Plataforma Distrialdana<br/><small>catálogo, cotizaciones, mercadeo, compras,<br/>atención al cliente</small>"]]

    erp["ERP de la empresa<br/><small>productos, clientes, ventas, stock</small>"]
    mail["Servicio de correo<br/><small>SMTP, lo más probable Google<br/>(por confirmar)</small>"]
    google["Google<br/><small>inicio de sesión OAuth 2.0</small>"]
    pay["CapySoft Payment Sandbox<br/><small>pagos de prueba</small>"]

    visitor -->|HTTPS| platform
    customer -->|HTTPS y tiempo real| platform
    field -->|HTTPS y tiempo real| platform
    internal -->|HTTPS| platform

    platform -->|importa reportes,<br/>conexión directa por confirmar| erp
    platform -->|avisos y códigos| mail
    platform -->|valida el token de identidad| google
    platform -->|cobro de prueba y aviso de pago| pay

    classDef person fill:#dbeafe,stroke:#1e3a8a,color:#0f172a
    classDef system fill:#1e3a8a,stroke:#0f172a,color:#ffffff
    classDef external fill:#e5e7eb,stroke:#4b5563,color:#111827
    class visitor,customer,field,internal person
    class platform system
    class erp,mail,google,pay external
```

---

| Pieza | Nota |
|-------|------|
| Visitante | No inicia sesión. Ve el catálogo sin precios y, del stock, solo si una presentación está agotada; escribe a la empresa |
| Cliente | Solo reserva stock si su cuenta está vinculada a un cliente de la empresa |
| Personal interno | Un usuario puede tener varios roles. `billing` todavía no tiene funciones definidas (por confirmar) |
| ERP | Hoy los reportes se suben a mano. Qué permite el ERP se define con la gerencia (por confirmar) |
| Pasarela | Solo en modo de prueba ([ADR-007](../../05-architecture/decisions/ADR-007-payment-sandbox.md)); si se cobra en línea de verdad (por confirmar) |
