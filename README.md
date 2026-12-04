# gdiff

Un comando para ver el diff de **cualquier repo git** como una página HTML clara y visual. Distingue código, comentarios y líneas en blanco, tanto agregadas como eliminadas, y permite ver cada archivo completo tal como queda.

Solo necesita **Node.js 18+** y **git**. No tiene dependencias.

## Instalación

```powershell
git clone https://github.com/drayzu/gdiff.git
cd gdiff
.\install.ps1
```

En macOS/Linux:

```sh
git clone https://github.com/drayzu/gdiff.git
cd gdiff && ./install.sh
```

`install.ps1` agrega la carpeta `bin` del repo al PATH del usuario (en terminales nuevas). `install.sh` crea un symlink en `~/.local/bin`. Como apuntan al repo, para actualizar basta con `git pull`.

Para desinstalar en Windows: `.\install.ps1 -Uninstall`.

## Uso

Dentro de cualquier repo:

| Comando | Qué muestra |
|---|---|
| `gdiff` | Cambios sin commitear (staged + unstaged) respecto de HEAD, más archivos nuevos sin seguimiento |
| `gdiff --staged` | Solo lo que está en staging |
| `gdiff main...HEAD` | Lo que tu rama agrega respecto de `main` (como un PR) |
| `gdiff main` | Working tree respecto de `main` |
| `gdiff HEAD~3 HEAD` | Un rango de commits |
| `gdiff -- src/` | Solo ciertas rutas |
| `gdiff -w` | Cualquier otra opción se pasa a `git diff` |

Opciones propias:

- `--no-untracked`: no incluir archivos nuevos sin seguimiento.
- `--no-full`: no incluir el contenido completo de los archivos (HTML más liviano).
- `-o archivo.html`: dónde guardar el HTML (por defecto, `%TEMP%\gdiff\` o `/tmp/gdiff/`).
- `--no-open`: no abrir el navegador.
- `-h`: ayuda.

## Qué tiene el HTML

- **Resumen:** archivos por estado, líneas agregadas/eliminadas separadas en código, comentarios y blancos, balance neto y una barra de proporciones.
- **Colores por tipo de línea:** código agregado (verde), comentario agregado (azul), código eliminado (rojo), comentario eliminado (naranja), blancos marcados aparte. En líneas modificadas se resalta solo el tramo que cambió.
- **Vistas:** unificada, lado a lado y **archivo completo** (el archivo tal como queda, con lo agregado resaltado y marcadores clicables donde se eliminaron líneas). También hay un botón 📄 Completo por archivo.
- **Filtros:** líneas (todas / agregadas / eliminadas), tipo (todo / código / comentarios), y mostrar contexto, blancos y etiquetas. Los filtros activos aparecen como chips con ✕ y se recuerdan entre usos.
- **Panel lateral:** lista de archivos con conteos y minibarra, filtrable.
- **Atajos:** `j`/`k` archivo siguiente/anterior · `x` colapsar · `s` vista · `f` archivo completo · `a`/`d` agregadas/eliminadas · `c`/`o` código/comentarios · `Esc` limpiar filtros · `/` buscar.
- Tema claro/oscuro. Los lockfiles, archivos eliminados y diffs muy grandes parten colapsados.

## Detección de comentarios

Es heurística, por extensión: `//` y `/* */` (JS/TS, Java, C, C#, Go, Rust, CSS…), `#` (Python, shell, YAML, TOML, `.env`, Dockerfile…), docstrings de Python, `--` (SQL, Lua), `<!-- -->` (HTML, XML, Markdown, Vue, Svelte), `<# #>` en PowerShell, `REM`/`::` en `.bat`, entre otros. Una línea con código y un comentario al final cuenta como código.

## Estructura

```
bin/gdiff.cmd                     lanzador Windows
bin/gdiff                         lanzador sh (Git Bash, macOS, Linux)
src/git-diff-html.mjs             lee git diff, clasifica líneas y genera el HTML
src/git-diff-html.template.html   la página (CSS + JS, sin dependencias)
```
