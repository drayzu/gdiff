#!/usr/bin/env node
// gdiff: mira tus cambios de git hechos de luz.
//
//   gdiff            lo que cambiaste desde el último commit (si no hay nada, ese commit)
//   gdiff 3          los últimos 3 commits
//   gdiff rama       lo que agrega tu rama
//
// También acepta lo mismo que git diff:
//   gdiff main       comparado con main
//   gdiff --staged   lo que está en staging
//   gdiff -- src/    solo una carpeta
//
// Opciones:
//   -o archivo.html  dónde guardar la página
//   --no-open        no abrir el navegador
//   --no-untracked   sin los archivos nuevos
//   --no-full        página más liviana, sin los archivos completos

import { execFileSync, spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const EMPTY_TREE = "4b825dc642cb6eb9a060e54bf8d69288fbee4904";
const MAX_UNTRACKED_BYTES = 2 * 1024 * 1024;

// ---------- argumentos ----------
const argv = process.argv.slice(2);
let includeUntracked = true;
let outFile = null;
let openBrowser = true;
let includeFull = true;
let gitArgs = [];
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a === "-h" || a === "--help") {
    const src = fs.readFileSync(new URL(import.meta.url), "utf8").split("\n");
    const end = src.findIndex((l, i) => i > 0 && !l.startsWith("//"));
    console.log(src.slice(1, end).map((l) => l.replace(/^\/\/ ?/, "")).join("\n"));
    process.exit(0);
  } else if (a === "--no-untracked") includeUntracked = false;
  else if (a === "--no-open") openBrowser = false;
  else if (a === "--no-full") includeFull = false;
  else if (a === "-o" || a === "--out") outFile = argv[++i];
  else gitArgs.push(a);
}

function git(args, opts = {}) {
  return execFileSync("git", ["-c", "core.quotepath=false", ...args], {
    encoding: "utf8",
    maxBuffer: 1024 * 1024 * 512,
    stdio: ["ignore", "pipe", opts.quiet ? "ignore" : "pipe"],
  });
}

let root;
try {
  root = git(["rev-parse", "--show-toplevel"], { quiet: true }).trim();
} catch {
  console.error("gdiff: no estás dentro de un repositorio git.");
  process.exit(1);
}

let hasHead = true;
try {
  git(["rev-parse", "--verify", "HEAD"], { quiet: true });
} catch {
  hasHead = false;
}

const resolves = (ref) => { try { git(["rev-parse", "--verify", "--quiet", ref + "^{commit}"], { quiet: true }); return true; } catch { return false; } };
const plural = (n, a, b) => (n === 1 ? a : b);
const subject = (ref) => git(["log", "-1", "--format=%s", ref], { quiet: true }).trim();
// los últimos n commits, o todos si la historia es más corta
const lastCommits = (n) => {
  const total = +git(["rev-list", "--count", "--first-parent", "HEAD"], { quiet: true });
  return { args: [n >= total ? EMPTY_TREE : "HEAD~" + n, "HEAD"], n: Math.min(n, total) };
};
let label = null;

