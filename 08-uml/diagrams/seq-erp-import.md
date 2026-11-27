# Secuencia: importación de un reporte del ERP

> El administrador sube un reporte que exporta el ERP; el worker lo procesa y cada módulo actualiza lo suyo. Una importación que falla no cambia ningún dato.
>
> **Sale de:** [11-erp-integration.yaml](../../07-api/contracts/11-erp-integration.yaml), [02-storage.yaml](../../07-api/contracts/02-storage.yaml), [11-erp-integration.dbml](../../06-data/models/11-erp-integration.dbml) y [domain-events.md](../../02-domain/domain-events.md#integración-con-el-erp-erp_integration).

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
    participant MOD as catalog · customers ·<br/>merchandising

    AD->>STO: POST /files/uploads (categoría erp_report)
    STO->>STO: revisa el tipo real y el tamaño
    STO->>S3: guarda el archivo
    STO-->>AD: 201 fileId

    AD->>ERP: POST /imports (reportType, fileId, cutoffDate)
    ERP->>DB: ¿ya se importó este mismo archivo? (hash)
    alt mismo archivo
        ERP-->>AD: 409, con la importación anterior
    else nuevo
        ERP->>DB: importación received
        ERP-->>AD: 202 + Location
    end

    WK->>DB: toma la importación (processing)
    WK->>S3: lee el archivo
    WK->>WK: valida cada fila y traduce los códigos del ERP<br/>a clientes y presentaciones de la plataforma
    alt el archivo no se puede leer o hay errores que lo invalidan
        WK->>DB: failed + motivo, no se carga nada
        WK->>DB: ErpImportFailed en el Outbox
        WK--)AD: aviso: la importación falló
    else se puede cargar
        WK->>DB: carga las filas buenas y guarda las inconsistencias
        WK->>DB: completed o completed_with_issues<br/>+ ErpImportCompleted en el Outbox
        WK->>MOD: entrega ErpImportCompleted
        MOD->>DB: cada módulo actualiza lo suyo según el tipo de reporte
    end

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
| Cuándo falla toda la importación | Qué errores invalidan el archivo completo y cuáles solo dejan fuera una fila (por confirmar) |
