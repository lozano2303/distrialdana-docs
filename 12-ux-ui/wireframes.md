# Wireframes — Plataforma Distrialdana

> La organización de las pantallas clave: qué hay en cada una y dónde. Es estructura, no colores ni medidas exactas.
>
> **Estado:** borrador. Todos los datos son ficticios ("Aliado A", "Tienda La Esquina"). Las pantallas siguen el [mapa de navegación](./navigation-map.md) y usan los componentes del [sistema de diseño](./design-system.md).

---

## Índice

| # | Pantalla | Dónde | Historias |
|:-:|----------|-------|-----------|
| 1 | [Catálogo en el celular](#1-catálogo-en-el-celular) | Web, público y cliente | HU-CAT-001, HU-QUO-001 |
| 2 | [Detalle del producto](#2-detalle-del-producto) | Web | HU-CAT-002, HU-QUO-001 |
| 3 | [Carrito con reserva](#3-carrito-con-reserva) | Web, cliente | HU-QUO-001, HU-QUO-002 |
| 4 | [Cotización y chat](#4-cotización-y-chat) | Web, cliente | HU-QUO-004 a 008 |
| 5 | [Pendientes de la agencia](#5-pendientes-de-la-agencia) | Web, panel del asesor | HU-QUO-003, HU-QUO-013 |
| 6 | [Poner precios](#6-poner-precios) | Web, panel del asesor | HU-QUO-003, HU-QUO-014 |
| 7 | [Firmar órdenes por lote](#7-firmar-órdenes-por-lote) | Web, panel de compras | HU-PUR-002 |
| 8 | [Catálogo sin internet](#8-catálogo-sin-internet) | App de campo | HU-CAT-004, HU-CAT-005 |
| 9 | [Mi ruta del día](#9-mi-ruta-del-día) | App de campo | HU-MER-006 |

---

## 1. Catálogo en el celular

Dos columnas, filtros en una fila que se desliza, "+ caja" en la tarjeta. Viene de la app del tendero del prototipo.

```
┌──────────────────────────────────────┐
│ ☰  [logo]               🔍   🛒 3    │  encabezado fijo; 3 = cajas en el carrito
├──────────────────────────────────────┤
│ [Todos][Aseo][Comida][Confitería] ›  │  filtros: una fila, se desliza
│ Aliado A › Galletas                  │  migas de pan
├──────────────────────────────────────┤
│ ┌───────────────┐ ┌───────────────┐  │
│ │   [imagen]    │ │   [imagen]    │  │
│ │ Galletas de   │ │ Galletas con  │  │
│ │ avena         │ │ chocolate     │  │
│ │ Caja × 12     │ │ Caja × 24     │  │
│ │ Disponible    │ │ ✓ En tu       │  │  estado después de agregar
│ │      [+ caja] │ │   carrito (1) │  │
│ └───────────────┘ └───────────────┘  │
│ ┌───────────────┐ ┌───────────────┐  │
│ │   [imagen]    │ │   [imagen]    │  │
│ │ ...           │ │ Agotado       │  │  rojo solo si ya estaba agotado
│ └───────────────┘ └───────────────┘  │
├──────────────────────────────────────┤
│  Inicio   Catálogo   Carrito   Cuenta│  barra inferior (cliente con sesión)
└──────────────────────────────────────┘
```

- Sin sesión, "+ caja" lleva a ingresar y vuelve aquí.
- Sin precios en el catálogo: el precio lo pone el asesor en cada cotización ([entities-and-rules.md](../02-domain/entities-and-rules.md#reglas-1)).

---

## 2. Detalle del producto

```
┌───────────────────────────────────────────────────────────────────┐
│ [logo]   Catálogo  Aliados  Nosotros  Contacto     🔍   🛒 3  👤  │
├───────────────────────────────────────────────────────────────────┤
│ Catálogo › Comida › Aliado A › Galletas de avena                  │
│                                                                   │
│ ┌─────────────────────────┐  Galletas de avena                    │
│ │                         │  Aliado A · Marca B                   │
│ │        [imagen]         │                                       │
│ │                         │  Presentación                         │
│ │   Tocar para ampliar    │  (●) Caja × 12 · 12 × 30 g            │
│ └─────────────────────────┘  ( ) Caja × 24 · 24 × 30 g            │
│                                                                   │
│                              Cajas  [ − ]  2  [ + ]               │
│                              18 cajas disponibles                 │
│                                                                   │
│                              [   Agregar 2 cajas   ]              │
│                                                                   │
│                              Descripción del producto…            │
│                              Ref. 000000                          │
└───────────────────────────────────────────────────────────────────┘
```

- "Agregar" arriba, junto a la información, no al final de la página.
- "18 cajas disponibles" se ve con la sucursal escogida, y son las de su agencia; sin sesión, solo "Agotado" cuando aplica ([cart.md](./cart.md)).
- No deja pedir más cajas de las disponibles (`RNF-CON-01`); pasado el tope por presentación, lo dice (`RNF-CON-05`).

---

## 3. Carrito con reserva

```
┌──────────────────────────────────────┐
│ ←  Carrito                           │
│ Para: Calle 1 # 2-3 · Neiva [Cambiar]│
├──────────────────────────────────────┤
│ ┌──────────────────────────────────┐ │
│ │ ⏱ Tus cajas están reservadas     │ │  banner; en el último minuto
│ │   por 4:32                       │ │  pasa a "warning"
│ └──────────────────────────────────┘ │
│                                      │
│ Galletas de avena · Caja × 12        │
│ [ − ]  2  [ + ]              Quitar  │
│ ──────────────────────────────────── │
│ Jabón de barra · Caja × 50           │
│ [ − ]  1  [ + ]              Quitar  │
│ ──────────────────────────────────── │
│ 3 cajas · 2 productos                │
│                                      │
│ Cada cambio vuelve a reservar 5 min. │
│                                      │
│ [   Solicitar cotización   ]         │
│ Vaciar carrito                       │  enlace de texto
└──────────────────────────────────────┘
```

- El carrito es para una sucursal; el detalle está en [cart.md](./cart.md).
- "Solicitar cotización" llega con HU-QUO-002: [quote-request.md](./quote-request.md).
- No hay precios aquí: el carrito se envía como solicitud.
- Si tiene 2 cotizaciones abiertas, canceló 3 en el día o hay un producto sin cajas, el botón se deshabilita y dice por qué.
- Al solicitar pasa a la cotización: "Recibimos tu solicitud COT-2026-000123. Tu asesor te responde en horario hábil".

---

## 4. Cotización y chat

En el celular, el chat va **arriba**: es lo que el cliente viene a ver (en el prototipo empezaba unos 740 px más abajo).

```
┌──────────────────────────────────────┐
│ ←  COT-2026-000123     [Cotizada]    │  insignia de estado
├──────────────────────────────────────┤
│ Asesor: Asesor 1 · Agencia Centro    │
│ Responde antes de las 3:00 p. m.     │  plazo del cliente, en horario hábil
├──────────────────────────────────────┤
│        Hola, ¿te sirve el jueves?  ◀ │  asesor
│ ▶ Sí, en la mañana                   │  cliente
│     ── La cotización tiene precios ──│  sistema
│ [Escribir un mensaje…]        [Enviar]│
│ [Confirmar] [Ajustar] [Preguntar]    │  opciones rápidas
├──────────────────────────────────────┤
│ Galletas de avena  2 × $00.000  $00.000│
│ Jabón de barra     1 × $00.000  $00.000│
│ ──────────────────────────────────── │
│ Subtotal                      $00.000│
│ IVA                            $0.000│
│ Total                         $00.000│
├──────────────────────────────────────┤
│ [  Confirmar como pedido  ]          │  abre: forma de pago y entrega
│ Ajustar cantidades · Cancelar        │
└──────────────────────────────────────┘
```

**Confirmar** abre un paso con la forma de pago y el lugar de entrega (dirección registrada u otra). Termina en el recibo del pedido, el mejor momento del prototipo: "Pedido PED-2026-000045 confirmado", con el total, el pago, la entrega y el nombre del asesor.

---

## 5. Pendientes de la agencia

```
┌───────────────────────────────────────────────────────────────────┐
│ [logo] Panel            Pendientes (3)  Mis cotizaciones   🔔 2 👤│
├──────────┬────────────────────────────────────────────────────────┤
│ Cotizac. │ Pendientes de Agencia Centro                           │
│ Pedidos  │ ┌────────────────────────────────────────────────────┐ │
│ Clientes │ │ COT-2026-000123 · Tienda La Esquina · 3 cajas      │ │
│          │ │ Hace 12 min                    ⚠ Por recordar    │ │
│          │ │                                         [ Tomar ]  │ │
│          │ ├────────────────────────────────────────────────────┤ │
│          │ │ COT-2026-000124 · Tienda El Sol · 14 cajas         │ │
│          │ │ Hace 2 min                              [ Tomar ]  │ │
│          │ └────────────────────────────────────────────────────┘ │
└──────────┴────────────────────────────────────────────────────────┘
```

- La lista se actualiza sola por tiempo real: llegan las nuevas y **desaparecen las que tomó otro asesor**.
- Si dos toman la misma, el que pierde ve: "Otro asesor ya tomó esta solicitud" ([interaction-patterns.md](./interaction-patterns.md#tomar-una-solicitud)).

---

## 6. Poner precios

```
┌──────────┬────────────────────────────────────────────────────────┐
│ Cotizac. │ COT-2026-000123 · Tienda La Esquina   [En revisión]    │
│          │ Tomada por ti hace 3 min · vence a las 3:00 p. m.      │
│          ├───────────────────────────────┬────────────────────────┤
│          │ Producto      Cajas  $ / caja │ Chat                   │
│          │ Galletas av.    2   [_______] │ ▶ ¿Tienen otra marca?  │
│          │ Jabón barra     1   [_______] │ [Escribir…]   [Enviar] │
│          │ ───────────────────────────── │                        │
│          │ Subtotal              $00.000 │ El cliente no responde │
│          │ IVA                    $0.000 │ hace 16 min:           │
│          │ Total                 $00.000 │ [Cancelar por          │
│          │                               │  inactividad ▾]        │
│          │ [   Enviar cotización   ]     │                        │
└──────────┴───────────────────────────────┴────────────────────────┘
```

- "Cancelar por inactividad" aparece solo a los 15 minutos sin respuesta del cliente, con dos motivos: inactividad o posible orden falsa.

---

## 7. Firmar órdenes por lote

```
┌───────────────────────────────────────────────────────────────────┐
│ Compras › Firmas                                   Por firmar (4) │
├───────────────────────────────────────────────────────────────────┤
│ [✓] AB-26-0012  Proveedor A   Servicios     $0.000.000   Única    │
│ [✓] AB-26-0013  Proveedor B   Mercancía     $000.000     Mensual  │
│ [ ] C-26-0014   Proveedor C   Mantenim.     $00.000      Única    │
│                                                                   │
│ 2 órdenes seleccionadas · $0.000.000                              │
│                                       [ Firmar 2 órdenes ]        │
└───────────────────────────────────────────────────────────────────┘

        ┌─────────────────────────────────────────┐
        │ Confirma tu identidad                   │  diálogo
        │                                         │
        │ Va a aprobar 2 órdenes por $0.000.000.  │
        │ Contraseña  [••••••••••]                │
        │                                         │
        │           Cancelar   [ Firmar ]         │
        └─────────────────────────────────────────┘
```

- Después de firmar: "2 órdenes aprobadas. Se envió el correo a tesorería", con el código de verificación de cada una.
- Cada orden se puede abrir y ver como el formato en papel antes de firmar.

---

## 8. Catálogo sin internet

Tablet en horizontal, tranquilo y denso, como el catálogo para asesores del prototipo. **Sin precios, sin carrito, sin stock.**

```
┌───────────────────────────────────────────────────────────────────┐
│ ⚠ Sin conexión · Catálogo guardado el 20 nov, 6:10 a. m.          │  banner
├───────────────────┬───────────────────────────────────────────────┤
│ 🔍 Buscar…        │ Aliado A › Galletas                           │
│                   │ ┌──────────────────┐  Galletas de avena       │
│ Aliado A      42  │ │                  │  Marca B                 │
│  Galletas     12  │ │     [imagen]     │  Caja × 12 · 12 × 30 g   │
│  Pasabocas     9  │ │                  │  Caja × 24 · 24 × 30 g   │
│ Aliado B      31  │ │ Tocar para       │  Ref. 000000             │
│ Aliado C      18  │ │ ampliar          │                          │
│                   │ └──────────────────┘                          │
├───────────────────┴───────────────────────────────────────────────┤
│  Catálogo        Descargas        Avisos        Cuenta            │
└───────────────────────────────────────────────────────────────────┘
```

- Textos de 14 px o más.
- **Descargas** muestra el tamaño, la fecha y "Actualizar": baja solo lo que cambió y, si se corta, el catálogo anterior sigue usable (`RNF-OFF-02`, `OFF-03`).

---

## 9. Mi ruta del día

```
┌──────────────────────────────────────┐
│ Mi ruta · Lunes 2 de marzo           │
│ Semana 1 del ciclo · 6 visitas       │
├──────────────────────────────────────┤
│ 1  Tienda La Esquina                 │
│    Barrio Centro · 45 min            │
│ ──────────────────────────────────── │
│ 2  Tienda El Sol                     │
│    Barrio Norte · 30 min             │
│ ──────────────────────────────────── │
│ 3  Supermercado La 10  · Cubre a     │
│    Mercaderista 2 (ausencia)         │  cobertura por ausencia
│ ──────────────────────────────────── │
│ …                                    │
├──────────────────────────────────────┤
│ La planilla de esta semana está      │
│ aprobada: recójala en la agencia.    │
└──────────────────────────────────────┘
```

- La plataforma solo **muestra** la ruta; el resultado de cada visita vuelve en la planilla firmada, que registra el coordinador (HU-MER-005).
