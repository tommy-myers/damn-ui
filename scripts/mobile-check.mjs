#!/usr/bin/env node
// Phone-width check for damn-ui pages.
//
// Opens each page in Playwright WebKit at 390px (iPhone width) with a fresh
// browser context and a cache-busting query, with every code tab closed and
// then with every code tab open. Optionally repeats at other widths.
//
// Flags:
//   - horizontal scroll (document scrollWidth > clientWidth)
//   - visible elements that extend past the left or right edge of the viewport
//     (unless they sit inside a horizontally scrollable container, e.g. code)
//   - chart/card content (svg, axis, legend) spilling outside its .dui-chart-card
//   - text clipped by its own box (scrollWidth > clientWidth with overflow hidden)
//   - text colliding with other text (overlapping text rectangles)
//
// Saves a screenshot of each page, plus each section named with --sections.
// Exits 1 if any issue is found.
//
// Usage:
//   node scripts/mobile-check.mjs [--base https://damnui.dev] [--widths 390,360,1280]
//        [--pages /docs/charts/,/examples/] [--sections area-chart,line-chart] [--out shots/mobile-check]
//
// Playwright is resolved from the repo, then from $PLAYWRIGHT_MODULE.

import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
async function loadPlaywright() {
  const tries = ["playwright", process.env.PLAYWRIGHT_MODULE].filter(Boolean);
  for (const t of tries) {
    try { return await import(t.startsWith("/") ? "file://" + t : t); } catch {}
    try { return require(t); } catch {}
  }
  throw new Error("Playwright not found. Install it or set PLAYWRIGHT_MODULE to its index.mjs path.");
}

const args = process.argv.slice(2);
const opt = (name, def) => {
  const i = args.indexOf("--" + name);
  return i >= 0 && args[i + 1] ? args[i + 1] : def;
};
const base = opt("base", "https://damnui.dev").replace(/\/$/, "");
const widths = opt("widths", "390").split(",").map(Number);
const pages = opt("pages", "/docs/charts/,/examples/").split(",").filter(Boolean);
const sections = opt("sections", "").split(",").filter(Boolean);
const out = opt("out", "shots/mobile-check");
fs.mkdirSync(out, { recursive: true });

const { webkit } = await loadPlaywright();
const browser = await webkit.launch();
const issues = [];
const cb = "mc" + Date.now();

