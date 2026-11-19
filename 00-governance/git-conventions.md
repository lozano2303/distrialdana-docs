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
| `readme` | `README.md` de la raíz |
| `changelog` | `CHANGELOG.md` de la raíz |
| `repo` | Configuración general del repositorio |

> Las demás carpetas se agregan a esta tabla a medida que se creen (ej. `data` para `06-data`).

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

- **Hoy:** se trabaja directo sobre `main`, porque el repositorio es solo de documentación y lo mantiene una sola persona.
- Estrategia de ramas y pull requests cuando haya más personas o empiece el código (por confirmar).

---

## Pull requests, merge y versionado

- Política de pull requests y revisiones (por confirmar).
- Estrategia de merge (por confirmar).
- Tags y versionado de la documentación (por confirmar).
