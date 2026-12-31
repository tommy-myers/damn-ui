import * as esbuild from "esbuild";
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { execSync } from "node:child_process";

const root = process.cwd();
const distDir = path.join(root, "dist");
fs.mkdirSync(distDir, { recursive: true });

// 1. Build JS bundles (ESM, CJS, and browser global IIFE)
await Promise.all([
  esbuild.build({
    entryPoints: [path.join(root, "src/index.ts")],
    bundle: true,
    format: "esm",
    target: ["es2022"],
    outfile: path.join(distDir, "damn-ui.js"),
    sourcemap: true
  }),
  esbuild.build({
    entryPoints: [path.join(root, "src/index.ts")],
    bundle: true,
    format: "esm",
    minify: true,
    target: ["es2022"],
    outfile: path.join(distDir, "damn-ui.min.js"),
    sourcemap: true
  }),
  esbuild.build({
    entryPoints: [path.join(root, "src/index.ts")],
    bundle: true,
    format: "cjs",
    target: ["es2022"],
    outfile: path.join(distDir, "damn-ui.cjs")
  }),
  esbuild.build({
    entryPoints: [path.join(root, "src/index.ts")],
    bundle: true,
    format: "iife",
    globalName: "DamnUI",
    minify: true,
    target: ["es2022"],
    outfile: path.join(distDir, "damn-ui.iife.min.js")
  })
]);

// 2. Build CSS bundles (full, minified, and tokens-only)
await Promise.all([
  esbuild.build({
    entryPoints: [path.join(root, "src/css/index.css")],
    bundle: true,
    outfile: path.join(distDir, "damn-ui.css")
  }),
  esbuild.build({
    entryPoints: [path.join(root, "src/css/index.css")],
    bundle: true,
    minify: true,
    outfile: path.join(distDir, "damn-ui.min.css")
  }),
  esbuild.build({
    entryPoints: [path.join(root, "src/css/tokens.css")],
    bundle: true,
    minify: true,
    outfile: path.join(distDir, "tokens.css")
  })
]);

// 3. Emit TypeScript declarations
execSync("npx tsc", { stdio: "inherit" });

// 4. Report raw & gzip sizes
const artifacts = [
  "damn-ui.css",
  "damn-ui.min.css",
  "tokens.css",
  "damn-ui.js",
  "damn-ui.min.js",
  "damn-ui.iife.min.js"
];

console.log("\nBuild artifacts:");
for (const file of artifacts) {
  const buf = fs.readFileSync(path.join(distDir, file));
  const gz = zlib.gzipSync(buf, { level: 9 });
  const kb = (n) => (n / 1024).toFixed(2) + " KB";
  console.log(`  ${file.padEnd(24)} raw: ${kb(buf.length).padStart(9)}   gzip: ${kb(gz.length).padStart(8)}`);
}

// 5. Stamp content hashes onto every demo page asset link so a cached pre-release CSS/JS
//    (Pages serves dist with max-age=14400) can never pair with newer demo HTML.
//    Only real <link>/<script> tags are stamped, never escaped example markup.
{
  const { createHash } = await import("node:crypto");
  const hashFile = (file) => createHash("sha256").update(fs.readFileSync(file)).digest("hex").slice(0, 8);
  const css = hashFile(path.join(distDir, "damn-ui.min.css"));
  const js = hashFile(path.join(distDir, "damn-ui.iife.min.js"));
  const demoCss = hashFile(path.join(root, "demo/demo.css"));
  const demoJs = hashFile(path.join(root, "demo/demo.js"));
  const pages = [];
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        if (entry.name === "node_modules" || entry.name === "dist" || entry.name === ".git") continue;
        walk(full);
      } else if (entry.name.endsWith(".html") && !full.endsWith(path.join("demo", "source.html"))) {
        pages.push(full);
      }
    }
  };
  walk(root);
  for (const file of pages) {
    const before = fs.readFileSync(file, "utf8");
    const after = before
      .replace(/(<(?:link|script)\b[^>]*?(?:href|src)=")((?:\.\.?\/)+dist\/damn-ui\.min\.css)(?:\?v=[0-9a-f]+)?/g, `$1$2?v=${css}`)
      .replace(/(<(?:link|script)\b[^>]*?(?:href|src)=")((?:\.\.?\/)+dist\/damn-ui\.iife\.min\.js)(?:\?v=[0-9a-f]+)?/g, `$1$2?v=${js}`)
      .replace(/(<(?:link|script)\b[^>]*?(?:href|src)=")((?:\.\.?\/)+demo\/demo\.css)(?:\?v=[0-9a-f]+)?/g, `$1$2?v=${demoCss}`)
      .replace(/(<(?:link|script)\b[^>]*?(?:href|src)=")((?:\.\.?\/)+demo\/demo\.js)(?:\?v=[0-9a-f]+)?/g, `$1$2?v=${demoJs}`);
    if (after !== before) fs.writeFileSync(file, after);
  }
  console.log(`\nDemo cache-busters (${pages.length} pages): css ?v=${css}, js ?v=${js}, demo.css ?v=${demoCss}, demo.js ?v=${demoJs}`);
}
