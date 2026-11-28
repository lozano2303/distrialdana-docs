# Guía del administrador

> Para quien administra la plataforma desde el panel: usuarios, datos del catálogo, importaciones y configuración. No es la guía de quien opera los servidores: esa está en [13-operations](../../13-operations/README.md).

---

## Usuarios

| Tarea | Pasos | Historia |
|-------|-------|----------|
| Asignar o quitar roles | **Usuarios**: busca a la persona y cambia sus roles. Un usuario puede tener varios | HU-SEC-005 |
| Desbloquear una cuenta | **Usuarios → Desbloquear**, después de confirmar que es la persona | HU-SEC-005 |
| Dar de baja a alguien que salió de la empresa | Desactiva el usuario: sus sesiones se cierran | HU-SEC-005 |
| Revisar quién hizo qué | **Auditoría**: acciones sensibles con quién, qué, antes, después y cuándo | HU-SEC-005 |

## Catálogo y datos

| Tarea | Pasos | Historia |
|-------|-------|----------|
| Importar un reporte del ERP | **ERP → Importaciones → Subir**: elige el tipo de reporte y la fecha de corte. Revisa el resultado y las inconsistencias | HU-ERP-001 |
| Cambiar la imagen de un producto | **Catálogo**: producto → **Reemplazar imagen**. La anterior queda en el historial | HU-STO-001 |
| Agencias y cobertura | **Ubicaciones**: qué municipios atiende cada agencia | HU-LOC-001 |
| Suspender o restablecer reservas de un cliente | **Clientes** → el cliente: la plataforma lo suspende sola al llegar al límite de órdenes falsas; tú revisas el caso y la levantas | HU-CUS-003 |
| Plantillas de avisos | **Avisos**: tipos de aviso, si van por correo, y el texto de cada plantilla | HU-NOT-001 |

## Bueno saber

- **Una importación que falla no cambia ningún dato**: corrija el archivo y vuelva a subirlo.
- Si el mismo archivo ya se importó, la plataforma lo avisa.
- Las reservas suspendidas protegen el stock de órdenes falsas: antes de levantar una suspensión, revisa las incidencias del cliente.
- Antes de dar un rol, confirma que la persona lo necesita: cada rol abre datos que otros no ven.

## Si algo sale mal

| Ve | Qué hacer |
|----|-----------|
| Una importación con muchas inconsistencias | Revisa si el ERP cambió el formato del reporte; si sí, avísale a desarrollo |
| Alguien pide acceso a algo que su rol no tiene | Confirma con tu jefe antes de cambiar roles |
| Sospecha de un acceso indebido | Revisa la auditoría y avísale de inmediato a quien opera la plataforma ([incident-management.md](../../13-operations/incident-management.md)) |

**Pendiente:** capturas; quién reenvía un correo fallido a tesorería (por confirmar).
