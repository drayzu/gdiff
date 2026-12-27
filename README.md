<p align="center">
  <picture><source media="(prefers-color-scheme: dark)" type="image/avif" srcset="media/cover-dark.avif"><source media="(prefers-color-scheme: dark)" srcset="media/cover-dark.webp"><source type="image/avif" srcset="media/cover-light.avif"><img src="media/cover-light.webp" width="100%" alt="gdiff. Mira cómo cambió tu código. Cinco líneas rojas se deshacen en puntos de luz y se arman como una sola línea verde."></picture>
</p>

```
npm install -g github:drayzu/gdiff
```

<p align="center">
  <picture><source media="(prefers-color-scheme: dark)" type="image/avif" srcset="media/uso-dark.avif"><source media="(prefers-color-scheme: dark)" srcset="media/uso-dark.webp"><source type="image/avif" srcset="media/uso-light.avif"><img src="media/uso-light.webp" width="100%" alt="Tres comandos. gdiff: lo que acabas de cambiar. gdiff 3: los últimos 3 commits. gdiff rama: lo que agrega tu rama."></picture>
</p>

<p align="center">
  <picture><source media="(prefers-color-scheme: dark)" type="image/avif" srcset="media/mapa-dark.avif"><source media="(prefers-color-scheme: dark)" srcset="media/mapa-dark.webp"><source type="image/avif" srcset="media/mapa-light.avif"><img src="media/mapa-light.webp" width="100%" alt="Todo el cambio, de un vistazo. Cada punto es un trozo de tu código; lo que borraste cae."></picture>
</p>

<p align="center">
  <picture><source media="(prefers-color-scheme: dark)" type="image/avif" srcset="media/palabra-dark.avif"><source media="(prefers-color-scheme: dark)" srcset="media/palabra-dark.webp"><source type="image/avif" srcset="media/palabra-light.avif"><img src="media/palabra-light.webp" width="100%" alt="Palabra por palabra. Solo brilla lo que de verdad cambió."></picture>
</p>

<br>

<details>
<summary><sub>Teclas</sub></summary>
<br>

| | |
|---|---|
| `b` | del antes al después |
| `n` `p` | cambio siguiente, anterior |
| `j` `k` | archivo siguiente, anterior |
| `v` | visto, y al siguiente |
| `s` `f` | lado a lado, archivo completo |
| `a` `d` | solo agregado, solo eliminado |
| `c` `o` | solo código, solo comentarios |
| `/` `t` `?` | buscar, tema, ver todas |

</details>

<details>
<summary><sub>Más formas de usarlo</sub></summary>
<br>

Sin instalar: `npx github:drayzu/gdiff`. Necesita Node.js 18 o más nuevo y git.

`gdiff` acepta lo mismo que `git diff`: `gdiff main`, `gdiff --staged`, `gdiff HEAD~5 HEAD~2`, `gdiff -- src/`. Si no hay cambios pendientes, muestra el último commit.

| | |
|---|---|
| `-o archivo.html` | dónde guardar la página |
| `--no-open` | no abrir el navegador |
| `--no-untracked` | sin los archivos nuevos |
| `--no-full` | página más liviana, sin los archivos completos |

Para quitarlo: `npm uninstall -g gdiff`. Si clonaste el repo, `install.ps1` e `install.sh` siguen funcionando.

</details>

<details>
<summary><sub>Cómo está hecho</sub></summary>
<br>

- Un solo HTML que se abre sin servidor ni conexión. Sin dependencias: Node.js lee `git diff` y la página es CSS, JavaScript y WebGL escritos a mano.
- El mapa pone un punto por carácter, hasta unos 150 000. Lo eliminado se desprende como brasas y el puntero agita la luz. Sin WebGL, se dibuja con trazos.
- En «Antes y después», cada carácter que se va suelta tres puntos, que cambian de color en el aire y arman el código nuevo.
- Las líneas se emparejan por parecido y se comparan palabra por palabra. Verde y rojo son código; azul y ámbar, comentarios, que se detectan por el tipo de archivo.
- Tema claro y oscuro. Respeta la opción de reducir movimiento.
- `src/git-diff-html.mjs` lee el diff y genera la página; `src/git-diff-html.template.html` es la página.

</details>
