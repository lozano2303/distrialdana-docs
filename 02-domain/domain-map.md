# Mapa del dominio — Plataforma Distrialdana

> Los contextos del negocio y cómo se relacionan. Cada contexto es un **módulo** del monolito modular.
>
> **Estado:** borrador. Sale del [alcance](../01-context/scope.md), que a su vez sale del prototipo de la fase 1.
> Los nombres de los módulos van en inglés porque son los del código; los términos, en el [glosario](../01-context/glossary.md).

---

## Resumen

| # | Contexto | Módulo | Tipo | Responsabilidad |
|---|----------|--------|------|-----------------|
| 1 | Catálogo | `catalog` | Principal | Qué se vende: aliados, líneas, productos, presentaciones y stock |
| 2 | Cotizaciones | `quotes` | Principal | Del carrito al pedido, pasando por la revisión del asesor |
| 3 | Clientes | `customers` | De apoyo | Los negocios que le compran a la distribuidora |
| 4 | Mercadeo | `merchandising` | De apoyo | Rutas y visitas de los mercaderistas |
| 5 | Compras | `purchasing` | De apoyo | Órdenes de compra a proveedores, aprobación electrónica y recurrentes |
| 6 | Atención al cliente | `customer_service` | De apoyo | PQRSF, contacto y postulaciones |
| 7 | Seguridad | `security` | Genérico | Usuarios, roles, sesiones y aceptación de políticas |
| 8 | Integración con el ERP | `erp_integration` | Genérico | Traer datos del ERP y traducirlos al lenguaje de la plataforma |
| 9 | Notificaciones | `notifications` | Genérico | Avisar a cada usuario dentro de la plataforma y por correo |
| 10 | Archivos | `storage` | Genérico | Guardar imágenes y documentos, con versiones y registro de cambios |
| 11 | Ubicaciones | `locations` | Genérico | Departamentos, municipios, agencias y su cobertura |

- **Principal:** lo que hace distinta a la plataforma y donde vale la pena invertir más diseño.
- **De apoyo:** necesario para el negocio, pero más sencillo.
- **Genérico:** problema conocido, con soluciones estándar.

---

## Contextos

### 1. Catálogo (`catalog`)

| Campo | Valor |
|-------|-------|
| **Responsabilidad** | Mantener lo que la distribuidora vende y su disponibilidad |
| **Entidades principales** | Aliado, Línea, Categoría, Segmento, Marca, Producto, Presentación |
| **Lenguaje propio** | Referencia, caja, stock, nombre comercial |
| **Datos de origen** | ERP, a través de Integración con el ERP |

