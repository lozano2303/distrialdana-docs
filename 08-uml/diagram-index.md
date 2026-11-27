# Índice de diagramas — Plataforma Distrialdana

> Registro de todos los diagramas: qué muestra cada uno, de qué documento sale y cuándo se revisó.
>
> **Se actualiza** cada vez que se agrega o cambia un diagrama.

---

## Cuándo hacer un diagrama

- Cuando un flujo pasa por tres o más actores, procesos o módulos.
- Cuando algo tiene un ciclo de vida con varios estados.
- Cuando hay que explicarle la plataforma a alguien que no es técnico.

No se hace un diagrama para un flujo de dos pasos, ni para "tener documentación": si nadie lo va a mantener, mejor no existe.

---

## Nombres

```
[tipo]-[nombre].md

  c4-…     arquitectura (contexto, contenedores, módulos)
  uc-…     casos de uso
  state-…  ciclo de vida de una entidad
  seq-…    secuencia de un flujo
```

---

## Registro

| Diagrama | Tipo | Muestra | Sale de | Revisado | Valida |
|----------|------|---------|---------|----------|:------:|
| [c4-context](./diagrams/c4-context.md) | C4 nivel 1 | Usuarios por rol y sistemas externos | [overview.md](../05-architecture/overview.md#contexto-del-sistema) | 2026-11-20 | ✅ |
| [c4-containers](./diagrams/c4-containers.md) | C4 nivel 2 | Web, app, API, tiempo real, worker, PostgreSQL, RustFS y cómo se hablan | [overview.md](../05-architecture/overview.md#contenedores), ADR-014, ADR-016 | 2026-11-20 | ✅ |
| [c4-modules](./diagrams/c4-modules.md) | Módulos | Los 11 módulos y los eventos entre ellos | [domain-events.md](../02-domain/domain-events.md) | 2026-11-20 | ✅ |
| [uc-by-role](./diagrams/uc-by-role.md) | Casos de uso | Qué hace cada rol, en seis diagramas por área, con el código de cada historia | [user-stories.md](../04-requirements/user-stories.md) | 2026-11-20 | ✅ |
| [state-quote](./diagrams/state-quote.md) | Estados | Cotización: en revisión (sin tomar y tomada), cotizada, pedido, cancelada, devuelta; plazos y motivos | [entities-and-rules.md](../02-domain/entities-and-rules.md#ciclo-de-vida-de-la-cotización) | 2026-11-20 | ✅ |
| [state-order](./diagrams/state-order.md) | Estados | Pedido con la solicitud de cancelación (propuesta, por confirmar) | [entities-and-rules.md](../02-domain/entities-and-rules.md#ciclo-de-vida-del-pedido) | 2026-11-20 | ✅ |
| [state-purchase-order](./diagrams/state-purchase-order.md) | Estados | Orden de compra: firma, recibida, pagada, archivada y quién anula en cada estado | [entities-and-rules.md](../02-domain/entities-and-rules.md#ciclo-de-vida-de-la-orden) | 2026-11-20 | ✅ |
| [state-pqrsf](./diagrams/state-pqrsf.md) | Estados | PQRSF con los estados que propone el modelo (por confirmar) | [10-customer-service.dbml](../06-data/models/10-customer-service.dbml) | 2026-11-20 | ✅ |
| [seq-login](./diagrams/seq-login.md) | Secuencia | Entrar en la web, renovar al recargar, abrir el tiempo real; diferencias de la app de campo | [authentication.md](../07-api/authentication.md) | 2026-11-20 | ✅ |
| [seq-quote-flow](./diagrams/seq-quote-flow.md) | Secuencia | Carrito con reserva, solicitud, toma por el primer asesor, precios y confirmación, en tres partes | [07-quotes.yaml](../07-api/contracts/07-quotes.yaml) | 2026-11-20 | ✅ |
| [seq-purchase-signing](./diagrams/seq-purchase-signing.md) | Secuencia | Reautenticación, firma del lote, PDF, correo a tesorería y verificación | [ADR-015](../05-architecture/decisions/ADR-015-electronic-approval.md) | 2026-11-20 | ✅ |
| [seq-erp-import](./diagrams/seq-erp-import.md) | Secuencia | Subir el reporte, procesarlo en el worker y repartirlo a los módulos | [11-erp-integration.yaml](../07-api/contracts/11-erp-integration.yaml) | 2026-11-20 | ✅ |

---

## Validación

Constancia de que cada diagrama se dibuja sin errores.

| Pieza | Valor |
|-------|-------|
| Herramienta | **Mermaid CLI** (`mmdc`) `12.2.0`, con Mermaid `12.x` |
| Qué revisa | Que cada bloque `mermaid` tenga la sintaxis correcta y se pueda dibujar. No revisa que el contenido sea cierto: eso se compara con el documento del que sale |
| Imágenes | Se generan solo para comprobar y para revisar a ojo que se lean bien; no se guardan en el repositorio |

### Resultado vigente

Última validación: **2026-11-20**, con Mermaid CLI `12.2.0`.

| Archivo | Bloques | Resultado |
|---------|:-------:|-----------|
| `c4-context.md` | 1 | ✅ Válido |
| `c4-containers.md` | 1 | ✅ Válido |
| `c4-modules.md` | 1 | ✅ Válido |
| `uc-by-role.md` | 6 | ✅ Válido |
| `state-quote.md` | 1 | ✅ Válido |
| `state-order.md` | 1 | ✅ Válido |
| `state-purchase-order.md` | 1 | ✅ Válido |
| `state-pqrsf.md` | 1 | ✅ Válido |
| `seq-login.md` | 2 | ✅ Válido |
| `seq-quote-flow.md` | 3 | ✅ Válido |
| `seq-purchase-signing.md` | 1 | ✅ Válido |
| `seq-erp-import.md` | 1 | ✅ Válido |
| **Total** | **20** | **✅ Los 12 archivos válidos** |

### Historial

| Fecha | Archivo | Encontrado | Corrección |
|-------|---------|------------|------------|
| 2026-11-20 | `c4-containers.md` | Error de sintaxis: una etiqueta de flecha con paréntesis sin comillas | La etiqueta va entre comillas |
| 2026-11-20 | `seq-quote-flow.md`, `seq-erp-import.md` | Error de sintaxis: un `;` dentro de un mensaje se lee como fin de línea | Se cambió por coma |
| 2026-11-20 | `uc-by-role.md` | Válido, pero ilegible: catálogo y cotizaciones en un solo dibujo con líneas cruzadas | Se partió en tres diagramas |

### Cómo repetir la validación

Desde la carpeta `08-uml`. `mmdc` acepta el Markdown tal cual: saca cada bloque `mermaid` y lo dibuja.

```powershell
npx -p @mermaid-js/mermaid-cli@12.2.0 mmdc -i diagrams/state-quote.md -o $env:TEMP/mermaid/state-quote.md
```

Todos:

```powershell
Get-ChildItem diagrams/*.md | ForEach-Object { npx -p @mermaid-js/mermaid-cli@12.2.0 mmdc -i $_.FullName -o "$env:TEMP/mermaid/$($_.Name)" }
```

Cada bloque válido responde con ✅. Mermaid CLI usa un navegador sin ventana; si no descarga el suyo, se le indica el Chrome instalado con `-p` y un archivo JSON con `executablePath`.

Para ver un diagrama sin instalar nada, se pega en [mermaid.live](https://mermaid.live), o se abre el archivo en GitHub.
