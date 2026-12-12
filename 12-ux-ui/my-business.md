# Mi negocio completo y control de cuentas desde Clientes — Plataforma Distrialdana

> Especificación de lo que salió de las pruebas E2E: que el cliente vea y actualice los datos de su negocio, y que el administrador suspenda una cuenta o deshabilite una sucursal desde Clientes. Se aprueba antes de programar.
>
> **Estado:** aprobado (2026-12-11). Lo que sigue abierto va con "(por confirmar)".

---

## De dónde sale

- **Mi negocio (repaso E2E, A.5):** el cliente aprobado solo ve el nombre, el estado y las sucursales. No puede ver lo demás que registró, corregir un dato ni agregar una sucursal.
- **Suspender (repaso E2E, A.7):** para suspender la cuenta de un cliente hay que salir de Clientes y buscarla en Usuarios.

**Historias, en la v0.2** ([user-stories.md](../04-requirements/user-stories.md#clientes-hu-cus)): HU-CUS-005 "Ver y actualizar mi negocio", HU-CUS-006 "Suspender la cuenta desde Clientes" y HU-CUS-007 "Deshabilitar una sucursal".

**Lo que sería un fracaso aunque funcione:**
- Que el cliente vea algún dato que solo está en el ERP ([Q-017](../15-project-control/open-questions.md#q-017)).
- Que un cambio en revisión le impida comprar.
- Que se entregue en una dirección que nadie revisó.
- Que un cliente pierda una sucursal por tocar un botón sin querer.

---

## Qué se puede cambiar

| Dato | Cómo cambia | Va a la lista para el ERP |
|------|-------------|---------------------------|
| Teléfono y correo del negocio | Al instante | Siempre |
| Razón social y nombre del negocio | Con revisión | Lo decide el revisor |
| Dirección, barrio y ubicación de una sucursal | Con revisión | Lo decide el revisor |
| Municipio de una sucursal | Con revisión | Siempre: la agencia la define el ERP |
| Sucursal nueva | Con revisión | Como hoy en el registro: lo que cambió, o el cliente nuevo completo |
| Documento (tipo y número) | No se edita | — |
| Cerrar una sucursal | Solo el administrador ([N4](#n4-deshabilitar-una-sucursal)) | Lo decide el administrador |

- **Mudarse a una o dos calles** es un cambio de dirección en el mismo municipio: pasa por la revisión normal. Cambiar de municipio será raro; por eso su regla es más estricta.
- **El documento no se edita.** Con él se cruza el negocio con el ERP y hay una sola cuenta por NIT. Si quedó mal, el personal retira el registro y el cliente lo envía de nuevo.
- **Solo se edita un negocio aprobado.** Mientras el primer registro está en revisión, el cliente ve todo lo que envió, pero no lo cambia.
- El correo del negocio es de contacto. El de ingresar se cambia en Cuenta → Seguridad.

---

## N1. Mi negocio

Sigue en `/mi-negocio`, dentro de Mi cuenta.

```
Mi negocio                                          [Aprobado]

INFORMACIÓN PRINCIPAL                                 [Editar]
  Documento        NIT 900000000-0
  Razón social     Comercializadora de Ejemplo
  Nombre           Tienda de Ejemplo
  Teléfono         300 000 0000
  Correo           tienda@example.com

SUCURSALES (3)                             [Agregar sucursal]
  ▾ Calle 1 # 2-3, Centro · Neiva                     [Editar]
      Dirección    Calle 1 # 2-3
      Barrio       Centro
      Municipio    Neiva, Huila
      Ubicación    Guardada
      ┌──────────────────────────────────────────────────┐
      │ En revisión: dirección Calle 4 # 5-6             │
      │ Tu cambio está en revisión. Mientras tanto,      │
      │ seguimos usando los datos anteriores.  [Cancelar]│
      └──────────────────────────────────────────────────┘
  ▸ Carrera 5 # 6-7 · Pitalito
  ▸ Calle 8 # 9-10 · Garzón                      [En revisión]
```

- **Información principal primero, y después las sucursales.** La primera sale abierta y las demás, cerradas.
- **Editar la información principal** abre los datos en el mismo lugar. El documento se ve, pero no se puede escribir, con la nota "Si está mal, escríbele a tu asesor".
  - Al lado de la razón social y el nombre dice "Se revisa antes de aplicarse".
  - Si cambia el teléfono y también el nombre, el teléfono queda de una vez y el nombre pasa a revisión. El mensaje lo dice: "Actualizamos tu teléfono. El nombre quedó en revisión."
- **Editar o agregar una sucursal** usa los mismos campos del registro, con el GPS. Si cambia la dirección y no la ubicación, la pantalla avisa que la guardada es la de antes y deja quitarla.
- **Aviso al enviar algo que se revisa:** "Tu cambio está en revisión. Mientras tanto, seguimos usando los datos anteriores." Para una sucursal nueva: "Tu sucursal está en revisión. Te avisamos cuando puedas pedir desde ella."
- **Un solo cambio en revisión por sección:** la información principal o cada sucursal. Mientras está abierto, "Editar" se reemplaza por "Cancelar cambio". Sucursales nuevas puede haber varias a la vez.
- **Si lo rechazan,** la sección muestra el motivo hasta que envíe otro cambio. Una sucursal nueva rechazada se ve al final de la lista, con su motivo, hasta que pida otra.
- **El cliente no puede quitar una sucursal,** para que no la pierda por accidente. Debajo de la lista dice: "¿Cerraste una sucursal? Escríbele a tu asesor."
- **Una sucursal deshabilitada** se ve al final de la lista, en gris, con la etiqueta "Deshabilitada" y el motivo. No se puede editar ni escoger al pedir.
- Sin registro, en revisión, rechazado o retirado, la página se comporta como hoy; en revisión también muestra toda la información enviada.

**Lo que el cliente nunca ve:** datos del ERP, si el cambio pasó a cartera o si el revisor decidió no llevarlo al ERP. Para el cliente, un cambio está en revisión, aplicado o rechazado.

## N2. Revisar los cambios

En Panel → Clientes → Registros de clientes, con dos pestañas: **Registros** (lo de hoy) y **Cambios**.

```
Tienda de Ejemplo · Sucursal Calle 1 # 2-3           Ver cliente

              Hoy en la plataforma     Lo que pide
  Dirección   Calle 1 # 2-3            Calle 4 # 5-6
  Municipio   Neiva, Huila             (igual)

  [x] Actualizar también en el ERP
      Pasa a la lista de cambios que carga cartera.

  [Aprobar]   [Rechazar]
```

- **Quién revisa:** asesor comercial o administrador, como el registro. Una sucursal que no está en el ERP pasa a cartera, que la crea, anota el código y la aprueba.
- **Se muestra solo lo que cambia,** con el valor de hoy y el nuevo.
- **"Actualizar también en el ERP"** viene marcada.
  - Si se desmarca, el cambio queda solo en la plataforma, y la importación no lo vuelve a poner en la lista.
  - Si cambia el municipio, queda marcada y no se puede quitar. Si el municipio nuevo es de otra agencia, la pantalla lo avisa: el cliente sigue con la agencia de hoy hasta que el ERP la cambie.
  - En una sucursal nueva no sale.
- **Una sucursal nueva** se une a un cliente del ERP con el mismo documento, con la coincidencia ya escogida, como al aprobar un registro.
- **Rechazar** pide un motivo, que le llega al cliente.
- La página del registro aprobado enlaza a sus cambios abiertos.
- **Un cambio ya cerrado** muestra solo lo que pidió el cliente, porque lo de hoy puede ser otra cosa.

## N3. Suspender la cuenta desde Clientes

En la ficha del cliente, un panel que **solo ve el administrador**:

```
CUENTA EN LA PLATAFORMA
  Estado   Activa                           [Suspender cuenta]
  Ver en Usuarios
```

Al presionar el botón:

```
  Suspender la cuenta de Tienda de Ejemplo
  No podrá ingresar y se cierran sus sesiones.
  La cuenta es una sola: afecta sus 3 sucursales.

  Motivo  [                                   ]
  [Suspender cuenta]   [Cancelar]
```

- Usa la misma ruta que Usuarios (`POST /users/{userId}/status`), así que conserva el motivo, el historial, la auditoría, el cierre de sesiones y el aviso de hoy ("Tu cuenta fue suspendida o desactivada").
- **Si ya está suspendida,** el botón es "Reactivar cuenta", también con motivo.
- **Sin cuenta:** "Este cliente no tiene cuenta en la plataforma", sin botón.
- Desactivar la cuenta y lo demás sigue en Usuarios.
- **No suspende las reservas.** Eso es HU-CUS-003: el cliente ingresa, pero no puede agregar al carrito.

## N4. Deshabilitar una sucursal

Para cuando una tienda cierra. En la misma ficha, porque cada sucursal es un cliente del ERP:

```
SUCURSAL
  Estado   Habilitada                  [Deshabilitar sucursal]
```

Al presionar el botón:

```
  Deshabilitar la sucursal Calle 1 # 2-3
  El cliente no podrá pedir desde ella. Sus otras 2 sucursales
  y su cuenta siguen igual.

  Motivo  [ La tienda cerró                  ]
          El cliente lo va a leer.
  [x] Inactivar también en el ERP
      Pasa a la lista de cambios que carga cartera.

  [Deshabilitar sucursal]   [Cancelar]
```

- **Solo el administrador.** Si más adelante lo hace también un encargado, por ejemplo el supervisor de ventas, se le da el permiso a ese rol (por confirmar).
- **No se borra nada:** quedan el historial, el motivo, quién lo hizo y cuándo. Se puede volver a habilitar, también con motivo.
- **Si es la única sucursal habilitada,** se permite, pero la confirmación avisa que el cliente se queda sin desde dónde pedir.
- **Al cliente le llega el aviso** con el motivo, y si tenía un cambio en revisión para esa sucursal, se cancela.
- El estado del cliente en el ERP sigue siendo el del ERP: la importación no habilita ni deshabilita una sucursal.
- Si la deshabilitan y la habilitan antes de cargar los cambios, la lista lleva las dos líneas en orden: "Activo → Inactivo" e "Inactivo → Activo". Si en el ERP ya está como se pide, no se agrega ninguna.
- Si todas las sucursales quedan deshabilitadas, Mi negocio dice "No tienes sucursales habilitadas" en vez de invitar a pedir.
- Qué pasa con las cotizaciones y los pedidos abiertos de esa sucursal se define con Cotizaciones (por confirmar). Mientras tanto, siguen su curso.

---

## Reglas

- **Los datos anteriores mandan hasta que se apruebe el cambio,** y el negocio sigue aprobado: puede comprar desde las sucursales que ya tiene.
- **Al aprobar,** el registro toma los datos nuevos. La dirección, el barrio y la ubicación pasan también al cliente; el nombre, el municipio y la agencia del cliente siguen siendo los del ERP, y cambian con la siguiente importación.
- **El teléfono y el correo** pasan al registro y a todos los clientes unidos, con una línea por cliente en la lista para el ERP. La razón social y el nombre también llevan una línea por cliente, si el revisor los manda al ERP.
- **La lista para el ERP no se edita:** cada cambio agrega una línea, en orden, y la más nueva es la que vale. Así, si cartera descarga el archivo y después llega otro cambio, no se pierde.
- **Si se retira el registro,** sus cambios abiertos se cancelan.
- **Una sucursal deshabilitada** sigue unida a su cliente del ERP. Si el cliente la pide otra vez como nueva, el revisor no la puede unir al mismo código: el administrador la habilita.
- **Límite:** 10 cambios por cuenta cada hora, contando los de teléfono y correo. Al pasarse, `429`.
- **Auditoría:** aprobar, rechazar, pasar a cartera, cambiar el teléfono o el correo y deshabilitar o habilitar una sucursal dejan quién, cuándo, el valor anterior y el nuevo.

**Barrio (corregido el 2026-12-12):** al aprobar un registro, el barrio queda en el cliente y, si es distinto del que hay en el ERP, pasa a la lista de cambios. Si el cliente no lo escribió, se queda el del ERP.

---

## Formas de guardar los cambios

| Forma | A favor | En contra |
|-------|---------|-----------|
| **Una tabla de solicitudes de cambio (propuesta)** | El registro aprobado no se toca hasta aprobar. Queda el historial de cada solicitud | Una tabla y unas rutas más |
| Otro registro completo en revisión | Reusa la pantalla de hoy | Rompe la regla de un solo registro abierto por cuenta, y cambiar una dirección obliga a revisar todo |
| Columnas "propuestas" en el registro y la sucursal | Sin tabla nueva | Pierde el historial, y una sucursal sin aprobar quedaría entre las aprobadas |

## Datos

**Tabla nueva `customers.business_change_request`:**

| Columna | Detalle |
|---------|---------|
| `business_change_request_id` | `uuid`, `uuidv7()`. Se expone en la API |
| `business_registration_id` | Registro aprobado al que pertenece |
| `business_registration_branch_id` | La sucursal que cambia. Null en la información principal. En una sucursal nueva, se llena al aprobar |
| `change_type` | `main_info`, `branch_update` o `new_branch` |
| `status` | `pending`, `new_customer` (en cartera), `approved`, `rejected` o `cancelled` |
| `legal_name`, `business_name` | Lo que pide, si es `main_info` |
| `address`, `neighborhood`, `municipality_id`, `latitude`, `longitude` | Lo que pide, si es de una sucursal. Va la sucursal completa, no solo lo que cambió |
| `sync_erp` | Lo que decidió el revisor. Null mientras está abierta y en una sucursal nueva |
| `reviewed_by`, `reviewed_at`, `review_note` | Como en el registro |
| `version`, `created_at`, `updated_at` | Bloqueo optimista y fechas |

- **Índices únicos parciales** sobre las abiertas (`pending` y `new_customer`): una `main_info` por registro y una `branch_update` por sucursal.
- **`business_registration_branch.erp_sync_declined`** (`boolean`, por defecto `false`): el revisor decidió no llevar al ERP los datos de esa sucursal, y la importación no crea el cambio. Vuelve a `false` cuando se aprueba otro cambio de la sucursal con la casilla marcada.
- **`business_registration_branch.disabled_at`, `disabled_by` y `disabled_reason`:** las tres juntas o ninguna. Al habilitarla quedan en null; el historial está en la auditoría.
- Una sucursal nueva entra a `business_registration_branch` solo al aprobarse, así que cotizaciones nunca la ve antes.

## API

En `06-customers.yaml`:

| Ruta | Rol | Para |
|------|-----|------|
| `GET /me/business-registration` | Cliente | Agrega documento, razón social, teléfono, correo, los cambios abiertos y el último rechazo de cada sección |
| `PUT /me/business-registration/contact` | Cliente | Teléfono y correo, al instante |
| `POST /me/business-registration/changes` | Cliente | Pedir un cambio que se revisa |
| `POST /me/business-registration/changes/{changeId}/cancel` | Cliente | Cancelar el suyo, si sigue abierto |
| `GET /business-changes` | Asesor, cartera, administrador | Lista por revisar, la más vieja primero. A quien solo es de cartera, las `new_customer` |
| `GET /business-changes/{changeId}` | Los mismos | Lo de hoy, lo que pide y, en una sucursal nueva, los clientes del ERP con el mismo documento |
| `POST /business-changes/{changeId}/approve` | Según el estado, como el registro | Con `syncErp`, o con el cliente o el código del ERP en una sucursal nueva |
| `POST /business-changes/{changeId}/send-to-credit` | Asesor, administrador | Solo una sucursal nueva |
| `POST /business-changes/{changeId}/reject` | Según el estado | Con el motivo |
| `GET /customers/{customerId}` | Asesor, administrador | Agrega `branch` (si está habilitada y el motivo) y `account` (`userId`, `branchCount` y `enabledBranchCount`), esta solo para el administrador |
| `POST /customers/{customerId}/branch/disable` | Administrador | Deshabilitar la sucursal, con el motivo y `syncErp` |
| `POST /customers/{customerId}/branch/enable` | Administrador | Habilitarla otra vez, con el motivo y `syncErp` |

- Las rutas del personal que cambian algo piden `If-Match`, como las del registro.
- **Errores nuevos:** `409 registration_not_approved`, `409 change_already_open`, `409 change_not_open`, `409 branch_disabled`, `409 branch_status_unchanged`, `404 branch_not_found` (el cliente no tiene cuenta), `422 nothing_to_change`, `422 not_a_new_branch` (solo una sucursal nueva pasa a cartera) y `422 erp_sync_required` (cambia el municipio y llega `syncErp: false`).
- El cambio o la sucursal de otra cuenta responde `404`, sin decir que existe.
- El estado de la cuenta sale de `GET /users/{userId}`, que ya es solo para el administrador y trae el `ETag` para cambiarlo.

## Avisos

| Evento | A quién | Aviso |
|--------|---------|-------|
| `BusinessChangeSubmitted` | Asesores y administradores de la agencia de la sucursal, como en el registro. En la información principal, los de todas sus sucursales | "Tienda de Ejemplo pidió un cambio" |
| `BusinessChangeSentToCredit` | Cartera | "Hay una sucursal por crear en el ERP" |
| `BusinessChangeApproved` | El cliente | "Aplicamos el cambio de tu negocio" |
| `BusinessChangeRejected` | El cliente | "No pudimos aplicar tu cambio", con el motivo |
| `BusinessBranchDisabled` | El cliente | "Deshabilitamos una de tus sucursales", con el motivo |
| `BusinessBranchEnabled` | El cliente | "Ya puedes pedir otra vez desde tu sucursal" |

Con el aviso abierto en otra ventana, Mi negocio y la lista del personal se refrescan solas, como hoy.

---

## Accesibilidad

- Cada sucursal es un botón con `aria-expanded`. El estado va en texto, no solo en color.
- Al guardar, el mensaje se anuncia con `role="status"` y el foco vuelve a la sección.
- La confirmación de suspender o deshabilitar recibe el foco, y Escape la cierra.

## Pruebas que se escriben primero

- **Cliente:**
  - El teléfono cambia al instante en el registro y en todos los clientes unidos, con su línea para el ERP.
  - Un cambio de dirección no toca nada hasta que se aprueba, y el negocio sigue pudiendo comprar.
  - Dos envíos a la vez de la misma sección dejan un solo cambio abierto.
  - No puede ver, cambiar ni cancelar lo de otra cuenta, y ninguna respuesta trae datos del ERP.
- **Personal:**
  - Aprobar con la casilla crea la línea para el ERP; sin ella no, y la siguiente importación tampoco.
  - Un cambio de municipio sin ERP responde `erp_sync_required`.
  - Aprobar y cancelar a la vez: gana uno solo.
  - Una sucursal nueva no se puede unir a un cliente que ya tiene otra cuenta.
  - Retirar el registro cancela sus cambios abiertos.
- **Suspender:**
  - Un asesor no recibe `account` ni ve el panel.
  - El administrador suspende desde la ficha, y el cliente sale con su aviso.
- **Deshabilitar una sucursal:**
  - Solo el administrador puede, y pide motivo.
  - La sucursal deja de poder reservar; las otras siguen igual.
  - Cancela su cambio abierto, y una importación no la habilita.
  - Al habilitarla vuelve a poder reservar.
- **Barrio:** al aprobar un registro, el barrio queda en el cliente y en la lista para el ERP si cambió.

## Orden de entrega

Cada una con su PR, docs antes que código:

1. **Suspender la cuenta y deshabilitar una sucursal desde Clientes:** es corta y no depende de lo demás. Hecha el 2026-12-12.
2. **Ver toda la información, cambiar el teléfono y el correo, y el arreglo del barrio.** Hecha el 2026-12-12.
3. **Cambios con revisión y sucursales nuevas.** Hecha el 2026-12-12.

Con esta aprobación quedaron al día las historias, las reglas del dominio, los eventos, el modelo `06-customers.dbml`, `erp-reports.md` y el contrato `06-customers.yaml`.

## Fuera de esta entrega

- Borrar una sucursal o pasar el negocio a otra cuenta.
- Varias personas con la misma cuenta de negocio.
- Suspender las reservas (HU-CUS-003).
- La app de campo.

## Para aprobar

Aprobado el 2026-12-11, con estas decisiones:

1. El teléfono y el correo cambian al instante; lo demás se revisa, y ahí se decide si va al ERP.
2. Información principal primero, después las sucursales, con la primera abierta.
3. El documento no se edita.
4. Si el revisor decide no llevar un cambio al ERP, la importación lo recuerda.
5. Un cambio de municipio siempre va al ERP, porque de ahí sale la agencia.
6. Mientras el primer registro está en revisión, no se edita.
7. El cliente no quita sucursales: las deshabilita el administrador, con un motivo.
8. El orden de las tres entregas.