- El catálogo no guarda precios: el precio existe solo en la cotización, lo pone el asesor. Sugerir precios desde una lista del ERP es una idea pendiente ([Q-063](../15-project-control/open-questions.md#q-063)).

### 2. Cotizaciones (`quotes`)

| Campo | Valor |
|-------|-------|
| **Responsabilidad** | Llevar la compra del cliente desde el carrito hasta el pedido |
| **Entidades principales** | Carrito, Solicitud de cotización, Cotización, Pedido, Conversación |
| **Lenguaje propio** | Forma de pago, entrega, ajustar, cancelar |
| **Quién la usa** | Cliente y asesor comercial |

- Ciclo: solicitud → revisión del asesor → cotización con precios → confirmación → pedido.
- Qué pasa con el pedido después de confirmado: si se envía al ERP o se gestiona aquí (por confirmar).

### 3. Clientes (`customers`)

| Campo | Valor |
|-------|-------|
| **Responsabilidad** | Mantener los negocios que le compran a la distribuidora |
| **Entidades principales** | Cliente, Registro del negocio, Cambio para el ERP, Incidencia, Suspensión de reservas |
| **Lenguaje propio** | Cliente activo, cliente inactivo, cliente nuevo, verificación rápida |
| **Datos de origen** | ERP, a través de Integración con el ERP; y el registro del negocio que hace el cliente |

- Lo usan Cotizaciones (quién pide) y Mercadeo (a quién se visita).
- El cliente registra su negocio desde cero y el personal lo cruza por dentro con el ERP, con un solo botón "Aprobar"; los clientes nuevos los crea cartera en el ERP. Una sola cuenta por NIT ([Q-017](../15-project-control/open-questions.md#q-017), [06-customers.dbml](../06-data/models/06-customers.dbml)).

### 4. Mercadeo (`merchandising`)

| Campo | Valor |
|-------|-------|
| **Responsabilidad** | Planear y registrar las visitas de los mercaderistas a los clientes |
| **Entidades principales** | Ruta, Ciclo, Visita, Calendario, Planilla |
| **Lenguaje propio** | Semana 1, semana 2, festivo, recepción |
| **Quién la usa** | Coordinador de mercadeo y mercaderista |

- Usa las ventas del ERP para armar las rutas (por confirmar para qué exactamente).

### 5. Compras (`purchasing`)

| Campo | Valor |
|-------|-------|
| **Responsabilidad** | Gestionar las órdenes de compra y de servicios a proveedores: los gastos de la empresa, no la mercancía que se revende (por confirmar, [Q-046](../15-project-control/open-questions.md#q-046)) |
| **Entidades principales** | Proveedor, Orden de compra, Firma, Orden recurrente, Aprobación mensual |
| **Lenguaje propio** | Por firmar, aprobada, recurrente |
| **Quién la usa** | Quien crea las órdenes y el aprobador |

- Un proveedor de Compras no es un aliado del Catálogo: a los aliados se les compra la mercancía, y eso no pasa por Compras (por confirmar, [Q-046](../15-project-control/open-questions.md#q-046)).

### 6. Atención al cliente (`customer_service`)

| Campo | Valor |
|-------|-------|
| **Responsabilidad** | Recibir y gestionar lo que clientes y terceros le escriben a la empresa |
| **Entidades principales** | PQRSF, Mensaje de contacto, Postulación |
| **Lenguaje propio** | Petición, queja, reclamo, sugerencia, felicitación |
| **Quién la usa** | Usuarios con cuenta para enviar PQRSF y postulaciones; cualquier persona para el mensaje de contacto; recursos humanos (rol `human_resources`) o el administrador para consultar y gestionar |

- Recibe datos personales: aplica la Ley 1581 ([security-rules.md](../00-governance/security-rules.md)).

### 7. Seguridad (`security`)

| Campo | Valor |
|-------|-------|
| **Responsabilidad** | Identidad de los usuarios, roles, permisos, sesiones y aceptación de políticas |
| **Entidades principales** | Usuario, Rol, Permiso, Sesión, Documento legal, Aceptación de política |
| **Lenguaje propio** | Activación, bloqueo, revocar |
| **Estado** | Ya tiene modelo de datos en borrador (19 tablas) |

- Roles que pide el prototipo y no están en el modelo: coordinador de mercadeo y aprobador de órdenes de compra (por confirmar: rol nuevo o permiso).

### 8. Integración con el ERP (`erp_integration`)

| Campo | Valor |
|-------|-------|
| **Responsabilidad** | Traer productos, clientes y ventas del ERP y traducirlos al modelo de la plataforma |
| **Entidades principales** | Importación, Registro importado |
| **Lenguaje propio** | Nombre del ERP, inconsistencia |
| **Forma** | Importación de archivos, como en el prototipo, o conexión directa (por confirmar) |

- Funciona como **capa anticorrupción**: los nombres y códigos del ERP no se filtran al resto de los módulos.

### 9. Notificaciones (`notifications`)

| Campo | Valor |
|-------|-------|
| **Responsabilidad** | Convertir los eventos de los demás módulos en avisos para cada usuario |
| **Entidades principales** | Notificación, Plantilla de aviso |
| **Lenguaje propio** | Leída, sin leer, canal |
| **Canales** | Dentro de la plataforma (`in_app`) y correo (`email`) |

- Un solo idioma, español; no hay varios idiomas por ahora.
- No tiene reglas de negocio propias: escucha eventos y avisa.

### 10. Archivos (`storage`)

| Campo | Valor |
|-------|-------|
| **Responsabilidad** | Guardar las imágenes de los productos y los documentos que suben los usuarios |
| **Entidades principales** | Archivo, Versión de archivo, Registro de cambios |
| **Lenguaje propio** | Versión, huella del archivo |
| **Quién la usa** | Catálogo (imágenes), Atención al cliente (soportes y hojas de vida), Compras (PDF de las órdenes aprobadas) |

- Cada cambio de un archivo deja una versión nueva y una entrada en el registro de cambios, para auditoría.
- Permite saber qué archivos cambiaron desde una fecha: así el catálogo sin internet descarga solo lo nuevo.

### 11. Ubicaciones (`locations`)

| Campo | Valor |
|-------|-------|
| **Responsabilidad** | Mantener el territorio de la empresa: departamentos, municipios, agencias y los municipios que atiende cada agencia |
| **Entidades principales** | Departamento, Municipio, Agencia, Cobertura |
| **Lenguaje propio** | Sede principal, agencia, municipio de cobertura |
| **Quién la usa** | Clientes (municipio y agencia del negocio), Cotizaciones (dirección de entrega, asesor por agencia), Mercadeo (rutas por agencia), Compras y Atención al cliente (ciudad) |

- Los departamentos y municipios son datos públicos, con su código DANE.
- No guarda direcciones ni coordenadas de nadie: esas son datos de su dueño (el cliente en Clientes, la entrega en Cotizaciones), porque pueden ser datos personales.

---

## Relaciones entre contextos

```
                    ┌─────────────────────┐
                    │  Integración ERP    │
                    └──┬───────┬───────┬──┘
           productos   │       │       │  ventas
                       ▼       ▼clientes▼
               ┌──────────┐ ┌──────────┐ ┌──────────┐
               │ Catálogo │ │ Clientes │ │ Mercadeo │
               └────┬─────┘ └─┬──────┬─┘ └────▲─────┘
                    │         │      └────────┘
                    ▼         ▼
               ┌────────────────────┐
               │    Cotizaciones    │
               └────────────────────┘

   ┌─────────┐   ┌────────────────────┐   ┌───────────┐
   │ Compras │   │ Atención al cliente│   │ Seguridad │ ← la usan todos
   └─────────┘   └────────────────────┘   └───────────┘

   ┌────────────────┐   ┌──────────┐   ┌─────────────┐
   │ Notificaciones │   │ Archivos │   │ Ubicaciones │ ← servicios compartidos
   └────────────────┘   └──────────┘   └─────────────┘
```

| Contexto A | Relación | Contexto B | Descripción |
|------------|----------|------------|-------------|
| Catálogo | depende de | Integración ERP | Los productos llegan del ERP ya traducidos |
| Clientes | depende de | Integración ERP | Los clientes llegan del ERP ya traducidos |
| Mercadeo | depende de | Integración ERP | Las ventas llegan del ERP para armar las rutas |
| Cotizaciones | depende de | Catálogo | Una cotización se arma con productos y presentaciones del catálogo |
| Cotizaciones | depende de | Clientes | Cada cotización es de un cliente |
| Mercadeo | depende de | Clientes | Las rutas visitan clientes |
| Todos | depende de | Seguridad | Quién es el usuario y qué puede hacer |
| Notificaciones | escucha a | Todos | Reacciona a los eventos de los demás módulos y avisa |
| Catálogo, Atención al cliente, Compras | depende de | Archivos | Guardan sus imágenes y documentos ahí |
| Clientes, Cotizaciones, Mercadeo, Compras, Atención al cliente | depende de | Ubicaciones | Usan sus municipios y agencias |

- **Cómo se comunican:** un módulo no lee las tablas de otro. Consulta su interfaz pública o reacciona a sus eventos (patrones Observer y Outbox). Los eventos se definen en [domain-events.md](./domain-events.md).
- Compras y Atención al cliente no dependen de otros contextos de negocio. Compras no usa el Catálogo porque sus órdenes son gastos, no mercancía (por confirmar, [Q-046](../15-project-control/open-questions.md#q-046)).

---

## Lo que falta definir

- Precio: lo pone el asesor en cada cotización, sin lista de precios en la plataforma. Si más adelante se carga una lista desde el ERP para sugerir precios (por confirmar).
