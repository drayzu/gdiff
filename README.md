# gdiff

<p align="center"><img src="media/gdiff.webp" width="100%" alt="La página de gdiff: miles de puntos de luz se reúnen hasta formar los archivos cambiados; después, el código eliminado se deshace en luz y vuelve a armarse como el código nuevo."></p>

Un comando para ver el diff de **cualquier repo git** como una página hecha de luz. Cada carácter de tu código es un punto: lo agregado brilla, lo eliminado cae como brasas, y puedes ver cómo el código de antes se transforma en el de después.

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

## Qué tiene la página

- **Radiografía del cambio.** La silueta real de cada archivo, dibujada con un punto por carácter. Pasa el puntero para leer una línea; haz clic para ir a ella.
- **Antes y después.** El código eliminado se deshace en luz, y esa misma luz arma el código nuevo. Con `b` vas y vuelves.
- **Otras tres vistas.** Unificado, lado a lado y archivo completo, con colores de sintaxis y diferencias marcadas palabra por palabra.
- **Contexto a pedido.** Las líneas iguales quedan plegadas, y un clic las abre.
- **Código y comentarios por separado.** Verde y rojo son código; azul y ámbar, comentarios. Se pueden filtrar.
- **Revisión con avance.** Marca archivos como vistos: se recuerda, y si el archivo cambia vuelve a quedar pendiente.
- **Copiar la ubicación.** Un clic en el número de línea copia `ruta:línea`.

Tema claro y oscuro, funciona en el celular y respeta la opción de reducir movimiento. Los lockfiles, archivos eliminados y diffs muy grandes parten cerrados.

| Tecla | Acción |
|---|---|
| `n` / `p` | Cambio siguiente o anterior |
| `j` / `k` | Archivo siguiente o anterior |
| `v` | Marcar como visto y seguir |
| `b` | Pasar del antes al después |
| `s` / `f` | Lado a lado / archivo completo |
| `a` / `d` | Solo agregado / solo eliminado |
| `c` / `o` | Solo código / solo comentarios |
| `x` | Abrir o cerrar el archivo |
| `/` | Buscar archivo |
| `t` | Tema claro u oscuro |
| `Esc` | Quitar filtros |
| `?` | Ver los atajos |

## Detección de comentarios

Es heurística, por extensión: `//` y `/* */` (JS/TS, Java, C, C#, Go, Rust, CSS…), `#` (Python, shell, YAML, TOML, `.env`, Dockerfile…), docstrings de Python, `--` (SQL, Lua), `<!-- -->` (HTML, XML, Markdown, Vue, Svelte), `<# #>` en PowerShell, `REM`/`::` en `.bat`, entre otros. Una línea con código y un comentario al final cuenta como código.

## Estructura

```
bin/gdiff.cmd                     lanzador Windows
bin/gdiff                         lanzador sh (Git Bash, macOS, Linux)
src/git-diff-html.mjs             lee git diff, clasifica líneas y genera el HTML
src/git-diff-html.template.html   la página (CSS, JS y WebGL, sin dependencias)
```
