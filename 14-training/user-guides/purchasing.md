# Guía de compras

> Para quien elabora las órdenes de compra o de servicios y para el aprobador que las firma.

---

## Quien elabora

| Tarea | Pasos | Historia |
|-------|-------|----------|
| Crear una orden | **Compras → Nueva orden**: proveedor, categoría, ítems, valor y periodicidad. Puede **copiar** una orden anterior como modelo. Queda **pendiente de firma** | HU-PUR-001 |
| Corregir una orden | Solo mientras está pendiente de firma | HU-PUR-001 |
| Anular una orden propia | Solo mientras está pendiente de firma: **Anular** con el motivo | HU-PUR-005 |
| Mantener los proveedores | **Compras → Proveedores**: datos, contacto y categorías | HU-PUR-007 |
| Buscar y exportar | **Compras → Órdenes**: filtros por estado, proveedor, fechas; **Exportar** a CSV. El total no suma las anuladas | HU-PUR-006 |

## Aprobador

| Tarea | Pasos | Historia |
|-------|-------|----------|
| Firmar varias órdenes | **Compras → Firmas**: marca las órdenes, **Firmar**, y confirma con **tu contraseña**. Todas pasan a aprobadas y sale el correo a tesorería en el momento | HU-PUR-002 |
| Aprobar el mes de las recurrentes | **Compras → Recurrentes**: el visto bueno de cada mes que les toca | HU-PUR-003 |
| Marcar recibida y pagada | En la orden aprobada: **Recibida a satisfacción**; después, **Pagada** | HU-PUR-004 |
| Anular | Cualquier orden que no esté pagada | HU-PUR-005 |
| Verificar una orden | **Compras → Verificar** con el código impreso en el PDF | HU-PUR-008 |

## Bueno saber

- **Una orden firmada no se edita.** Si hace falta un cambio, se anula y se crea otra copiándola.
- La firma es una **aprobación electrónica**: no se guarda ninguna imagen de firma. El PDF lleva un **código de verificación** que demuestra quién firmó, cuándo y que el contenido no cambió.
- El código de cada orden: tus iniciales, el año y un consecutivo (ejemplo ficticio: AB-26-0012).
- Toda acción queda en el **historial** de la orden.

## Si algo sale mal

| Ve | Qué hacer |
|----|-----------|
| "Por seguridad, confirma tu contraseña otra vez" | Pasaron más de 2 minutos desde que la escribiste: escríbela de nuevo |
| "Alguna orden ya no está pendiente" | Otra persona la firmó o la anuló; actualice la lista y vuelva a seleccionar |
| La verificación dice que el contenido no coincide | La orden cambió después de firmada: avise al administrador de inmediato |
| Tesorería no recibió el correo | Avísale al administrador; la firma ya quedó hecha y el correo se puede reenviar |

**Pendiente:** capturas; si "quien elabora" y "aprobador" son roles o permisos (por confirmar).