function audit() {
  const doc = document.documentElement;
  const vw = doc.clientWidth;
  const found = [];
  const label = (el) => {
    let s = el.tagName.toLowerCase();
    if (el.id) s += "#" + el.id;
    const cls = (el.getAttribute("class") || "").trim().split(/\s+/).filter(Boolean).slice(0, 2).join(".");
    if (cls) s += "." + cls;
    const sec = el.closest("[id]");
    if (sec && sec !== el) s += " in #" + sec.id;
    return s;
  };
  const visible = (el) => {
    const cs = getComputedStyle(el);
    if (cs.display === "none" || cs.visibility === "hidden" || Number(cs.opacity) === 0) return false;
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) return false;
    if (el.closest("[hidden], [aria-hidden=\"true\"], dialog:not([open])")) return false;
    // Visually hidden text (screen-reader only) is clipped on purpose.
    if (el.closest(".dui-sr-only, .sr-only")) return false;
    // Content of a closed <details> (other than its <summary>) is not rendered.
    for (let d = el.closest("details:not([open])"); d; d = d.parentElement ? d.parentElement.closest("details:not([open])") : null) {
      const sum = d.querySelector(":scope > summary");
      if (!(sum && (sum === el || sum.contains(el)))) return false;
    }
    // Skip content clipped away by an ancestor (closed menus, off-canvas panels).
    for (let p = el.parentElement; p && p !== doc; p = p.parentElement) {
      const pcs = getComputedStyle(p);
      if (/(hidden|clip|auto|scroll)/.test(pcs.overflow + pcs.overflowX + pcs.overflowY)) {
        const pr = p.getBoundingClientRect();
        if (r.right <= pr.left || r.left >= pr.right || r.bottom <= pr.top || r.top >= pr.bottom) return false;
      }
    }
    return true;
  };
  const inScroller = (el) => {
    for (let p = el.parentElement; p && p !== doc; p = p.parentElement) {
      const ox = getComputedStyle(p).overflowX;
      if ((ox === "auto" || ox === "scroll") && p.scrollWidth > p.clientWidth) return true;
      if (ox === "hidden" || ox === "clip") return true;
    }
    return false;
  };

  if (doc.scrollWidth > vw || document.body.scrollWidth > vw) {
    found.push({ type: "horizontal-scroll", detail: `scrollWidth ${Math.max(doc.scrollWidth, document.body.scrollWidth)} > clientWidth ${vw}` });
  }

  for (const el of document.body.querySelectorAll("*")) {
    if (el.closest("svg") && el.tagName.toLowerCase() !== "svg") continue;
    const tag = el.tagName.toLowerCase();
    if (["script", "style", "link", "meta", "defs", "lineargradient", "stop", "option"].includes(tag)) continue;
    if (!visible(el)) continue;
    const cs = getComputedStyle(el);
    if (cs.position === "fixed") continue;
    const r = el.getBoundingClientRect();
    if ((r.right > vw + 1 || r.left < -1) && !inScroller(el)) {
      found.push({ type: "viewport-overflow", detail: `${label(el)} left ${Math.round(r.left)} right ${Math.round(r.right)} viewport ${vw}` });
    }
    // Text clipped inside its own box.
    const hasText = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
    if (hasText && /(hidden|clip)/.test(cs.overflowX) && el.scrollWidth > el.clientWidth + 1 && cs.textOverflow !== "ellipsis") {
      found.push({ type: "clipped-text", detail: `${label(el)} "${el.textContent.trim().slice(0, 40)}" ${el.scrollWidth} > ${el.clientWidth}` });
    }
  }

  // Content spilling out of its card. Checks every descendant of each preview
  // card (.dui-chart-card, .dui-card, figure, .dui-docs-preview) against the
  // card's content box (inside border and padding), with a 1px tolerance.
  const cards = new Set(document.querySelectorAll(".dui-chart-card, .dui-card, figure, .dui-docs-preview"));
  for (const card of cards) {
    if (!visible(card)) continue;
    const cr = card.getBoundingClientRect();
    const ccs = getComputedStyle(card);
    const left = cr.left + parseFloat(ccs.borderLeftWidth) + parseFloat(ccs.paddingLeft);
    const right = cr.right - parseFloat(ccs.borderRightWidth) - parseFloat(ccs.paddingRight);
    const top = cr.top + parseFloat(ccs.borderTopWidth) + parseFloat(ccs.paddingTop);
    const bottom = cr.bottom - parseFloat(ccs.borderBottomWidth) - parseFloat(ccs.paddingBottom);
    if (/(auto|scroll)/.test(ccs.overflowX + ccs.overflowY)) continue;
    for (const el of card.querySelectorAll("*")) {
      if (el.closest("svg") && el.tagName.toLowerCase() !== "svg") continue;
      const tag = el.tagName.toLowerCase();
      if (["script", "style", "defs", "lineargradient", "stop", "option"].includes(tag)) continue;
      if (!visible(el)) continue;
      const ecs = getComputedStyle(el);
      if (ecs.position === "fixed") continue;
      // Skip descendants clipped or scrolled by a box between them and the card,
      // but only when that box itself stays inside the card. A scroll box that
      // is itself pushed outside the card (e.g. a shrink-wrapped flex item)
      // does not excuse its content.
      let clipped = false;
      for (let p = el.parentElement; p && p !== card; p = p.parentElement) {
        const pcs = getComputedStyle(p);
        if (/(auto|scroll|hidden|clip)/.test(pcs.overflowX) || /(auto|scroll|hidden|clip)/.test(pcs.overflowY)) {
          const pr = p.getBoundingClientRect();
          if (pr.left >= left - 1 && pr.right <= right + 1) { clipped = true; break; }
        }
      }
      if (clipped) continue;
      const r = el.getBoundingClientRect();
      const over = Math.max(left - r.left, r.right - right, top - r.top, r.bottom - bottom);
      if (over > 1) {
        found.push({ type: "card-overflow", detail: `${label(el)} [${Math.round(r.left)}, ${Math.round(r.right)}] outside ${label(card)} content box [${Math.round(left)}, ${Math.round(right)}] by ${over.toFixed(1)}px` });
      }
    }
  }

  // Text colliding with other text.
  const texts = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    if (!n.textContent.trim()) continue;
    const el = n.parentElement;
    if (!el || ["script", "style", "title"].includes(el.tagName.toLowerCase())) continue;
    if (!visible(el)) continue;
    const range = document.createRange();
    range.selectNodeContents(n);
    for (const r of range.getClientRects()) {
      if (r.width < 1 || r.height < 1) continue;
      texts.push({ el, text: n.textContent.trim().slice(0, 30), r });
    }
  }
  const overlay = (el) => {
    for (let p = el; p && p !== doc; p = p.parentElement) {
      const pos = getComputedStyle(p).position;
      if (pos === "fixed" || pos === "sticky") return true;
    }
    return false;
  };
  for (let i = 0; i < texts.length; i++) {
    for (let j = i + 1; j < texts.length; j++) {
      const a = texts[i], b = texts[j];
      if (a.el === b.el || a.el.contains(b.el) || b.el.contains(a.el)) continue;
      // Text passing under a sticky or fixed header/bar is covered, not colliding.
      if (overlay(a.el) !== overlay(b.el)) continue;
      const x = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left);
      const y = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
      if (x > 2 && y > 2) {
        // Ignore stacked duplicates (same spot, e.g. visually hidden copies are already skipped).
        found.push({ type: "text-overlap", detail: `"${a.text}" (${label(a.el)}) overlaps "${b.text}" (${label(b.el)}) by ${Math.round(x)}x${Math.round(y)}px` });
      }
    }
  }
  return found;
}

