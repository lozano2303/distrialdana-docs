# Changelog — 11-quality

Cambios de la carpeta `11-quality`.
Formato basado en [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/); las entradas más recientes van arriba.

## [Sin publicar]

### Cambiado

- 2026-12-14 — `testing-strategy.md`: CON-05 con las cotizaciones abiertas en el tope y el límite de cancelaciones.
- 2026-12-14 — `performance-testing.md`: la última caja después del arreglo, y la causa corregida: en caliente era la fila por el producto; con la API recién arrancada es la CPU.
- 2026-12-14 — `performance-testing.md`: cuarta medición, con el carrito. El KVM 4 atiende 2.600 usuarios sin errores y un cambio de cajas se ve en 21 ms (p95). Quedan un `503` en la última caja y las conexiones que se caen con el tiempo real recién arrancado.
- 2026-12-14 — `performance-testing.md`: la carga del carrito: la última caja, el catálogo con sesión y el stock en vivo.
- 2026-12-11 — `performance-testing.md`: pruebas de ruptura con los límites del KVM 2. Ocho hallazgos (F-01 a F-08) y los resultados después de los arreglos: el login desde muchas IPs ya no tumba el catálogo (tope de 1 petición de autenticación a la vez), la API vuelve sola tras un crash y la base caída responde `503` en 3 s.
- 2026-12-10 — `performance-testing.md`: tercera medición con el catálogo rediseñado (entrega E). La búsqueda que perdona errores saturaba la base; ahora solo se usa si lo exacto no encuentra nada. El KVM 4 atiende 2.600 usuarios con las metas cumplidas y p95 de 5,7 ms en el pico de 1.200.
- 2026-12-10 — `performance-testing.md`: pendiente medir el catálogo rediseñado de la entrega E contra la segunda medición.
- 2026-12-05 — `qa-gate.md`: `E2E-01` con el registro del negocio y su aprobación.
- 2026-12-04 — `testing-strategy.md`: `REN-01` se mide con Lighthouse sobre el build antes de cada versión.
- 2026-12-04 — `iso-25010.md`: lo del sitio público no es requisito de calidad; remite a la lista de salida de `public-site.md`.
- 2026-12-04 — `performance-testing.md`: enlace a ADR-019 (por qué k6 y no JUnit 5).
- 2026-12-03 — `testing-strategy.md`: la app de campo se prueba con jest-expo y Testing Library de React Native (TD-023); la pirámide decía Vitest.
- 2026-12-03 — `security-testing.md`: casos de la ráfaga de contraseñas (S-04) y de cambiar de dirección dentro del mismo `/64` de IPv6 (S-09).
- 2026-12-02 — `security-testing.md`: la CSP debe permitir `frame-src https://www.google.com` por los mapas de Contacto.
- 2026-12-02 — `security-testing.md`: revisar en Caddy que la IP del visitante llegue bien y que un `X-Forwarded-For` inventado no la cambie.
- 2026-11-30 — `performance-testing.md`: segunda medición con el catálogo optimizado (texto de búsqueda guardado, una consulta por página, caché de líneas y aliados). El KVM 4 aguanta 2.600 usuarios con p95 de 4 ms: cumple el pico con margen y no hace falta el KVM 8 por el catálogo.
- 2026-11-30 — `performance-testing.md`: primera medición del catálogo con k6 (humo, carga, pico y estrés), en qué se parece al VPS, los repartos de CPU probados y la conclusión: el KVM 2 no alcanza; se recomienda el KVM 4.
- 2026-11-28 — `testing-strategy.md`: `MAN-01` con Modulith `verify()` y un solo usuario de base (TD-001 y TD-006).
- 2026-11-28 — `testing-strategy.md`: `ContractRoutesTests` y la lista `NOT_BUILT_YET` (TD-003); por qué no springdoc con oasdiff.
- 2026-11-28 — `testing-strategy.md`: validación de cada respuesta contra su contrato (TD-002): qué revisa, dónde están los contratos, cómo se apaga en una prueba y por qué no swagger-request-validator.
- 2026-11-27 — `testing-strategy.md` y `tdd-guide.md`: las pruebas de integración usan RustFS con Testcontainers.
- 2026-11-26 — `security-testing.md`: las contraseñas de las pruebas van en constantes, para que GitGuardian no las tome por secretos.
- 2026-11-25 — `security-testing.md`: lista de falsos positivos marcados, con el de SpotBugs para `InetAddress`.
- 2026-11-25 — `security-testing.md`: SpotBugs bloquea desde prioridad media (decía hallazgos altos); el monorepo es privado. `testing-strategy.md`: las metas por capa ya las revisa JaCoCo; la regla de que la cobertura nunca baje sigue pendiente en el CI.
- 2026-11-21 — `tdd-guide.md`: las capas de un módulo dejan de estar "por confirmar"; se distinguen la forma hexagonal y la de capas simples (ADR-018).
- 2026-11-21 — `qa-gate.md`: el ejemplo del registro de QA citaba HU-QUO-016, que no existe; ahora HU-QUO-014. Se corrige la cifra de requisitos no funcionales de una entrada anterior: son 47, no 50 (hallazgos de la auditoría).
- 2026-11-21 — `README.md`, `testing-strategy.md` y `security-testing.md`: disponibilidad y respaldos se comprueban en producción con el SLO y la prueba de restauración mensual; enlace al procedimiento de datos personales expuestos.
- 2026-11-21 — `testing-strategy.md`: accesibilidad probada contra WCAG 2.2 AA.
- 2026-11-20 — `testing-strategy.md` y `security-testing.md`: en cada PR, Trivy para dependencias y SpotBugs con FindSecBugs para el código del backend.

