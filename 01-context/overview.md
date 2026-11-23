# Descripción general — Plataforma Distrialdana

> La tarjeta de presentación del sistema: qué es, para quién y con qué se construye.
> Lo que la empresa no ha confirmado va marcado **(por confirmar)**.

---

## ¿Qué es?

Plataforma digital de **Distribuciones Aldana y Cía. S. en C.**, distribuidora de productos de la canasta familiar del Huila, que vende al por mayor y al detal productos de varios aliados y proveedores.

- **Líneas de producto en la plataforma:** confitería, comida y aseo, las mismas del prototipo de la fase 1.
- **Cobertura:** Huila, Tolima, Caquetá y Putumayo, con sede principal en Palermo (Huila) y agencias en Florencia, Ibagué y Puerto Asís.

La plataforma pone el catálogo de productos en manos de los clientes y de los asesores comerciales. Recibe solicitudes de **cotización** (no pedidos directos), organiza las rutas de visita de los mercaderistas y apoya la gestión de órdenes de compra a proveedores.

---

## Problema que resuelve

La venta, las rutas de mercadeo y las compras se manejan a mano: catálogo en presentaciones, pedidos solo en la visita del asesor, rutas en hojas de cálculo con los festivos contados a mano y órdenes de compra impresas y firmadas en papel. Las órdenes de compra ya tienen una solución provisional: una [versión local](./local-purchase-orders.md) que se usa en la oficina desde noviembre de 2026 y que la fase 2 reemplaza. El detalle por área, el volumen y las hipótesis están en [problem-framing.md](../03-product/problem-framing.md); la propuesta para la gerencia, en [business-case.md](../03-product/business-case.md).

Además:

- El catálogo de productos vive en los archivos del ERP de la empresa.
- Hoy la empresa no tiene en línea un catálogo con productos y precios, ni un canal digital para pedidos o cotizaciones. Su presencia digital es un sitio web informativo y redes sociales.
- La fase 1 mostró cómo se vería un catálogo digital con carrito → cotización para los clientes y un catálogo en tablet para los asesores.

---

## Usuarios principales

| Rol | Quién es | Qué hace en la plataforma |
|-----|----------|---------------------------|
| Cliente (`customer`) | Tendero o negocio que le compra a la distribuidora | Consulta el catálogo y solicita cotizaciones desde la web del cliente |
| Asesor comercial (`sales_advisor`) | Vendedor de la distribuidora; la empresa tiene también supervisores de ventas | Muestra el catálogo en tablet a los clientes (por confirmar: si también crea cotizaciones a nombre del cliente, y si el supervisor de ventas es un rol aparte) |
| Facturación (`billing`) | Personal de facturación | (por confirmar: no aparece en el prototipo de la fase 1) |
| Mercaderista (`merchandiser`) | Personal de campo que visita a los clientes | Sigue sus rutas de visita, que se repiten en ciclos de dos semanas, y registra las visitas en la planilla que firman los clientes |
| Coordinador de mercadeo | Responsable de las rutas de los mercaderistas | Arma las rutas y el calendario de visitas, imprime la planilla y recibe las planillas firmadas (por confirmar: rol nuevo o permiso; no está en el modelo de Security) |
| Aprobador de órdenes de compra | Responsable de autorizar los gastos de la empresa con proveedores (por confirmar qué cargo lo hace, [Q-046](../15-project-control/open-questions.md#q-046)) | Firma las órdenes de compra y aprueba cada mes las órdenes recurrentes (por confirmar: rol nuevo o permiso; no está en el modelo de Security) |
| Recursos humanos (`human_resources`) | Área de personal | Gestiona las PQRSF, las postulaciones y los mensajes de contacto desde su panel |
| Tesorería (`treasury`) | Área que paga las órdenes de compra | Recibe por correo las órdenes aprobadas en el momento de la firma, y entra a la plataforma a verificarlas con su código |
| Administrador (`admin`) | Responsable de la plataforma | Gestiona usuarios, roles y configuración, e importa los datos de clientes y ventas del ERP |

---

## Tecnología

| Capa | Tecnología |
|------|------------|
| Arquitectura | Monolito modular: API, worker y tiempo real. Módulos comunicados con los patrones Observer y Outbox |
| Backend | Java 25 LTS + Spring Boot 4 |
| Base de datos | PostgreSQL 18 |
| Autenticación | JWT HS256 + tokens de renovación con rotación; inicio de sesión con Google |
| Pasarela de pagos | CapySoft Payment Sandbox (solo pruebas); pasarela real (por confirmar) |
| Web (sitio público, cliente y panel interno) | React + Vite |
| App del personal de campo (catálogo sin internet) | Expo (React Native) |
| Infraestructura y despliegue | VPS con Docker Compose, Cloudflare y Caddy ([ADR-014](../05-architecture/decisions/ADR-014-infrastructure.md)); monitoreo y respaldos fuera del VPS ([13-operations](../13-operations/README.md)) |

---

## Estado actual

La empresa opera desde 1972.

| Fase | Qué es | Estado |
|------|--------|--------|
| Fase 1 | Prototipo web estático: catálogo, carrito → cotización simulada, app del tendero, catálogo para asesores en tablet, rutas de mercadeo, órdenes de compra a proveedores y formularios de contacto y PQRSF | En revisión por la gerencia |
| Fase 2 | Plataforma real; este repositorio documenta su diseño | En diseño. Aprobación de la gerencia (por confirmar) |

---

## Relación con otros documentos

- Alcance de la fase 2 → [scope.md](./scope.md)
- Glosario → [glossary.md](./glossary.md)
- Reglas del proyecto → [00-governance](../00-governance/README.md)