async function setTabs(pg, view) {
  const btns = pg.locator(`[data-dui-code-view="${view}"]`);
  const n = await btns.count();
  for (let i = 0; i < n; i++) {
    const btn = btns.nth(i);
    if (await btn.isVisible()) await btn.click();
  }
  if (n) await pg.waitForTimeout(250);
  return n;
}

for (const w of widths) {
  const mob = w < 500;
  for (const p of pages) {
    // Fresh context per page: empty cache, cookies and storage.
    const ctx = await browser.newContext({
      viewport: { width: w, height: 900 },
      deviceScaleFactor: 2,
      isMobile: mob,
      hasTouch: mob,
      reducedMotion: "reduce",
    });
    const pg = await ctx.newPage();
    const url = base + p + (p.includes("?") ? "&" : "?") + "cb=" + cb + "-" + w;
    await pg.goto(url, { waitUntil: "networkidle" });
    await pg.waitForTimeout(400);
    const slug = (p.replace(/^\/|\/$/g, "").replace(/\//g, "-") || "home");
    for (const state of ["closed", "open"]) {
      if (state === "open") await setTabs(pg, "code");
      const found = await pg.evaluate(audit);
      for (const f of found) issues.push({ width: w, page: p, tabs: state, ...f });
      await pg.screenshot({ path: path.join(out, `${slug}-${w}-code-${state}.png`), fullPage: true });
      for (const id of sections) {
        const sec = pg.locator("#" + id);
        if (await sec.count()) {
          await sec.scrollIntoViewIfNeeded();
          await sec.screenshot({ path: path.join(out, `${slug}-${id}-${w}-code-${state}.png`) });
        }
      }
      console.log(`${w}px ${p} code tabs ${state}: ${found.length} issue(s)`);
      for (const f of found) console.log("   ", f.type, "-", f.detail);
    }
    await ctx.close();
  }
}
await browser.close();
fs.writeFileSync(path.join(out, "report.json"), JSON.stringify({ base, widths, pages, issues }, null, 2));
console.log(`TOTAL: ${issues.length} issue(s) across ${pages.length} page(s) at ${widths.join("/")}px. Screenshots in ${out}`);
process.exit(issues.length ? 1 : 0);
