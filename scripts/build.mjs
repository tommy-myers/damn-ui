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
    outfile: path.join(distDir, "signal-ui.js"),
    sourcemap: true
  }),
  esbuild.build({
    entryPoints: [path.join(root, "src/index.ts")],
    bundle: true,
    format: "esm",
    minify: true,
    target: ["es2022"],
    outfile: path.join(distDir, "signal-ui.min.js"),
    sourcemap: true
  }),
  esbuild.build({
    entryPoints: [path.join(root, "src/index.ts")],
    bundle: true,
    format: "cjs",
    target: ["es2022"],
    outfile: path.join(distDir, "signal-ui.cjs")
  }),
  esbuild.build({
    entryPoints: [path.join(root, "src/index.ts")],
    bundle: true,
    format: "iife",
    globalName: "SignalUI",
    minify: true,
    target: ["es2022"],
    outfile: path.join(distDir, "signal-ui.iife.min.js")
  })
]);

// 2. Build CSS bundles (full, minified, and tokens-only)
await Promise.all([
  esbuild.build({
    entryPoints: [path.join(root, "src/css/index.css")],
    bundle: true,
    outfile: path.join(distDir, "signal-ui.css")
  }),
  esbuild.build({
    entryPoints: [path.join(root, "src/css/index.css")],
    bundle: true,
    minify: true,
    outfile: path.join(distDir, "signal-ui.min.css")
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
  "signal-ui.css",
  "signal-ui.min.css",
  "tokens.css",
  "signal-ui.js",
  "signal-ui.min.js",
  "signal-ui.iife.min.js"
];

console.log("\nBuild artifacts:");
for (const file of artifacts) {
  const buf = fs.readFileSync(path.join(distDir, file));
  const gz = zlib.gzipSync(buf, { level: 9 });
  const kb = (n) => (n / 1024).toFixed(2) + " KB";
  console.log(`  ${file.padEnd(24)} raw: ${kb(buf.length).padStart(9)}   gzip: ${kb(gz.length).padStart(8)}`);
}
