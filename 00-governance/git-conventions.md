# Convenciones Git — Distrialdana

> Lee este documento antes de hacer tu primer commit en este repositorio.
> Cubre los dos repositorios: el de documentación (`distrialdana-docs`) y el monorepo del código ([ADR-017](../05-architecture/decisions/ADR-017-code-repository.md)).
> Las reglas de identidad, commits y merge son las mismas en los dos; las ramas y el CI cambian (ver [Repositorio del código](#repositorio-del-código)).

---

## Identidad y autoría

- Cada commit va con la identidad Git de la persona que lo hace (`user.name` y `user.email`).
- No se agregan líneas de coautoría ni de atribución a herramientas de IA (`Co-Authored-By` u otras).

---

## Formato de commits (Conventional Commits)

```
tipo(scope): descripción corta
```

- En **inglés**, en minúsculas, en modo imperativo y sin punto final.
- **Muy corto:** una línea, idealmente menos de 50 caracteres.
- Un commit = un cambio lógico. Nada de "wip" ni "fixing stuff".

### Tipos

| Tipo | Cuándo usarlo |
|------|---------------|
| `feat` | Documento o sección nueva |
| `docs` | Ajuste o corrección de un documento que ya existe |
| `fix` | Corrección de un error (dato, enlace o diagrama equivocado) |
| `refactor` | Reorganizar archivos o carpetas sin cambiar el contenido |
| `chore` | Configuración del repositorio (`.gitignore`, `.gitattributes`, plantillas) |

### Scopes

El scope es el nombre de la carpeta **sin el número**, o el archivo de la raíz que se toca:

| Scope | Carpeta o archivo |
|-------|-------------------|
| `governance` | `00-governance/` |
| `context` | `01-context/` |
| `domain` | `02-domain/` |
| `product` | `03-product/` |
| `requirements` | `04-requirements/` |
| `architecture` | `05-architecture/` |
| `data` | `06-data/` |
| `api` | `07-api/` |
| `uml` | `08-uml/` |
| `devops` | `10-devops/` |
| `quality` | `11-quality/` |
| `ux-ui` | `12-ux-ui/` |
| `operations` | `13-operations/` |
| `training` | `14-training/` |
| `project-control` | `15-project-control/` |
| `readme` | `README.md` de la raíz |
| `changelog` | `CHANGELOG.md` de la raíz |
| `repo` | Configuración general del repositorio |

> Si se crea una carpeta nueva, su scope se agrega a esta tabla.

### Ejemplos

```
feat(governance): add readme and changelog
docs(readme): add initial project overview
fix(governance): correct changelog link
chore(repo): add gitattributes
```

---

## Changelogs

- Todo cambio se registra en el `CHANGELOG.md` de su carpeta, **en el mismo commit** que el cambio.
- Si el cambio es el más reciente de la carpeta, se actualiza también la fila de esa carpeta en el `CHANGELOG.md` de la raíz.

---

## Ramas

```
main                 ← Documentación revisada. No se hace commit directo.
  └── tipo/scope     ← Una rama por paso de trabajo (ej. feat/governance)
```

- **Nombre:** `tipo/scope`, con los mismos tipos y scopes de los commits. Ejemplos: `feat/governance`, `feat/context`, `fix/governance`.
- Si el scope ya tuvo una rama, se agrega una descripción corta en kebab-case: `docs/governance-branches`.
- Una rama = un paso de trabajo. No se mezclan carpetas que no tienen relación.
- La rama nace de `main` actualizado y se borra después del merge.
- No se usan `dev` ni `hotfix`. A `main` solo se llega por pull request y con el workflow `docs` en verde ([Cuidar `main`](#cuidar-main)).

### Cuidar `main`

Los dos repositorios son privados y la cuenta usa el plan gratuito de GitHub, que **no aplica la protección de ramas ni los rulesets en repositorios privados**. Por eso, mientras el equipo sea de una persona:

- **El CI corre igual en cada PR**, pero GitHub no impide fusionar si falla. La regla es no fusionar un PR con un check en rojo.
- **Cada repositorio tiene un hook `pre-push` local** que frena el push directo a `main`. Vive en `.git/hooks/`, así que no se versiona: en un clon nuevo hay que volver a ponerlo.
- Cuando entre otra persona al equipo o la plataforma salga a producción, se activa la protección de verdad con GitHub Pro o Team (por confirmar).

El hook, en `.git/hooks/pre-push`:

```sh
#!/bin/sh
# Frena el push directo a main: los cambios entran por pull request.
# Para saltarlo a propósito: git push --no-verify
while read local_ref local_sha remote_ref remote_sha; do
  if [ "$remote_ref" = "refs/heads/main" ]; then
    echo "pre-push: no se hace push directo a main. Usa una rama y un pull request." >&2
    exit 1
  fi
done
exit 0
```

---

## Pull requests

- Cada rama llega a `main` por un pull request.
- El título del PR sigue el formato de los commits: `feat(governance): add governance rules`.
- La descripción dice qué documentos se agregaron o cambiaron y qué quedó "(por confirmar)".
- Antes del merge se revisa el contenido en GitHub y que los changelogs estén actualizados.
- Cada PR pasa por el workflow `docs` de GitHub Actions: valida los contratos con Redocly, los diagramas con Mermaid y los enlaces internos. Si falla, se corrige antes del merge (ver [ci-cd.md](../10-devops/ci-cd.md#repositorio-de-documentación)).

---

## Merge

- Se usa **merge commit** ("Create a merge commit" en GitHub). No se usan squash ni rebase.
- Así se conservan los commits cortos de cada rama y el commit de merge marca dónde entró cada PR.
- El commit de merge deja el mensaje que pone GitHub (`Merge pull request #N from ...`). Es la única excepción al formato de commits.
- Después del merge: actualizar `main` local (`git pull`) y borrar la rama (`git branch -d tipo/scope`).

---

## Versionado

- **Decidido (TD-020):** la documentación lleva un tag por cada versión de la plataforma que sale: `v0.1.0`, `v0.2.0` y así. El tag se pone en `main` del repo de docs el mismo día que se publica la versión del monorepo, con el mismo número.
- Así se puede ver cómo estaba el diseño cuando salió cada versión. Entre versiones no hay tags: `main` es lo vigente.
- El primero es `v0.1.0`, del 2026-12-11. Es una versión de desarrollo: no se desplegó.

---

## Repositorio del código

El monorepo del código ([ADR-017](../05-architecture/decisions/ADR-017-code-repository.md)) usa los mismos commits, changelogs y merge commit, con estas diferencias:

### Ramas

```
main                      ← Siempre lista para salir. Cada merge se puede probar en QA.
  ├── feat/HU-QUO-001-…   ← Una rama corta por historia de usuario
  ├── fix/…               ← Un arreglo, también los urgentes
  └── chore/…             ← Dependencias, configuración, CI
```

- **Nombre:** `tipo/descripcion-en-kebab-case`. Si es una historia, empieza por su código: `feat/HU-QUO-001-carrito`.
- Las ramas duran días, no semanas. Lo que no está terminado no se fusiona.
- No hay `dev` ni `hotfix/`: un arreglo urgente sigue el mismo camino que cualquier cambio y sale con un tag de parche.

### Scopes

El scope es el módulo (`catalog`, `quotes`, `security`…) o la pieza (`web`, `app`, `ci`, `db`). Ejemplo: `feat(quotes): add cart reservation`.

### Protección de `main`

- Solo por pull request, con el CI en verde ([ci-cd.md](../10-devops/ci-cd.md#pipeline-de-pull-request)). Mientras el repositorio siga en el plan gratuito, se cuida igual que el de documentación ([Cuidar `main`](#cuidar-main)).
- Al menos una revisión cuando haya más de una persona en el equipo (por confirmar).

### Versiones

- Una versión es un **tag anotado `vX.Y.Z`** sobre un commit de `main` que pasó QA.
- `X` cambia cuando se rompe algo para los usuarios o la app instalada, `Y` cuando hay funciones nuevas y `Z` cuando son solo arreglos.
- Solo un tag se despliega en producción, con aprobación manual ([ci-cd.md](../10-devops/ci-cd.md#pipeline-de-versión)).

```powershell
git tag -a v1.2.0 -m "v1.2.0: reservas de stock en el carrito"
```

```powershell
git push origin v1.2.0
```
