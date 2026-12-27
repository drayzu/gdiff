<p align="center">
  <picture><source media="(prefers-color-scheme: dark)" type="image/avif" srcset="media/cover-dark.avif"><source media="(prefers-color-scheme: dark)" srcset="media/cover-dark.webp"><source type="image/avif" srcset="media/cover-light.avif"><img src="media/cover-light.webp" width="100%" alt="gdiff. See how your code changed. Five red lines dissolve into points of light and come back together as a single green line."></picture>
</p>

```
npm install -g github:drayzu/gdiff
```

<p align="center">
  <picture><source media="(prefers-color-scheme: dark)" type="image/avif" srcset="media/usage-dark.avif"><source media="(prefers-color-scheme: dark)" srcset="media/usage-dark.webp"><source type="image/avif" srcset="media/usage-light.avif"><img src="media/usage-light.webp" width="100%" alt="Three commands. gdiff: what you just changed. gdiff 3: the last 3 commits. gdiff branch: what your branch adds."></picture>
</p>

<p align="center">
  <picture><source media="(prefers-color-scheme: dark)" type="image/avif" srcset="media/map-dark.avif"><source media="(prefers-color-scheme: dark)" srcset="media/map-dark.webp"><source type="image/avif" srcset="media/map-light.avif"><img src="media/map-light.webp" width="100%" alt="Every change, at a glance. Each dot is a piece of your code; what you deleted falls away."></picture>
</p>

<p align="center">
  <picture><source media="(prefers-color-scheme: dark)" type="image/avif" srcset="media/words-dark.avif"><source media="(prefers-color-scheme: dark)" srcset="media/words-dark.webp"><source type="image/avif" srcset="media/words-light.avif"><img src="media/words-light.webp" width="100%" alt="Word by word. Only what really changed lights up."></picture>
</p>

<br>

<details>
<summary><sub>Keys</sub></summary>
<br>

| | |
|---|---|
| `b` | from before to after |
| `n` `p` | next, previous change |
| `j` `k` | next, previous file |
| `v` | viewed, and on to the next |
| `s` `f` | side by side, full file |
| `a` `d` | added only, deleted only |
| `c` `o` | code only, comments only |
| `/` `t` `?` | find, theme, see them all |

</details>

<details>
<summary><sub>More ways to use it</sub></summary>
<br>

Without installing: `npx github:drayzu/gdiff`. It needs git and Node.js 18 or newer.

`gdiff` takes anything `git diff` takes: `gdiff main`, `gdiff --staged`, `gdiff HEAD~5 HEAD~2`, `gdiff -- src/`. With nothing pending, it shows the last commit.

| | |
|---|---|
| `-o file.html` | where to save the page |
| `--no-open` | do not open the browser |
| `--no-untracked` | leave out new files |
| `--no-full` | lighter page, without the full files |

To remove it: `npm uninstall -g gdiff`. If you cloned the repo, `install.ps1` and `install.sh` work too.

</details>

<details>
<summary><sub>How it's made</sub></summary>
<br>

- A single HTML file that opens with no server and no connection. No dependencies: Node.js reads `git diff`, and the page is handwritten CSS, JavaScript and WebGL.
- The map draws one point per character, up to about 150,000. Deleted code drifts off like embers, and the pointer stirs the light. Without WebGL it is drawn with strokes.
- In "Before and after", each outgoing character releases three points, which change color in the air and build the new code.
- Lines are paired by similarity and compared word by word. Green and red are code; blue and amber are comments, detected by file type.
- Light and dark themes. It respects the reduced motion setting.
- `src/git-diff-html.mjs` reads the diff and writes the page; `src/git-diff-html.template.html` is the page.

</details>
