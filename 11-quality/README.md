# 11-quality — Calidad

> Cómo se asegura que la plataforma hace lo que debe y lo sigue haciendo con cada cambio: qué pruebas se escriben, con qué herramientas, cuánta carga debe aguantar, qué se revisa en seguridad y qué debe pasar para dar QA por aprobado.

---

## Principio

**Cada requisito dice cómo se comprueba, y cada comprobación corre sola.** Los requisitos no funcionales ya traen su forma de verificarse ([non-functional.md](../04-requirements/non-functional.md)); esta sección dice con qué prueba, en qué momento y con qué meta. Lo que no se puede automatizar se revisa con una lista fija, no de memoria.

---

## Documentos en esta sección

| Archivo | Responde | Estado |
|---------|----------|--------|
| [CHANGELOG.md](./CHANGELOG.md) | Registro de cambios de esta carpeta | ✅ |
| [testing-strategy.md](./testing-strategy.md) | ¿Qué tipos de prueba hay, con qué herramienta, cuánta cobertura y en qué pipeline corre cada una? ¿Cómo se comprueba cada requisito no funcional? | Borrador |
| [tdd-guide.md](./tdd-guide.md) | ¿Cómo se escribe primero la prueba, capa por capa, en Java + Spring? | Borrador |
| [performance-testing.md](./performance-testing.md) | ¿Cuánta carga debe aguantar, con qué escenarios de k6 y qué metas? | Borrador |
| [iso-25010.md](./iso-25010.md) | ¿A qué característica de ISO/IEC 25010:2023 responde cada requisito no funcional y qué partes de la norma no tienen requisito? | Borrador |
| [security-testing.md](./security-testing.md) | ¿Qué se revisa en seguridad, con qué herramienta y qué hallazgo bloquea una versión? | Borrador |
| [qa-gate.md](./qa-gate.md) | ¿Qué debe pasar para dar QA por aprobado? ¿Cuáles son los flujos de punta a punta? ¿Dónde queda el registro? | Borrador |
| [code-review.md](./code-review.md) | ¿Qué revisa quien revisa un pull request? | Borrador |

---

## De dónde sale y a dónde va

| Viene de | Qué toma |
|----------|----------|
| [non-functional.md](../04-requirements/non-functional.md) | Las metas y la forma de verificar cada requisito |
| [user-stories.md](../04-requirements/user-stories.md) | Los criterios de aceptación que prueban los flujos |
| [07-api](../07-api/README.md) | Los contratos contra los que se validan las respuestas, y los roles de cada ruta (`x-roles`) para las pruebas de permisos |
| [ci-cd.md](../10-devops/ci-cd.md) | En qué pipeline corre cada prueba y el paso de QA |
| TuEvento (`11-quality`) | La pirámide, la cobertura por capa, la guía de TDD y k6 con umbrales |

| Alimenta a | Qué le da |
|------------|-----------|
| [traceability-matrix.md](../04-requirements/traceability-matrix.md) | La columna "Pruebas": qué pruebas cubren cada historia |
| [ci-cd.md](../10-devops/ci-cd.md) | Qué corre en cada pipeline y qué hace fallar un PR o una versión |

## Qué cambió frente a TuEvento

| En TuEvento | Aquí | Por qué |
|-------------|------|---------|
| Pact para contratos | Las respuestas reales se validan contra los contratos de 07-api en las pruebas de integración | Monorepo: el productor y los consumidores cambian en el mismo PR |
| Una prueba de carga | Siete escenarios de k6, incluida la concurrencia por la última caja y el tiempo real | Cada escenario encuentra un tipo de falla distinto |
| Permisos probados a mano | Pruebas de permisos generadas desde `x-roles` de los contratos | 159 operaciones por 7 roles no se prueban a mano |
| Seguridad sin criterio de bloqueo | OWASP ZAP y ASVS, con qué severidad bloquea | Que "pasó seguridad" signifique lo mismo cada vez |
| E2E solo web | Playwright para la web y Maestro para la app de Expo | La app tiene un catálogo sin internet que hay que probar en el dispositivo |
| — | Pruebas por módulo con Spring Modulith | Límites entre módulos y eventos |

---

## Lo que no está aquí

| Tema | Dónde |
|------|-------|
| Definition of Done y Definition of Ready | Fase 2, cuando empiece el desarrollo (por confirmar) |
| Monitoreo en producción e incidentes | [13-operations](../13-operations/README.md) |
