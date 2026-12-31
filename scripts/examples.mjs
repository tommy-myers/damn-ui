import fs from "node:fs";
import path from "node:path";
const root = process.cwd();
const examples = JSON.parse(fs.readFileSync(path.join(root, "examples/snippets.json"), "utf8"));
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function highlightHtml(src) {
  let out = "";
  let i = 0;
  while (i < src.length) {
    if (src.startsWith("<!--", i)) {
      const end = src.indexOf("-->", i + 4);
      const j = end === -1 ? src.length : end + 3;
      out += '<span class="dui-tok-comment">' + esc(src.slice(i, j)) + "</span>";
      i = j;
      continue;
    }
    if (src[i] === "<") {
      const end = src.indexOf(">", i);
      const j = end === -1 ? src.length : end + 1;
      out += highlightTag(src.slice(i, j));
      i = j;
      continue;
    }
    const next = src.indexOf("<", i);
    const j = next === -1 ? src.length : next;
    out += esc(src.slice(i, j));
    i = j;
  }
  return out;
}
function highlightTag(tag) {
  const m = tag.match(/^(<\/?)(!?[a-zA-Z0-9-]+)([\s\S]*?)(\/?>)$/);
  if (!m) return esc(tag);
  let rest = m[3];
  let attrs = "";
  const re = /([^\s=/>]+)(\s*=\s*)("[^"]*"|'[^']*'|[^\s>]+)?/g;
  let last = 0;
  let mm;
  while ((mm = re.exec(rest))) {
    attrs += esc(rest.slice(last, mm.index));
    attrs += '<span class="dui-tok-attr">' + esc(mm[1]) + "</span>";
    if (mm[2]) attrs += esc(mm[2]);
    if (mm[3]) attrs += '<span class="dui-tok-string">' + esc(mm[3]) + "</span>";
    last = mm.index + mm[0].length;
  }
  attrs += esc(rest.slice(last));
  return esc(m[1]) + '<span class="dui-tok-tag">' + esc(m[2]) + "</span>" + attrs + esc(m[4]);
}
const JS_KEYWORDS = new Set(["import","from","const","let","var","function","return","if","else","for","of","in","new","typeof","await","async","export","true","false","null","undefined"]);
function highlightJs(src) {
  let out = "";
  let i = 0;
  while (i < src.length) {
    if (src.startsWith("//", i)) {
      const end = src.indexOf("\n", i);
      const j = end === -1 ? src.length : end;
      out += '<span class="dui-tok-comment">' + esc(src.slice(i, j)) + "</span>";
      i = j;
      continue;
    }
    const ch = src[i];
    if (ch === '"' || ch === "'" || ch === String.fromCharCode(96)) {
      let j = i + 1;
      while (j < src.length && src[j] !== ch) {
        if (src[j] === "\\") j++;
        j++;
      }
      j = Math.min(src.length, j + 1);
      out += '<span class="dui-tok-string">' + esc(src.slice(i, j)) + "</span>";
      i = j;
      continue;
    }
    if (/[A-Za-z_$]/.test(ch)) {
      let j = i + 1;
      while (j < src.length && /[A-Za-z0-9_$]/.test(src[j])) j++;
      const word = src.slice(i, j);
      out += JS_KEYWORDS.has(word) ? '<span class="dui-tok-keyword">' + esc(word) + "</span>" : esc(word);
      i = j;
      continue;
    }
    out += esc(ch);
    i++;
  }
  return out;
}

function seg(label, attr, value, pressed) {
  return '<button type="button" class="dui-segmented-btn" ' + attr + '="' + value + '" aria-pressed="' + (pressed ? "true" : "false") + '">' + label + "</button>";
}

