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

// 5. Stamp content hashes onto the demo's asset links so a cached pre-release CSS/JS
//    (Pages serves dist with max-age=14400) can never pair with newer demo HTML.
{
  const { createHash } = await import("node:crypto");
  const hash = (file) => createHash("sha256").update(fs.readFileSync(path.join(distDir, file))).digest("hex").slice(0, 8);
  const indexPath = path.join(root, "index.html");
  const before = fs.readFileSync(indexPath, "utf8");
  const after = before
    .replace(/(\.{0,2}\/?dist\/damn-ui\.min\.css)(\?v=[0-9a-f]+)?/g, `$1?v=${hash("damn-ui.min.css")}`)
    .replace(/(\.{0,2}\/?dist\/damn-ui\.iife\.min\.js)(\?v=[0-9a-f]+)?/g, `$1?v=${hash("damn-ui.iife.min.js")}`);
  if (after !== before) fs.writeFileSync(indexPath, after);
  console.log(`\nDemo cache-busters: css ?v=${hash("damn-ui.min.css")}, js ?v=${hash("damn-ui.iife.min.js")}`);
}
