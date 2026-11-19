# Descripción general — Plataforma Distrialdana

> La tarjeta de presentación del sistema: qué es, para quién y con qué se construye.
> Lo que la empresa no ha confirmado va marcado **(por confirmar)**.

---

## ¿Qué es?

Plataforma digital de **Distribuciones Aldana y Cía. S. en C.**, distribuidora de productos de la canasta familiar del Huila, que vende al por mayor y al detal productos de varios aliados y proveedores.

- **Líneas de producto:** alimentos, dulcería, cuidado personal, aseo hogar y ferretería (por confirmar si todas entran a la plataforma).
- **Cobertura:** Huila, Tolima, Caquetá y Putumayo, con sede principal en Palermo (Huila) y agencias en Florencia, Ibagué y Puerto Asís.

La plataforma pone el catálogo de productos en manos de los clientes y de los asesores comerciales. Recibe solicitudes de **cotización** (no pedidos directos) y apoya la gestión de órdenes de compra a proveedores.

---

## Problema que resuelve

(por confirmar con la empresa)

Lo que se sabe hoy:

- El catálogo de productos vive en los archivos del ERP de la empresa.
- Hoy la empresa no tiene en línea un catálogo con productos y precios, ni un canal digital para pedidos o cotizaciones. Su presencia digital es un sitio web informativo y redes sociales.
- La fase 1 mostró cómo se vería un catálogo digital con carrito → cotización para los clientes y un catálogo en tablet para los asesores.

---

## Usuarios principales

| Rol | Quién es | Qué hace en la plataforma |
|-----|----------|---------------------------|
| Cliente (`customer`) | Tendero o negocio que le compra a la distribuidora | Consulta el catálogo y solicita cotizaciones desde la app del tendero |
| Asesor comercial (`sales_advisor`) | Vendedor de la distribuidora; la empresa tiene también supervisores de ventas | Muestra el catálogo en tablet a los clientes (por confirmar: si también crea cotizaciones a nombre del cliente, y si el supervisor de ventas es un rol aparte) |
| Facturación (`billing`) | Personal de facturación | (por confirmar) |
| Mercaderista (`merchandiser`) | Cargo de campo que existe en la empresa | (por confirmar) |
| Administrador (`admin`) | Responsable de la plataforma | Gestiona usuarios, roles y configuración |

---

## Tecnología

| Capa | Tecnología |
|------|------------|
| Arquitectura | Monolito modular: API, worker y tiempo real. Módulos comunicados con los patrones Observer y Outbox |
| Backend | Java + Spring |
| Base de datos | PostgreSQL 18 |
| Autenticación | JWT HS256 + tokens de renovación con rotación; inicio de sesión con Google |
| Pasarela de pagos | CapySoft Payment Sandbox (solo pruebas); pasarela real (por confirmar) |
| Frontend web y app del tendero | (por confirmar) |
| Infraestructura y despliegue | (por confirmar) |

---

## Estado actual

La empresa opera desde 1972.

| Fase | Qué es | Estado |
|------|--------|--------|
| Fase 1 | Prototipo web estático: catálogo, carrito → cotización simulada, app del tendero, catálogo para asesores en tablet y órdenes de compra a proveedores | En revisión por la gerencia |
| Fase 2 | Plataforma real; este repositorio documenta su diseño | En diseño. Aprobación de la gerencia (por confirmar) |

---

## Relación con otros documentos

- Alcance de la fase 2 → `scope.md` (pendiente)
- Glosario → `glossary.md` (pendiente)
- Reglas del proyecto → [00-governance](../00-governance/README.md)