function viewer(ex) {
  const hasJs = Boolean(ex.js);
  const langs = hasJs
    ? '<div class="dui-segmented dui-code-langs" role="group" aria-label="Example language" data-dui-segmented><span class="dui-segmented-indicator" aria-hidden="true"></span>' + seg("HTML", "data-dui-code-lang", "html", true) + seg("JS", "data-dui-code-lang", "js", false) + "</div>"
    : "";
  const jsBlock = hasJs
    ? '\n            <pre class="dui-code-block" data-lang="js" tabindex="0"><code>' + highlightJs(ex.js) + "</code></pre>"
    : "";
  return [
    '        <!-- dui-code:' + ex.id + ' -->',
    '        <figure class="dui-code" data-dui-code id="code-' + ex.id + '">',
    '          <figcaption class="dui-code-bar">',
    '            <span class="dui-code-title">' + esc(ex.title) + "</span>",
    '            <div class="dui-segmented dui-code-views" role="group" aria-label="Preview or code" data-dui-segmented>',
    '              <span class="dui-segmented-indicator" aria-hidden="true"></span>',
    "              " + seg("Preview", "data-dui-code-view", "preview", true),
    "              " + seg("Code", "data-dui-code-view", "code", false),
    "            </div>",
    "            " + langs,
    '            <button type="button" class="dui-btn dui-btn-sm dui-btn-ghost dui-code-copy" data-dui-copy="' + esc(ex.html) + '" data-dui-spring-press>Copy</button>',
    "          </figcaption>",
    '          <div class="dui-code-sources">',
    '            <pre class="dui-code-block" data-lang="html" tabindex="0"><code>' + highlightHtml(ex.html) + "</code></pre>" + jsBlock,
    "          </div>",
    "        </figure>",
    '        <!-- /dui-code:' + ex.id + ' -->',
  ].join("\n");
}

function replaceSlot(html, slot, block) {
  const start = "<!-- dui-slot:" + slot + " -->";
  const end = "<!-- /dui-slot:" + slot + " -->";
  const a = html.indexOf(start);
  const b = html.indexOf(end);
  if (a === -1 || b === -1) throw new Error("missing slot " + slot);
  return html.slice(0, a + start.length) + "\n" + block + "\n        " + html.slice(b);
}

const slots = {};
for (const ex of examples) {
  if (ex.slot === "readme") continue;
  (slots[ex.slot] ||= []).push(viewer(ex));
}

let index = fs.readFileSync(path.join(root, "index.html"), "utf8");
for (const [slot, blocks] of Object.entries(slots)) {
  index = replaceSlot(index, slot, blocks.join("\n"));
}
fs.writeFileSync(path.join(root, "index.html"), index);

function fence(lang, code) {
  return "```" + lang + "\n" + code + "\n```";
}

let readme = fs.readFileSync(path.join(root, "README.md"), "utf8");
const rStart = "<!-- dui-examples:start -->";
const rEnd = "<!-- dui-examples:end -->";
const parts = [
  rStart,
  "",
  "## Usage & Examples",
  "",
  "Every example below is generated from [`examples/snippets.json`](examples/snippets.json), the same source as the code viewers on the [demo](https://ui.damnisitdown.com/). A standalone page that loads the built `dist/` files is in [`examples/index.html`](examples/index.html).",
  "",
];
for (const ex of examples) {
  parts.push("### " + ex.title, "", fence("html", ex.html), "");
  if (ex.js) parts.push(fence("js", ex.js), "");
}
parts.push(rEnd);
const ra = readme.indexOf(rStart);
const rb = readme.indexOf(rEnd);
if (ra === -1 || rb === -1) throw new Error("missing README markers");
readme = readme.slice(0, ra) + parts.join("\n") + readme.slice(rb + rEnd.length);
fs.writeFileSync(path.join(root, "README.md"), readme);

const cards = examples.map((ex) => {
  const js = ex.js ? '\n  <pre class="dui-code-block" data-lang="js" tabindex="0"><code>' + highlightJs(ex.js) + "</code></pre>" : "";
  return '<section class="example">\n  <h2>' + esc(ex.title) + '</h2>\n  <pre class="dui-code-block" data-lang="html" tabindex="0"><code>' + highlightHtml(ex.html) + "</code></pre>" + js + "\n</section>";
}).join("\n");

const standalone = `<!doctype html>
<html lang="en" data-theme="outage">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Damn UI examples</title>
  <link rel="stylesheet" href="../dist/damn-ui.min.css" />
  <style>
    body { margin: 0; }
    main { width: min(960px, calc(100% - 32px)); margin: 32px auto 64px; }
    h1, h2 { font-family: var(--dui-display); text-transform: uppercase; letter-spacing: 0.06em; }
    .example { margin: 28px 0; }
    .dui-code-block { margin: 10px 0 0; }
  </style>
</head>
<body class="dui-bg-grain">
  <main>
    <h1>Damn UI examples</h1>
    <p>Standalone copy of the examples generated from <code>examples/snippets.json</code>. Open this file from a checkout after <code>npm run build</code>.</p>
${cards}
  </main>
  <script src="../dist/damn-ui.iife.min.js" defer></script>
  <script>document.addEventListener("DOMContentLoaded", () => DamnUI.init());</script>
</body>
</html>
`;
fs.writeFileSync(path.join(root, "examples/index.html"), standalone);
console.log("Generated demo, README, and examples/index.html from examples/snippets.json");
