# ADR-015 — Aprobación electrónica de las órdenes de compra, sin imagen de firma

- **Fecha:** 2026-11-20
- **Estado:** Aceptada
- **Autor:** Cristofer Lozano

---

## Contexto

El aprobador firma las órdenes de compra, a veces varias a la vez, y quiere reutilizar su firma (`HU-PUR-002`). La primera idea era guardar la imagen de la firma en el almacén de archivos ([ADR-011](./ADR-011-file-storage.md)).

Una imagen de firma que se filtra es un riesgo muy grave: sirve para falsificar documentos fuera de la plataforma. Además, cualquier imagen que aparezca en un PDF se puede sacar de ese PDF, aunque en el servidor esté cifrada y no tenga ningún endpoint para verla.

---

## Decisión

**Decidimos:** no guardar ninguna imagen de firma. La firma es un **registro de aprobación electrónica**:

| Pieza | Cómo |
|-------|------|
| Confirmar identidad | Al presionar "Firmar", la plataforma pide la contraseña otra vez, aunque haya sesión abierta |
| Lote | Una sola confirmación firma una o varias órdenes; queda un registro del lote |
| Qué se guarda | Quién firmó, cuándo, desde qué IP y una **huella SHA-256 del contenido de cada orden** en ese momento |
| Código de verificación | Cada orden firmada recibe un código corto, derivado de su huella, que sale impreso en el PDF |
| PDF | Lleva un sello: "Aprobada electrónicamente por [nombre] el [fecha y hora]. Código de verificación: …". Sin firma dibujada |
| Verificar | En la plataforma, con el código, se comprueba que la orden no cambió después de firmarse |
| Tesorería | Al firmar un lote, se programa un correo a tesorería con los PDF de las órdenes aprobadas |

**Por qué:** no hay imagen que robar. Si alguien copia el sello de un PDF, no le sirve para otra orden, porque el código solo vale para el contenido de esa orden. La reautenticación evita que alguien firme desde un computador que quedó abierto.

En Colombia, la Ley 527 de 1999 y el Decreto 2364 de 2012 reconocen la firma electrónica cuando identifica a quien firma y es confiable para el propósito. Que este mecanismo baste para la empresa (por confirmar con la gerencia).

---

## Alternativas evaluadas

| Alternativa | A favor | En contra | Por qué no |
|-------------|---------|-----------|------------|
| Aprobación electrónica con huella y reautenticación | No hay imagen que filtrar; detecta cambios; reutilizar es un clic | El papel no lleva firma dibujada | — (elegida) |
| Imagen de firma cifrada, sin endpoint, con marca de agua por orden | Se ve la firma en el papel | Quien tenga un PDF tiene una copia de la firma | Reduce el riesgo, pero no lo elimina |
| Imagen de firma que se borra a los minutos | Menos tiempo expuesta | No se puede reutilizar; igual queda en cada PDF | No resuelve el problema |
| Imagen de firma en el almacén de archivos | Simple | Si se filtra, sirve para falsificar | Riesgo muy grave |
| Firma digital con certificado de una entidad certificadora | Máximo valor legal | Costo por certificado y más trámite | Sobredimensionado por ahora |

---

## Consecuencias

**Positivas:**
- No existe un archivo de firma que proteger.
- Cualquier cambio a una orden firmada se detecta con su código de verificación.
- Tesorería recibe las órdenes aprobadas sin entrar a la plataforma.

**Negativas o costos:**
- Una orden firmada no se puede editar: si hace falta un cambio, se anula y se crea otra.
- La reautenticación agrega un paso al firmar.
- Si la gerencia exige la firma dibujada en el papel, se revisa con un ADR nuevo. La [versión local](../../01-context/local-purchase-orders.md) que se usa hoy en la oficina firma justamente así, con la imagen dibujada; si se mantiene o se pasa a esta aprobación se decide en [Q-047](../../15-project-control/open-questions.md#q-047).
- El correo de tesorería lleva los PDF como adjuntos: ese correo es tan sensible como las órdenes. A qué correo va y si se envía al momento o como resumen a una hora fija (por confirmar).

**Documentos afectados:**
- [ADR-011](./ADR-011-file-storage.md): este ADR reemplaza su fila de "Firmas de órdenes de compra". En su lugar, el almacén guarda el PDF de cada orden aprobada, sin firma dibujada.
- Modelos de `purchasing`, `storage` y `notifications` (`06-data`).
- [security-rules.md](../../00-governance/security-rules.md).
- `HU-PUR-002` y reglas de Compras.
