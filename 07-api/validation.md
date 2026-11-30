# Registro de validación de los contratos — Plataforma Distrialdana

> Constancia de que los contratos de [contracts/](./contracts/) cumplen la especificación OpenAPI 3.1 y las reglas recomendadas de Redocly: con qué herramienta, con qué reglas, cuándo y con qué resultado.
>
> **Se actualiza** cada vez que cambia un contrato: se vuelve a validar y se cambia su fila.

---

## Herramienta y reglas

| Pieza | Valor |
|-------|-------|
| Herramienta | **Redocly CLI** `2.82.0`, comando `lint` |
| Especificación | OpenAPI **3.1.0** |
| Reglas | El conjunto `recommended` de Redocly, configurado en [redocly.yaml](./redocly.yaml) |
| Reglas desactivadas | `info-license` (el repositorio es privado y no publica una licencia de la API) y `no-server-example.com` (el dominio está por confirmar: los contratos usan `example.com` a propósito) |
| Qué revisa | Que el archivo cumpla la especificación (estructura, tipos, referencias `$ref` hacia `_common.yaml`) y las buenas prácticas: cada ruta con `operationId` único, al menos una respuesta `4xx`, rutas sin ambigüedad, parámetros bien declarados |

`_common.yaml` no se valida suelto: se revisa a través de cada contrato que lo usa. Validado solo, avisa que no tiene servidor y que sus piezas no se usan, lo cual es normal en un archivo que solo guarda piezas compartidas.

---

## Resultado vigente

Última validación: **2026-11-30**, con Redocly CLI `2.82.0`.

| Contrato | Rutas | Errores | Advertencias | Resultado |
|----------|:-----:|:-------:|:------------:|-----------|
| [01-security.yaml](./contracts/01-security.yaml) | 27 | 0 | 0 | ✅ Válido |
| [02-storage.yaml](./contracts/02-storage.yaml) | 6 | 0 | 0 | ✅ Válido |
| [03-notifications.yaml](./contracts/03-notifications.yaml) | 11 | 0 | 0 | ✅ Válido |
| [04-locations.yaml](./contracts/04-locations.yaml) | 7 | 0 | 0 | ✅ Válido |
| [05-catalog.yaml](./contracts/05-catalog.yaml) | 23 | 0 | 0 | ✅ Válido |
| [06-customers.yaml](./contracts/06-customers.yaml) | 11 | 0 | 0 | ✅ Válido |
| [07-quotes.yaml](./contracts/07-quotes.yaml) | 28 | 0 | 0 | ✅ Válido |
| [08-merchandising.yaml](./contracts/08-merchandising.yaml) | 17 | 0 | 0 | ✅ Válido |
| [09-purchasing.yaml](./contracts/09-purchasing.yaml) | 18 | 0 | 0 | ✅ Válido |
| [10-customer-service.yaml](./contracts/10-customer-service.yaml) | 14 | 0 | 0 | ✅ Válido |
| [11-erp-integration.yaml](./contracts/11-erp-integration.yaml) | 7 | 0 | 0 | ✅ Válido |
| **Total** | **159** | **0** | **0** | **✅ Los 11 válidos** |

"Rutas" cuenta las operaciones (cada método de cada ruta).

---

## Historial

Lo que encontró la validación y cómo se corrigió, para que quede la constancia.

| Fecha | Contrato | Encontrado | Corrección |
|-------|----------|------------|------------|
| 2026-11-20 | `01-security.yaml` | 2 errores de estructura: dos descripciones con coma sin comillas, que YAML partía en dos | Se pusieron entre comillas |
| 2026-11-20 | `01-security.yaml` | 27 advertencias: rutas sin `operationId` | Se le dio un `operationId` único a cada ruta |
| 2026-11-20 | `01-security.yaml` | 5 advertencias: rutas sin respuesta `4xx` | Se agregaron `401`, `403` o `429` |
| 2026-11-20 | `01-security.yaml` | 2 advertencias: sin licencia y servidor `example.com` | Reglas desactivadas en `redocly.yaml`, con su motivo |
| 2026-11-20 | `05-catalog.yaml` | 2 advertencias: `/products/by-slug/{slug}` se confundía con `/products/{productId}/…` | La ruta pasó a `/product-pages/{slug}` |
| 2026-11-20 | Los demás | Sin hallazgos en la primera validación | — |
| 2026-11-21 | `05-catalog.yaml` | Cambio de diseño, no de validación: las cajas disponibles pasan a verse solo con sesión | Revalidado: 0 errores y 0 advertencias |
| 2026-11-30 | `05-catalog.yaml` | Cambio de diseño, no de validación: `GET /lines?partnerId=` y los `400`, `401` y `429` de las rutas públicas | Revalidado: 0 errores y 0 advertencias |
| 2026-11-30 | `05-catalog.yaml` | Cambio de diseño, no de validación: la administración del catálogo (clasificación, aliados, marcas, presentaciones, activar e `includeInactive`) | Revalidado: 0 errores y 0 advertencias |

---

## Cómo repetir la validación

Desde la carpeta `07-api`, uno por uno:

```powershell
npx @redocly/cli lint contracts/07-quotes.yaml
```

Los once, con el resumen de cada uno:

```powershell
Get-ChildItem contracts/[0-9]*.yaml | ForEach-Object { npx @redocly/cli lint $_.FullName --format=summary }
```

El resultado de cada uno en JSON (errores, advertencias y versión de la herramienta), que es de donde sale la tabla de arriba:

```powershell
npx @redocly/cli lint contracts/07-quotes.yaml --format=json
```

Un contrato válido responde `Your API description is valid` y, en JSON, `"errors": 0, "warnings": 0`.
