# Convenciones Git — Distrialdana

> Lee este documento antes de hacer tu primer commit en este repositorio.
> Por ahora cubre el repositorio de documentación (`distrialdana-docs`).
> Las reglas para el repositorio de código de la fase 2 (por confirmar).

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
| `requirements` | `04-requirements/` |
| `architecture` | `05-architecture/` |
| `data` | `06-data/` |
| `api` | `07-api/` |
| `uml` | `08-uml/` |
| `readme` | `README.md` de la raíz |
| `changelog` | `CHANGELOG.md` de la raíz |
| `repo` | Configuración general del repositorio |

> Las demás carpetas se agregan a esta tabla a medida que se creen (ej. `devops` para `10-devops`).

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
- No se usan `dev`, `hotfix` ni ramas protegidas mientras el repositorio sea solo de documentación.

---

## Pull requests

- Cada rama llega a `main` por un pull request.
- El título del PR sigue el formato de los commits: `feat(governance): add governance rules`.
- La descripción dice qué documentos se agregaron o cambiaron y qué quedó "(por confirmar)".
- Antes del merge se revisa el contenido en GitHub y que los changelogs estén actualizados.
- No hay CI/CD: no hay nada que compilar ni probar.

---

## Merge

- Se usa **merge commit** ("Create a merge commit" en GitHub). No se usan squash ni rebase.
- Así se conservan los commits cortos de cada rama y el commit de merge marca dónde entró cada PR.
- El commit de merge deja el mensaje que pone GitHub (`Merge pull request #N from ...`). Es la única excepción al formato de commits.
- Después del merge: actualizar `main` local (`git pull`) y borrar la rama (`git branch -d tipo/scope`).

---

## Versionado

- Tags y versionado de la documentación (por confirmar).
