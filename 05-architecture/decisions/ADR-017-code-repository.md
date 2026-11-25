# ADR-017 — Repositorio del código: monorepo aparte de la documentación, con `main` y tags

- **Fecha:** 2026-11-20
- **Estado:** Aceptada
- **Autor:** Cristofer Lozano

---

## Contexto

La plataforma tiene tres piezas de código: el backend Java + Spring ([ADR-003](./ADR-003-java-spring.md)), la web en React + Vite y la app de campo en Expo ([ADR-013](./ADR-013-frontend.md)). Comparten el contrato de la API ([07-api](../../07-api/README.md)) y deben cambiar juntas cuando ese contrato cambia. Hay que decidir:

- Si el código vive con la documentación o aparte.
- Si las tres piezas van en uno o en varios repositorios.
- Cómo se ramifica el código y qué marca una versión que sale a producción.

Restricciones: un equipo pequeño, un solo servidor ([ADR-014](./ADR-014-infrastructure.md)) y un ambiente de QA que corre en local ([environments.md](../../10-devops/environments.md)).

---

## Decisión

**Decidimos:**

| Pieza | Elección |
|-------|----------|
| Documentación | Se queda en este repositorio (`distrialdana-docs`) |
| Código | Un **monorepo** propio con el backend, la web y la app, cada uno en su carpeta: **`distrialdana`** |
| Herramientas del monorepo | **Maven** con `mvnw` para el backend; **espacios de trabajo de pnpm** para la web, la app y `packages/` |
| Ramas del código | **`main` como única rama permanente**, con ramas cortas `feat/…` y `fix/…` que llegan por pull request |
| Versiones | Un **tag `vX.Y.Z`** sobre un commit de `main`. Solo un tag sale a producción, con aprobación manual |

**Por qué:**
- **Aparte de la documentación:** la documentación cambia por decisiones del negocio y el código por desarrollo. Mezclarlos ensucia el historial de los dos y obliga a que el CI del código corra por un cambio de texto.
- **Monorepo:** un cambio en el contrato de la API toca el backend, la web y la app en **un solo pull request**, y el CI prueba las tres piezas juntas. Los tipos y el cliente de la API se comparten sin publicar paquetes.
- **`main` y tags:** hay una sola rama que mantener al día, el tag dice exactamente qué commit salió y un arreglo urgente sigue el mismo camino que cualquier cambio.

---

## Alternativas evaluadas

| Alternativa | A favor | En contra | Por qué no |
|-------------|---------|-----------|------------|
| Monorepo de código aparte de la documentación, `main` y tags | Un PR por cambio de contrato; una rama; versiones exactas | El CI debe saber qué carpeta cambió para no construir todo siempre | — (elegida) |
| Código y documentación en el mismo repositorio | Todo en un lugar | Historial mezclado; el CI corre por cambios de texto; permisos iguales para todo | Mezcla dos ritmos de trabajo distintos |
| Un repositorio por pieza (backend, web, app) | Cada pieza con su CI simple | Un cambio de contrato son tres PR que hay que coordinar; tipos compartidos como paquete aparte | Más coordinación para un equipo pequeño |
| `main` y `dev`, como en TuEvento | Conocido por el equipo; separa lo integrado de lo publicado | Dos ramas que se desincronizan; los hotfix hay que devolverlos a `dev` | El tag ya separa lo integrado de lo publicado, sin una segunda rama |

---

## Consecuencias

**Positivas:**
- Un cambio de contrato se revisa y se prueba completo en un solo PR.
- Se puede saber con certeza qué hay en producción: el tag apunta a un commit y a una imagen.
- Volver atrás es desplegar la imagen del tag anterior.

**Negativas o costos:**
- Cada pipeline filtra por carpeta (`paths`) para no construir la app cuando solo cambió el backend.
- `main` debe estar siempre lista para salir: lo que no está terminado no se fusiona, o va detrás de una opción apagada en la configuración (por confirmar si hace falta).
- pnpm se instala aparte de Node.js ([local-setup.md](../../10-devops/local-setup.md#requisitos)). Se eligió sobre npm porque instala más rápido y ocupa menos disco con tres proyectos de JavaScript.

**Documentos afectados:**
- [10-devops/ci-cd.md](../../10-devops/ci-cd.md)
- [00-governance/git-conventions.md](../../00-governance/git-conventions.md)
- [overview.md](../overview.md)
