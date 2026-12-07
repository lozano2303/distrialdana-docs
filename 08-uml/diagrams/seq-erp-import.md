# Secuencia: importación de un reporte del ERP

> El administrador sube un reporte que exporta el ERP; el worker lo procesa y cada módulo actualiza lo suyo en la misma transacción. Una importación que falla no cambia ningún dato.
>
> **Sale de:** [11-erp-integration.yaml](../../07-api/contracts/11-erp-integration.yaml), [02-storage.yaml](../../07-api/contracts/02-storage.yaml), [11-erp-integration.dbml](../../06-data/models/11-erp-integration.dbml), [erp-reports.md](../../06-data/erp-reports.md) y [domain-events.md](../../02-domain/domain-events.md#integración-con-el-erp-erp_integration).

---

```mermaid
sequenceDiagram
    autonumber
    actor AD as Administrador
    participant STO as API (storage)
    participant ERP as API (erp_integration)
    participant S3 as RustFS
    participant DB as PostgreSQL
    participant WK as Worker
    participant MOD as customers · catalog<br/>(interfaz pública)

    AD->>STO: POST /files/uploads (categoría erp_report)
    STO->>STO: revisa el tipo real (.xlsx) y el tamaño
    STO->>S3: guarda el archivo
    STO-->>AD: 201 fileId

    AD->>ERP: POST /imports (reportType, fileId, cutoffDate)
    ERP->>DB: ¿ya se importó este mismo archivo con este tipo? (SHA-256)
    alt mismo archivo
        ERP-->>AD: 409 already_imported, con la importación anterior
    else nuevo
        ERP->>DB: importación received
        ERP-->>AD: 202 + Location
    end

    WK->>DB: toma la importación (processing)
    WK->>S3: lee el archivo
    WK->>WK: revisa los encabezados y cada fila, y traduce<br/>agencias, municipios y canales del ERP
    alt no se puede leer o le falta una columna
        WK->>DB: rejected + motivo, no se carga nada
        WK->>DB: ErpImportFailed en el Outbox
        WK--)AD: aviso: la importación se rechazó
    else se puede cargar
        WK->>MOD: entrega las filas buenas ya traducidas
        MOD->>DB: crea o actualiza lo suyo<br/>(sin pisar lo que manda la plataforma)
        WK->>DB: guarda las inconsistencias
        WK->>DB: completed o completed_with_issues<br/>+ ErpImportCompleted en el Outbox
    end
    Note over WK,DB: Todo en una transacción: si algo falla a mitad,<br/>failed + ErpImportFailed y no cambia nada

    AD->>ERP: GET /imports/{id} y /imports/{id}/issues
    ERP-->>AD: filas leídas, cargadas, con errores y con avisos
```

---

| Pieza | Nota |
|-------|------|
| Tipos de reporte | `customers_master`, `sales`, `current_routes`, `products_master`, `stock` |
| Errores y avisos | Un error deja la fila fuera; un aviso la carga pero la marca para revisar |
| Datos viejos | Mercadeo avisa si la última importación buena de un tipo pasa de los días configurados (`GET /imports/latest`) |
| Archivo del reporte | Se purga a los 90 días (propuesta) |
| Conexión directa o webhooks | Si el ERP los tiene, el aviso entra por `POST /webhooks` y sigue igual desde que el worker toma la importación (por confirmar con la gerencia) |
| Cuándo se rechaza todo el archivo | Si no se puede leer, no tiene filas o le falta una columna obligatoria (propuesta, [Q-035](../../15-project-control/open-questions.md#q-035)). Lo demás es por fila ([erp-reports.md](../../06-data/erp-reports.md)) |
| Si el worker se cae | La importación que lleva más de 30 minutos en `processing` vuelve a `received` |