### Agregado

- 2026-12-04 — `iso-25010.md`: los 47 requisitos no funcionales frente a ISO/IEC 25010:2023, las subcaracterísticas sin requisito propio y por qué la protección (*safety*) no aplica de forma directa.
- 2026-11-20 — `code-review.md` (borrador): lo que ya revisa el CI; lista de revisión (el cambio, reglas del negocio, pruebas, módulos y datos, API, seguridad, legibilidad); cómo comentar y tiempos. Sirve de autorrevisión mientras el equipo sea de una persona.
- 2026-11-20 — `qa-gate.md` (borrador): lo que debe estar listo antes de QA, siete criterios para aprobar, diez flujos de punta a punta (`E2E-01` a `E2E-10`, cinco críticos) con Playwright y Maestro, y la plantilla del registro de QA por versión. `security-testing.md`: enlace a la regla de acciones que no se repiten.
- 2026-11-20 — `security-testing.md` (borrador): capas de revisión (gitleaks, Trivy, SpotBugs con FindSecBugs, ZAP); matriz de permisos generada desde `x-roles` y pruebas por recurso (que cada quien vea solo lo suyo); casos de abuso del negocio; escaneo base, de la API y completo con ZAP; encabezados de seguridad; qué severidad bloquea una versión; OWASP ASVS 5.0 por nivel.
- 2026-11-20 — `performance-testing.md` (borrador): supuestos de un escenario pesado (12.000 clientes activos, 4 agencias, hasta 1.200 conectados en el pico), mezcla del tráfico, siete escenarios de k6 (humo, carga, estrés, pico, resistencia, concurrencia por la última caja y tiempo real), metas como umbrales, cómo correrlos sin falsear el resultado y qué se registra.
- 2026-11-20 — `tdd-guide.md` (borrador): la guía completa de TuEvento adaptada a Java 25, JUnit y Spring: ciclo, FIRST, dobles de prueba, capas de un módulo con ejemplos del carrito, la cotización, la última caja y los eventos; cómo probar plazos en horario laboral y festivos; objetos de valor con el código de la orden de compra; orden de trabajo y herramientas.
- 2026-11-20 — `testing-strategy.md` (borrador): pirámide con el nivel de módulo (Spring Modulith) y el de contrato y permisos; herramientas; cobertura por capa que nunca baja; qué corre en cada momento; cómo se comprueba cada uno de los 47 requisitos no funcionales; reglas (tiempo controlado, festivos, pruebas inestables).
- 2026-11-20 — `README.md` de la sección: cada requisito con su comprobación automática; de dónde sale y a dónde va; qué cambió frente a TuEvento.
- 2026-11-20 — Este `CHANGELOG.md`.