// ---------- atajos ----------
// si existe una rama o tag con ese nombre, gana la rama
const first = gitArgs[0];
if (hasHead && /^[1-9]\d{0,3}$/.test(first || "") && !resolves(first)) {
  const c = lastCommits(+first);
  gitArgs = [...c.args, ...gitArgs.slice(1)];
  label = c.n === 1 ? "Último commit: " + subject("HEAD") : `Últimos ${c.n} commits`;
} else if (hasHead && first === "rama" && !resolves("rama")) {
  let head = "";
  try { head = git(["symbolic-ref", "--short", "refs/remotes/origin/HEAD"], { quiet: true }).trim(); } catch {}
  const base = [head.replace(/^origin\//, ""), head, "main", "master", "develop"].find((b) => b && resolves(b));
  if (!base) { console.error("gdiff: no encontré la rama principal. Prueba con: gdiff <rama>...HEAD"); process.exit(1); }
  gitArgs = [base + "...HEAD", ...gitArgs.slice(1)];
  label = "Lo que agrega tu rama respecto de " + base;
}

let dashdash = gitArgs.indexOf("--");
let optsPart = dashdash >= 0 ? gitArgs.slice(0, dashdash) : gitArgs;
let positional = optsPart.filter((a) => !a.startsWith("-"));
const isStaged = optsPart.includes("--staged") || optsPart.includes("--cached");
let defaultMode = positional.length === 0 && !isStaged;

// sin nada pendiente, una página vacía no sirve: se muestra el último commit
if (defaultMode && hasHead && gitArgs.length === 0) {
  let pending = true;
  try { pending = git(["status", "--porcelain", includeUntracked ? "--untracked-files=normal" : "--untracked-files=no"], { quiet: true }).trim() !== ""; } catch {}
  if (!pending) {
    gitArgs = lastCommits(1).args; label = "No hay cambios pendientes. Último commit: " + subject("HEAD");
    dashdash = -1; optsPart = gitArgs; positional = gitArgs; defaultMode = false;
    console.log("gdiff: no hay cambios pendientes, muestro el último commit");
  }
}

let diffArgs = [...gitArgs];
if (defaultMode) {
  const base = hasHead ? "HEAD" : EMPTY_TREE;
  diffArgs = dashdash >= 0 ? [...optsPart, base, ...gitArgs.slice(dashdash)] : [...gitArgs, base];
}

let description;
if (label) description = label;
else if (defaultMode) description = "Cambios desde el último commit";
else if (isStaged && positional.length === 0) description = "Cambios en staging";
else description = "git diff " + gitArgs.join(" ");

let raw;
try {
  raw = git([
    "diff",
    "--no-color",
    "--no-ext-diff",
    "-M",
    "--src-prefix=a/",
    "--dst-prefix=b/",
    ...diffArgs,
  ]);
} catch (e) {
  console.error("gdiff: git no entendió «" + gitArgs.join(" ") + "».\n" + String(e.stderr || e.message).trim() + "\n\nVer ejemplos: gdiff -h");
  process.exit(1);
}

// ---------- detección de comentarios ----------
const C_LIKE = { line: ["//"], block: [["/*", "*/"]], star: true };
const HASH = { line: ["#"], block: [] };
const LANGS = {
  js: C_LIKE, mjs: C_LIKE, cjs: C_LIKE, jsx: C_LIKE, ts: C_LIKE, tsx: C_LIKE, mts: C_LIKE, cts: C_LIKE,
  java: C_LIKE, c: C_LIKE, h: C_LIKE, cpp: C_LIKE, cc: C_LIKE, hpp: C_LIKE, cs: C_LIKE, go: C_LIKE,
  rs: C_LIKE, swift: C_LIKE, kt: C_LIKE, kts: C_LIKE, scala: C_LIKE, dart: C_LIKE, groovy: C_LIKE,
  gradle: C_LIKE, proto: C_LIKE, scss: C_LIKE, less: C_LIKE, jsonc: C_LIKE, json5: C_LIKE,
  css: { line: [], block: [["/*", "*/"]], star: true },
  php: { line: ["//", "#"], block: [["/*", "*/"]], star: true },
  py: { line: ["#"], block: [['"""', '"""'], ["'''", "'''"]] },
  pyi: { line: ["#"], block: [['"""', '"""'], ["'''", "'''"]] },
  rb: { line: ["#"], block: [["=begin", "=end"]] },
  sh: HASH, bash: HASH, zsh: HASH, fish: HASH, yaml: HASH, yml: HASH, toml: HASH, r: HASH, pl: HASH,
  mk: HASH, conf: HASH, cfg: HASH, env: HASH, properties: HASH, tf: { line: ["#", "//"], block: [["/*", "*/"]], star: true },
  ps1: { line: ["#"], block: [["<#", "#>"]] }, psm1: { line: ["#"], block: [["<#", "#>"]] },
  ini: { line: [";", "#"], block: [] },
  sql: { line: ["--"], block: [["/*", "*/"]], star: true },
  lua: { line: ["--"], block: [["--[[", "]]"]] },
  hs: { line: ["--"], block: [["{-", "-}"]] },
  html: { line: [], block: [["<!--", "-->"]] }, htm: { line: [], block: [["<!--", "-->"]] },
  xml: { line: [], block: [["<!--", "-->"]] }, svg: { line: [], block: [["<!--", "-->"]] },
  md: { line: [], block: [["<!--", "-->"]] }, mdx: { line: [], block: [["<!--", "-->"], ["{/*", "*/}"]] },
  vue: { line: ["//"], block: [["<!--", "-->"], ["/*", "*/"]], star: true },
  svelte: { line: ["//"], block: [["<!--", "-->"], ["/*", "*/"]], star: true },
  astro: { line: ["//"], block: [["<!--", "-->"], ["/*", "*/"]], star: true },
  bat: { line: ["rem ", "::", "@rem "], block: [], ci: true }, cmd: { line: ["rem ", "::", "@rem "], block: [], ci: true },
  vim: { line: ['"'], block: [] },
  tex: { line: ["%"], block: [] },
  erl: { line: ["%"], block: [] },
  clj: { line: [";"], block: [] }, lisp: { line: [";"], block: [] }, el: { line: [";"], block: [] },
};
const BY_NAME = {
  dockerfile: HASH, makefile: HASH, gnumakefile: HASH, ".gitignore": HASH, ".dockerignore": HASH,
  ".gitattributes": HASH, ".editorconfig": { line: ["#", ";"], block: [] }, ".npmrc": { line: ["#", ";"], block: [] },
  "requirements.txt": HASH, procfile: HASH, gemfile: HASH, rakefile: HASH, caddyfile: HASH,
};

function langOf(p) {
  const base = path.posix.basename(p).toLowerCase();
  if (BY_NAME[base]) return { name: base, rules: BY_NAME[base] };
  if (base.startsWith(".env")) return { name: "env", rules: HASH };
  if (base.startsWith("dockerfile")) return { name: "dockerfile", rules: HASH };
  const ext = base.includes(".") ? base.split(".").pop() : "";
  return { name: ext || "texto", rules: LANGS[ext] || null };
}

function makeClassifier(rules) {
  let inBlock = null;
  return {
    reset() { inBlock = null; },
    classify(text) {
      const t0 = text.trim();
      const t = rules && rules.ci ? t0.toLowerCase() : t0;
      if (inBlock) {
        const idx = t.indexOf(inBlock);
        if (idx >= 0) inBlock = null;
        return t === "" ? "blank" : "comment";
      }
      if (t === "") return "blank";
      if (!rules) return "code";
      for (const p of rules.line) if (t.startsWith(p) || (rules.ci && t === p.trim())) return "comment";
      for (const [s, e] of rules.block) {
        if (t.startsWith(s)) {
          if (t.indexOf(e, s.length) < 0) inBlock = e;
          return "comment";
        }
      }
      if (rules.star && /^\*(\s|\/|$)/.test(t)) {
        if (t.endsWith("*/")) inBlock = null;
        return "comment";
      }
      return "code";
    },
  };
}

// ---------- parser del diff unificado ----------
function unquote(p) {
  p = p.trim();
  if (p.startsWith('"') && p.endsWith('"')) p = p.slice(1, -1).replace(/\\(.)/g, "$1");
  return p;
}
function stripPrefix(p) {
  p = unquote(p);
  if (p === "/dev/null") return null;
  return p.replace(/^[ab]\//, "");
}
const newStats = () => ({ add: { code: 0, comment: 0, blank: 0 }, del: { code: 0, comment: 0, blank: 0 } });

function parseDiff(text) {
  const files = [];
  const lines = text.split("\n");
  let f = null, hunk = null, oldC = null, newC = null, oNo = 0, nNo = 0;
  const finish = () => { if (f) files.push(f); };
  for (let raw of lines) {
    const line = raw.endsWith("\r") ? raw.slice(0, -1) : raw;
    if (line.startsWith("diff --git ")) {
      finish();
      const m = line.slice(11).match(/^(?:"?a\/)(.*?)"? "?b\/(.*?)"?$/);
      f = {
        oldPath: m ? m[1] : null, newPath: m ? m[2] : null, status: "M", binary: false,
        hunks: [], stats: newStats(), notes: [],
      };
      hunk = null;
      continue;
    }
    if (!f) continue;
    if (!hunk) {
      if (line.startsWith("new file mode")) f.status = "A";
      else if (line.startsWith("deleted file mode")) f.status = "D";
      else if (line.startsWith("rename from ")) { f.status = "R"; f.oldPath = unquote(line.slice(12)); }
      else if (line.startsWith("rename to ")) f.newPath = unquote(line.slice(10));
      else if (line.startsWith("copy from ")) { f.status = "C"; f.oldPath = unquote(line.slice(10)); }
      else if (line.startsWith("copy to ")) f.newPath = unquote(line.slice(8));
      else if (line.startsWith("similarity index ")) f.notes.push("similitud " + line.slice(17));
      else if (line.startsWith("old mode ")) f.notes.push("modo " + line.slice(9));
      else if (line.startsWith("new mode ")) f.notes.push("→ " + line.slice(9));
      else if (line.startsWith("Binary files ") || line.startsWith("GIT binary patch")) f.binary = true;
      else if (line.startsWith("--- ")) { const p = stripPrefix(line.slice(4)); if (p) f.oldPath = p; else f.status = "A"; }
      else if (line.startsWith("+++ ")) { const p = stripPrefix(line.slice(4)); if (p) f.newPath = p; else f.status = "D"; }
    }
    const hm = line.match(/^@@ -(\d+)(?:,\d+)? \+(\d+)(?:,\d+)? @@ ?(.*)$/);
    if (hm) {
      if (!oldC) {
        const lang = langOf(f.newPath || f.oldPath || "");
        f.lang = lang.name;
        oldC = makeClassifier(lang.rules);
        newC = makeClassifier(lang.rules);
      }
      oldC.reset(); newC.reset();
      oNo = +hm[1]; nNo = +hm[2];
      hunk = { header: line.replace(/^(@@[^@]*@@).*$/, "$1"), ctx: hm[3] || "", lines: [] };
      f.hunks.push(hunk);
      continue;
    }
    if (!hunk) continue;
    const sign = line[0];
    const body = line.slice(1);
    if (sign === "+") {
      const k = newC.classify(body);
      f.stats.add[k]++;
      hunk.lines.push({ t: "+", k, n: nNo++, s: body });
    } else if (sign === "-") {
      const k = oldC.classify(body);
      f.stats.del[k]++;
      hunk.lines.push({ t: "-", k, o: oNo++, s: body });
    } else if (sign === " ") {
      oldC.classify(body);
      const k = newC.classify(body);
      hunk.lines.push({ t: " ", k, o: oNo++, n: nNo++, s: body });
    } else if (sign === "\\") {
      const last = hunk.lines[hunk.lines.length - 1];
      if (last) last.noeol = true;
    }
  }
  finish();
  for (const file of files) {
    if (!file.oldPath) file.oldPath = file.newPath;
    if (!file.newPath) file.newPath = file.oldPath;
    if (!file.lang) file.lang = langOf(file.newPath || "").name;
    oldC = newC = null;
  }
  return files;
}

// el clasificador se crea por archivo: resetear entre archivos
function parseAll(text) {
  const chunks = text.split(/\n(?=diff --git )/);
  return chunks.flatMap((c) => parseDiff(c));
}

const files = raw.trim() ? parseAll(raw) : [];

// ---------- archivos sin seguimiento ----------
if (defaultMode && includeUntracked) {
  // ":/" y --full-name: todo el repo y rutas desde la raíz, aunque se ejecute en una subcarpeta
  const pathspec = dashdash >= 0 ? gitArgs.slice(dashdash + 1) : [":/"];
  let list = [];
  try {
    list = git(["ls-files", "--others", "--exclude-standard", "--full-name", "-z", "--", ...pathspec], { quiet: true })
      .split("\0").filter(Boolean);
  } catch {}
  for (const rel of list) {
    const abs = path.join(root, rel);
    let st;
    try { st = fs.statSync(abs); } catch { continue; }
    if (!st.isFile()) continue;
    const f = { oldPath: rel, newPath: rel, status: "U", binary: false, hunks: [], stats: newStats(), notes: [] };
    const lang = langOf(rel);
    f.lang = lang.name;
    if (st.size > MAX_UNTRACKED_BYTES) { f.notes.push(`archivo grande (${(st.size / 1048576).toFixed(1)} MB), contenido omitido`); files.push(f); continue; }
    const buf = fs.readFileSync(abs);
    if (buf.subarray(0, 8000).includes(0)) { f.binary = true; files.push(f); continue; }
    let content = buf.toString("utf8");
    if (content === "") { f.notes.push("archivo vacío"); files.push(f); continue; }
    const noeol = !content.endsWith("\n");
    const ls = content.replace(/\n$/, "").split("\n").map((l) => (l.endsWith("\r") ? l.slice(0, -1) : l));
    const c = makeClassifier(lang.rules);
    const hunk = { header: `@@ -0,0 +1,${ls.length} @@`, ctx: "", lines: [] };
    ls.forEach((s, i) => {
      const k = c.classify(s);
      f.stats.add[k]++;
      hunk.lines.push({ t: "+", k, n: i + 1, s });
    });
    if (noeol) hunk.lines[hunk.lines.length - 1].noeol = true;
    f.hunks.push(hunk);
    files.push(f);
  }
}

// ---------- contenido final de cada archivo ----------
// qué lado del diff es "como queda": working tree, index o un commit
function newSideOf() {
  const revs = positional;
  if (revs.length >= 2) return { kind: "rev", ref: revs[revs.length - 1] };
  if (revs.length === 1 && revs[0].includes("..")) {
    const ref = revs[0].split(/\.\.\.?/)[1];
    return { kind: "rev", ref: ref || "HEAD" };
  }
  return isStaged ? { kind: "index" } : { kind: "worktree" };
}
const MAX_FULL_BYTES = 1.5 * 1024 * 1024;
const MAX_FULL_TOTAL = 60 * 1024 * 1024;
if (includeFull) {
  const side = newSideOf();
  let total = 0;
  for (const f of files) {
    if (f.binary || f.status === "D") continue;
    let buf = null;
    try {
      if (side.kind === "worktree") {
        const abs = path.join(root, f.newPath);
        if (fs.statSync(abs).size > MAX_FULL_BYTES) { f.fullNote = "archivo demasiado grande"; continue; }
        buf = fs.readFileSync(abs);
      } else {
        const spec = side.kind === "index" ? ":" + f.newPath : side.ref + ":" + f.newPath;
        buf = execFileSync("git", ["show", spec], { cwd: root, maxBuffer: 1024 * 1024 * 64, stdio: ["ignore", "pipe", "ignore"] });
        if (buf.length > MAX_FULL_BYTES) { f.fullNote = "archivo demasiado grande"; continue; }
      }
    } catch { continue; }
    if (buf.subarray(0, 8000).includes(0)) continue;
    if (total + buf.length > MAX_FULL_TOTAL) { f.fullNote = "límite total de contenido alcanzado"; continue; }
    total += buf.length;
    f.full = buf.toString("utf8");
  }
}

// ---------- metadatos ----------
const safe = (fn, d = "") => { try { return fn(); } catch { return d; } };
const meta = {
  repo: path.basename(root),
  root,
  branch: safe(() => git(["rev-parse", "--abbrev-ref", "HEAD"], { quiet: true }).trim(), "(sin commits)"),
  head: safe(() => git(["log", "-1", "--format=%h · %s", "HEAD"], { quiet: true }).trim()),
  description,
  untracked: defaultMode && includeUntracked,
  generatedAt: new Date().toLocaleString("es-CL"),
};

// ---------- HTML ----------
const tplPath = new URL("./git-diff-html.template.html", import.meta.url);
const tpl = fs.readFileSync(tplPath, "utf8");
const payload = JSON.stringify({ meta, files }).replace(new RegExp("[<" + String.fromCharCode(0x2028, 0x2029) + "]", "g"), (c) => String.fromCharCode(92) + "u" + c.charCodeAt(0).toString(16).padStart(4, "0"));
const html = tpl
  .replace("__TITLE__", () => `diff · ${meta.repo} · ${meta.branch}`.replace(/[<&]/g, ""))
  .replace("__DATA__", () => payload);

if (!outFile) {
  const dir = path.join(os.tmpdir(), "gdiff");
  fs.mkdirSync(dir, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:T]/g, "-").slice(0, 19);
  outFile = path.join(dir, `${meta.repo}-${stamp}.html`);
}
fs.writeFileSync(outFile, html);

const tot = files.reduce((a, f) => {
  for (const s of ["add", "del"]) for (const k of ["code", "comment", "blank"]) a[s] += f.stats[s][k];
  return a;
}, { add: 0, del: 0 });
console.log(`gdiff: ${files.length} ${plural(files.length, "archivo", "archivos")}, +${tot.add} −${tot.del}\n${outFile}`);

if (openBrowser) {
  const p = process.platform;
  const child =
    p === "win32" ? spawn("cmd", ["/c", "start", "", outFile], { detached: true, stdio: "ignore", windowsHide: true })
    : p === "darwin" ? spawn("open", [outFile], { detached: true, stdio: "ignore" })
    : spawn("xdg-open", [outFile], { detached: true, stdio: "ignore" });
  child.on("error", () => {});
  child.unref();
}
