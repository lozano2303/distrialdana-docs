# Backlog técnico — Plataforma Distrialdana

> Pendientes técnicos y de documentación: decisiones que le tocan al equipo, cosas que funcionan pero no como deberían, y documentos que quedaron atrás de una decisión. Separado de las historias de usuario.
>
> **Revisado:** 2026-11-21. **Documento vivo.**

---

## Decisiones técnicas pendientes

Las decide el equipo; no necesitan a la gerencia. La mayoría se resuelven al crear el monorepo.

| ID | Decisión | Opciones | Cuándo | Dónde aparece |
|----|----------|----------|:------:|---------------|
| TD-001 | Herramienta para los límites entre módulos | **Decidido:** Spring Modulith, `ApplicationModules.verify()` en `ModularityTests` | v0.1 | [testing-strategy.md](../11-quality/testing-strategy.md#3-módulo) |
| TD-002 | Validador de respuestas contra OpenAPI | **Decidido:** `ContractValidator` en las pruebas, con json-schema-validator de networknt (OpenAPI 3.1). swagger-request-validator no entiende 3.1 | v0.1 | [testing-strategy.md](../11-quality/testing-strategy.md#4-contrato-y-permisos) |
| TD-003 | Comparar el contrato generado por el código con el de 07-api | **Decidido:** sin springdoc ni oasdiff; `ContractRoutesTests` compara las rutas de Spring con las de los contratos | v0.1 | [ci-cd.md](../10-devops/ci-cd.md#pipeline-de-pull-request), [guidelines.md](../07-api/guidelines.md#contratos) |
| TD-004 | Espacios de trabajo de JavaScript en el monorepo | **Decidido:** pnpm | v0.1 | [ADR-017](../05-architecture/decisions/ADR-017-code-repository.md) |
| TD-005 | Qué eventos van por Observer y cuáles por Outbox | **Decidido:** todo evento que otro módulo escucha va por el Outbox de Spring Modulith, con `eventId` para no repetir efectos | v0.1 | [ADR-002](../05-architecture/decisions/ADR-002-module-events-observer-outbox.md#cómo-quedó-el-outbox) |
| TD-006 | Un usuario de base de datos por schema | **Decidido:** un solo usuario de la aplicación y otro de migraciones; la revisión de cada PR mira que el SQL no cruce schemas | v0.1 | [modeling-conventions.md](../06-data/modeling-conventions.md#usuarios-de-base-de-datos) |
| TD-007 | Respaldo de PostgreSQL | **Decidido:** pgBackRest dentro del contenedor de PostgreSQL, a S3 (R2; RustFS en local), probado en local. WAL-G queda de plan B | v0.1 | [backup-and-recovery.md](../13-operations/backup-and-recovery.md) |
| TD-008 | Chequeo externo de disponibilidad | **Decidido:** chequeo sintético de Grafana Cloud, cada minuto desde 2 sondas. Listo y documentado; falta que quien opera cree la cuenta y el chequeo | v0.1 | [observability.md](../13-operations/observability.md#cómo-está-armado) |
| TD-009 | Set de íconos | **Decidido:** Lucide (`lucide-react`) | v0.1 | [design-system.md](../12-ux-ui/design-system.md#iconos) |
| TD-010 | Nombre del paquete de tokens | **Decidido:** `@distrialdana/tokens`, en `packages/tokens` ([ADR-017](../05-architecture/decisions/ADR-017-code-repository.md)) | v0.1 | [design-system.md](../12-ux-ui/design-system.md#de-dónde-salen-los-tokens) |
| TD-011 | Servicio contra bots en contacto y registro | **Decidido:** Turnstile de Cloudflare. Se construye al montar el VPS, porque necesita la cuenta y el dominio de Cloudflare | v0.1 | [10-customer-service.yaml](../07-api/contracts/10-customer-service.yaml) |
| TD-012 | Números de los límites por IP | **Decidido:** moderados (registro 5 por IP por hora; códigos 3 por correo y 10 por IP cada 15 minutos; la API 300 por IP por minuto), con Bucket4j en memoria. Se ajustan con el piloto | v0.1 | [guidelines.md](../07-api/guidelines.md#límites) |
| TD-013 | Tamaños máximos de archivo por categoría | **Decidido:** imágenes del catálogo 2 MB; hojas de vida, soportes y PDF de órdenes 5 MB; reportes del ERP 20 MB | v0.1 | [02-storage.dbml](../06-data/models/02-storage.dbml) |
| TD-014 | Idioma de los mensajes de los registros y del código | **Decidido:** español en los registros y los mensajes de la API; inglés en el código | v0.1 | [ADR-008](../05-architecture/decisions/ADR-008-language.md) |
| TD-015 | Reloj ajustable solo en el perfil `qa` para probar vencimientos | — | v0.2 | [qa-gate.md](../11-quality/qa-gate.md#flujos-de-punta-a-punta) |
| TD-016 | Dónde se genera el PDF de la orden firmada | Worker o API | v0.3 | [seq-purchase-signing](../08-uml/diagrams/seq-purchase-signing.md) |
| TD-017 | Muestreo de trazas | **Decidido:** 10 % y todas las que fallan (`5xx` o error fuera de una petición), por cola en Alloy; la aplicación le envía todas | v0.1 | [observability.md](../13-operations/observability.md#trazas) |
| TD-018 | Dónde va el registro de QA y el de operación | Carpetas del monorepo o versiones de GitHub | v0.2 | [qa-gate.md](../11-quality/qa-gate.md#registro-de-qa), [maintenance.md](../13-operations/maintenance.md#registro-de-operación) |
| TD-019 | Normalizar los `x-roles` de los contratos a códigos de rol | Depende de [Q-002](./open-questions.md#q-002) | v0.1 | [security-testing.md](../11-quality/security-testing.md#matriz-de-permisos) |
| TD-020 | Versionar esta documentación con tags | **Decidido:** un tag `vX.Y.0` en docs el día que sale cada versión de la plataforma | v0.1 | [git-conventions.md](../00-governance/git-conventions.md#versionado) |
| TD-021 | Cómo se crea el primer administrador en cada ambiente: el registro solo crea clientes | **Decidido:** al arrancar, el proceso `api` lo crea con el correo de `DISTRIALDANA_BOOTSTRAP_ADMIN_EMAIL` si ningún administrador ha entrado nunca, y le manda el código para poner la contraseña | Antes del primer despliegue | [local-setup.md](../10-devops/local-setup.md#4-backend), [security-rules.md](../00-governance/security-rules.md#autorización) |
| TD-022 | Navegación de la app de campo | **Decidido:** expo-router, con rutas por archivos y pestañas abajo. Los nombres de archivo van en inglés porque nadie los ve ([ADR-008](../05-architecture/decisions/ADR-008-language.md)). React Navigation a mano queda descartado: expo-router lo usa por dentro y ahorra la configuración | v0.4 | [navigation-map.md](../12-ux-ui/navigation-map.md#app-de-campo) |
| TD-023 | Pruebas de la app de campo | **Decidido:** jest-expo y Testing Library de React Native. Vitest no corre el código de React Native sin transformarlo como Metro; jest-expo ya trae esa transformación y los simulacros de los módulos nativos | v0.4 | [testing-strategy.md](../11-quality/testing-strategy.md#1-unitarias) |
| TD-024 | Datos en la app de campo | **Decidido:** TanStack Query con internet, igual que la web; la base local (`expo-sqlite`, [ADR-009](../05-architecture/decisions/ADR-009-offline-catalog.md)) entra con las Descargas | v0.4 | [interaction-patterns.md](../12-ux-ui/interaction-patterns.md#sin-internet-app-de-campo) |
| TD-025 | Íconos y fuentes en la app de campo | **Decidido:** `lucide-react-native` (el mismo set de TD-009). Blinker e Inter van dentro de la app, de los paquetes `@expo-google-fonts/*`: se empaquetan al construir y no se piden a internet | v0.4 | [design-system.md](../12-ux-ui/design-system.md#tipografía) |
| TD-026 | Títulos y descripción por página en la web, que es una SPA | **Decidido:** el hook `usePageMeta` cambia el `<title>` y las `<meta>` fijas de `index.html`, que traen las del inicio para quien no corre JavaScript. Las etiquetas de React 19 dentro del componente quedan descartadas: duplican las fijas en vez de cambiarlas. Sin react-helmet (otra dependencia) ni prerenderizado por ahora: se revisa si Google indexa mal las páginas públicas | v0.1 | [public-site.md](../12-ux-ui/public-site.md#títulos-y-descripciones) |
| TD-027 | Mapas de Google en Contacto sin cookies de terceros | **Decidido:** cada agencia muestra su dirección y un enlace a Google Maps; el mapa embebido carga solo al hacer clic en "Ver mapa". Así no hace falta un banner de cookies (hallazgo S-11) | v0.1 | [public-site.md](../12-ux-ui/public-site.md#cookies) |
| TD-028 | Base local y archivos del catálogo sin internet | **Decidido:** `expo-sqlite` para la copia del catálogo, con FTS5 y `remove_diacritics` para buscar sin tildes, y `expo-file-system` para las imágenes. Los dos vienen en Expo Go y siguen la versión del SDK. Las pruebas usan `node:sqlite` de Node detrás de la misma interfaz, sin simular SQL a mano. AsyncStorage y MMKV quedan descartados: no buscan por texto | v0.4 | [ADR-009](../05-architecture/decisions/ADR-009-offline-catalog.md#actualización-cómo-se-construye) |

---

## Documentación que quedó atrás

Decisiones que ya se tomaron, pero el documento original todavía dice "(por confirmar)" o "pendiente". No cambian nada de fondo: hay que actualizarlas para que no confundan.

| ID | Documento | Decía | Ya se decidió en |
|----|-----------|-------|------------------|
| DD-001 | [01-context/overview.md](../01-context/overview.md) | Infraestructura y despliegue: por confirmar | [ADR-014](../05-architecture/decisions/ADR-014-infrastructure.md) |
| DD-002 | [01-context/scope.md](../01-context/scope.md) | Reserva de stock por confirmar; "Requisitos → 04-requirements (pendiente)" | 5 minutos desde el carrito ([entities-and-rules.md](../02-domain/entities-and-rules.md#reglas-1)); la carpeta existe |
| DD-003 | [04-requirements/user-stories.md](../04-requirements/user-stories.md) (HU-QUO-001) | La reserva dura entre 5 y 10 minutos | 5 minutos, renovados con cada cambio |
| DD-004 | [ADR-012](../05-architecture/decisions/ADR-012-stock-reservations.md) | Duración entre 5 y 10 minutos; si empieza en el carrito | Igual que DD-003 |
| DD-005 | [ADR-003](../05-architecture/decisions/ADR-003-java-spring.md) | Versión de Java y Spring Boot; el frontend por confirmar | Java 25 LTS y Spring Boot 4.x ([local-setup.md](../10-devops/local-setup.md)); frontend en [ADR-013](../05-architecture/decisions/ADR-013-frontend.md) |
| DD-006 | [ADR-001](../05-architecture/decisions/ADR-001-modular-monolith.md) | El nombre de la carpeta que reemplaza a la 09 | No aplica ([documentation-status.md](./documentation-status.md)) |
| DD-007 | [ADR-011](../05-architecture/decisions/ADR-011-file-storage.md) | El proveedor se elige con el despliegue | RustFS, antes MinIO ([ADR-014](../05-architecture/decisions/ADR-014-infrastructure.md)) |
| DD-008 | [ADR-013](../05-architecture/decisions/ADR-013-frontend.md) | Monorepo por confirmar | [ADR-017](../05-architecture/decisions/ADR-017-code-repository.md) |
| DD-009 | [migration-strategy.md](../06-data/migration-strategy.md) | Herramienta del respaldo antes de migrar | pgBackRest a R2 ([backup-and-recovery.md](../13-operations/backup-and-recovery.md)) |
| DD-010 | [documentation-rules.md](../00-governance/documentation-rules.md) | Formato de los diagramas por confirmar | Mermaid ([08-uml](../08-uml/README.md)) |
| DD-011 | [security-rules.md](../00-governance/security-rules.md) | Manejo de incidentes de seguridad por confirmar | [incident-management.md](../13-operations/incident-management.md) |
| DD-012 | [ADR-004](../05-architecture/decisions/ADR-004-postgresql-18.md) | Separar las tablas por módulo, por ejemplo con un schema (por confirmar) | Un schema por módulo ([modeling-conventions.md](../06-data/modeling-conventions.md)) |
| DD-013 | [domain-map.md](../02-domain/domain-map.md) | Si el catálogo guarda precios de lista | El precio solo existe en la cotización ([Q-063](./open-questions.md#q-063) queda como idea) |
| DD-014 | [domain-map.md](../02-domain/domain-map.md) | Relación entre el cliente del ERP y el usuario (por confirmar) | Decidida ([Q-017](./open-questions.md#q-017)): el cliente registra su negocio desde cero y el personal lo cruza con el ERP; una cuenta por NIT |
| DD-015 | [00-governance/README.md](../00-governance/README.md) | Equipo y roles (por confirmar) | Una persona ([R-004](./risks.md#r-004)) |

**Estado:** ✅ DD-001 a DD-011 se corrigieron el 2026-11-21 en la rama `docs/sync-decisions`; DD-012 a DD-015 salieron de la auditoría y se corrigieron en `docs/audit-fixes`. Si aparecen más, se agregan aquí con un número nuevo.

---

## Deuda técnica

Lo que funcione pero no como debería, una vez exista el código. Viene de los postmortems, de las revisiones de código y de QA.

| ID | Descripción | Impacto si no se resuelve | Esfuerzo | Prioridad | Versión |
|----|-------------|---------------------------|:--------:|:---------:|:-------:|
| — | Todavía no hay código | — | — | — | — |
