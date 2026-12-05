# Casos de uso por rol

> Quién hace qué en la plataforma, agrupado por área. Cada caso de uso es una historia de usuario.
>
> **Sale de:** [user-stories.md](../../04-requirements/user-stories.md) y los roles de [security-rules.md](../../00-governance/security-rules.md).

Mermaid no tiene diagrama de casos de uso; se dibujan como diagrama de flujo: el actor a la izquierda y sus casos de uso, con el código de la historia, a la derecha.

Las historias de cuenta (registrarse, entrar, recuperar la contraseña, cerrar sesión: HU-SEC-001 a HU-SEC-004) y los avisos (HU-NOT-001) son de todos los usuarios y no se repiten en cada área.

---

## Catálogo

```mermaid
flowchart LR
    visitor(["👤 Visitante"])
    customer(["👤 Cliente"])
    advisor(["👤 Asesor comercial"])
    merch(["👤 Mercaderista"])

    subgraph catalog["Catálogo"]
        cat1(["Ver el catálogo por línea y aliado<br/>HU-CAT-001"])
        cat2(["Ver el detalle de un producto<br/>HU-CAT-002"])
        cat3(["Buscar en el catálogo<br/>HU-CAT-003"])
        cat4(["Mostrar el catálogo en tablet sin precios<br/>HU-CAT-004"])
        cat5(["Descargar el catálogo sin internet<br/>HU-CAT-005"])
    end

    visitor --- cat1
    customer --- cat1
    visitor --- cat2
    customer --- cat2
    customer --- cat3
    advisor --- cat3
    advisor --- cat4
    merch --- cat4
    advisor --- cat5
    merch --- cat5
```

---

## Cotizaciones: el cliente

```mermaid
flowchart LR
    customer(["👤 Cliente"])

    subgraph quotes["Cotizaciones y pedidos"]
        c2(["Registrar mi negocio<br/>HU-CUS-002"])
        q1(["Agregar al carrito<br/>HU-QUO-001"])
        q2(["Solicitar una cotización<br/>HU-QUO-002"])
        q7(["Ver mis cotizaciones<br/>HU-QUO-007"])
        q8(["Conversar en la cotización<br/>HU-QUO-008"])
        q4(["Confirmar una cotización<br/>HU-QUO-004"])
        q5(["Devolver al carrito<br/>HU-QUO-005"])
        q6(["Cancelar una cotización<br/>HU-QUO-006"])
        q9(["Seguir mi pedido<br/>HU-QUO-009"])
        q10(["Pedir la cancelación de un pedido<br/>HU-QUO-010"])
    end

    customer --- c2 & q1 & q2 & q7 & q8 & q4 & q5 & q6 & q9 & q10
```

Para reservar stock, el registro del negocio debe estar aprobado (HU-CUS-002).

---

## Cotizaciones: el asesor, la entrega y la plataforma

```mermaid
flowchart LR
    advisor(["👤 Asesor comercial"])
    delivery(["👤 Quien registra la entrega<br/>(por confirmar)"])
    system(["⚙️ Plataforma<br/>(plazos)"])

    subgraph quotes["Cotizaciones y pedidos"]
        q3(["Tomar y poner precios<br/>HU-QUO-003"])
        q8(["Conversar en la cotización<br/>HU-QUO-008"])
        q14(["Cancelar por inactividad del cliente<br/>HU-QUO-014"])
        q11(["Aprobar o rechazar una cancelación<br/>HU-QUO-011"])
        q12(["Registrar un rechazo en la entrega<br/>HU-QUO-012"])
        q13(["Recordar y liberar las no tomadas<br/>HU-QUO-013"])
        q15(["Recordar y vencer las cotizadas<br/>HU-QUO-015"])
    end

    advisor --- q3 & q8 & q14 & q11
    delivery --- q12
    system --- q13 & q15
```

---

## Mercadeo, clientes y ubicaciones

```mermaid
flowchart LR
    coord(["👤 Coordinador de mercadeo"])
    merch(["👤 Mercaderista"])
    advisor(["👤 Asesor comercial"])
    admin(["👤 Administrador"])

    subgraph merchandising["Mercadeo"]
        m1(["Armar la ruta base<br/>HU-MER-001"])
        m2(["Ver el calendario del mes<br/>HU-MER-002"])
        m3(["Registrar una ausencia y su cobertura<br/>HU-MER-003"])
        m4(["Aprobar e imprimir la planilla<br/>HU-MER-004"])
        m5(["Recibir la planilla firmada<br/>HU-MER-005"])
        m6(["Ver mi ruta del día<br/>HU-MER-006"])
        m7(["Recibir recordatorios de mercadeo<br/>HU-MER-007"])
    end

    subgraph customers["Clientes y ubicaciones"]
        cu1(["Consultar los clientes<br/>HU-CUS-001"])
        cu3(["Suspender reservas por abuso<br/>HU-CUS-003"])
        l1(["Consultar agencias y municipios<br/>HU-LOC-001"])
    end

    subgraph erp["ERP"]
        e1(["Importar un reporte del ERP<br/>HU-ERP-001"])
    end

    coord --- m1 & m2 & m3 & m4 & m5 & m7
    coord --- cu1 & l1
    merch --- m6
    advisor --- cu1 & l1
    admin --- cu3 & e1
```

El administrador de mercadeo hace todo lo del coordinador, además de importar y configurar.

---

## Compras

```mermaid
flowchart LR
    maker(["👤 Quien elabora órdenes"])
    approver(["👤 Aprobador"])
    treasury(["👤 Tesorería<br/>treasury"])

    subgraph purchasing["Compras"]
        p1(["Crear una orden de compra<br/>HU-PUR-001"])
        p2(["Firmar órdenes<br/>HU-PUR-002"])
        p3(["Aprobar el mes de las recurrentes<br/>HU-PUR-003"])
        p4(["Registrar recibida y pagada<br/>HU-PUR-004"])
        p5(["Anular una orden<br/>HU-PUR-005"])
        p6(["Consultar y exportar las órdenes<br/>HU-PUR-006"])
        p7(["Mantener los proveedores<br/>HU-PUR-007"])
        p8(["Verificar una orden firmada<br/>HU-PUR-008"])
    end

    maker --- p1 & p5 & p6 & p7 & p8
    approver --- p2 & p3 & p4 & p5 & p6 & p7 & p8
    treasury --- p8
```

Quien elabora solo anula sus órdenes pendientes de firma; el aprobador, cualquiera que no esté pagada. Tesorería ve las órdenes aprobadas y descarga sus PDF. Si "quien elabora" y "aprobador" son roles o permisos (por confirmar).

---

## Atención al cliente y administración

```mermaid
flowchart LR
    anyone(["👤 Cualquier persona"])
    account(["👤 Usuario con correo verificado"])
    hr(["👤 Recursos humanos<br/>human_resources"])
    admin(["👤 Administrador"])

    subgraph service["Atención al cliente"]
        s3(["Escribir a la empresa<br/>HU-SER-003"])
        s1(["Enviar una PQRSF<br/>HU-SER-001"])
        s2(["Postularme a un empleo<br/>HU-SER-002"])
        s4(["Gestionar las PQRSF<br/>HU-SER-004"])
        s5(["Consultar las postulaciones<br/>HU-SER-005"])
    end

    subgraph admin_area["Administración"]
        a1(["Asignar roles<br/>HU-SEC-005"])
        a2(["Reemplazar la imagen de un producto<br/>HU-STO-001"])
    end

    anyone --- s3
    account --- s1 & s2
    hr --- s4 & s5
    admin --- s4 & s5
    admin --- a1 & a2
```

---

| Pieza | Nota |
|-------|------|
| Plataforma como actor | Los recordatorios y vencimientos los dispara el worker, contando solo el horario laboral |
| Responsable de la entrega | Qué rol registra el alistamiento, el despacho y la entrega (por confirmar) |
| `billing` | Cartera (por confirmar, [Q-055](../../15-project-control/open-questions.md#q-055)): crea en el ERP los clientes nuevos, aprueba su registro y descarga los cambios para el ERP (HU-CUS-002) |
| Asesor desde web o app | Si el asesor atiende cotizaciones y chat desde la web, la app o ambas (por confirmar) |
