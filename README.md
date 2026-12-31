# Damn UI

A dark, cinematic, high-contrast UI framework with aerospace condensed typography, status telemetry components, two theme presets (`outage` and `caller`), SVG liquid-glass panels, animated backgrounds, and a zero-dependency TypeScript motion engine (springs, FLIP layout, NumberFlow-style rolling digits, split-text reveals, drag-to-reorder).

- **Framework-agnostic & dependency-free**: Pure CSS custom properties, SVG filters, and vanilla TypeScript/WAAPI. Works with plain HTML, Hono/JSX, React, Vue, Svelte, Astro, or server-rendered pages.
- **Compact & 60fps**: **9.06 KB** CSS + **7.43 KB** JS minified and gzipped (**16.49 KB** total). Transform, opacity, and clip-path only.
- **Accessible**: High-contrast dark surfaces, visible focus rings, 44px tap targets, native `<dialog>` modals, ARIA tabs/switches, keyboard-accessible card reordering, and strict `prefers-reduced-motion: reduce` support everywhere.

## Live Demo

- **Primary (Cloudflare Pages):** https://damnui.dev/
- **Mirror (GitHub Pages):** https://tommy-myers.github.io/damn-ui/

## Built with damn-ui

- [Damn Is It Down](https://damnisitdown.com) — live outage status with real checks (outage theme)
- [Damn Who Is It](https://damnwhoisit.com) — who called me, with scam-call reports (caller theme)

## Installation

```bash
npm install damn-ui
```

Or load directly via static files from `dist/`:

```html
<link rel="stylesheet" href="dist/damn-ui.min.css" />
<script src="dist/damn-ui.iife.min.js"></script>
<script>
  DamnUI.init();
</script>
```

## Quick Start (ESM)

```ts
import "damn-ui/css/min";
import { init, setTheme, createNumberFlow, flipLayout, SPRING_PRESETS } from "damn-ui";

init();
setTheme("caller");

const counter = createNumberFlow(document.querySelector("#reports")!, 12840);
counter.update(13120);
```

## Theme Presets & Density

| Preset | Attribute | Aesthetic |
| --- | --- | --- |
| **Outage** (default) | `data-theme="outage"` | Cool telemetry blue glow & aurora (`#8eb6ff`), 88px orbital grid |
| **Caller** | `data-theme="caller"` | Warm signal amber/red glow & aurora (`#ff9a4a`), 64px radar grid |
| **Comfort Density** | `data-density="comfort"` | Larger `1.22rem` base type, thicker 2px borders, 5px severity bars |

## Design Tokens & Easing Presets

Exported in both CSS (`dist/tokens.css`) and JSON (`tokens/tokens.json`), plus `EASING` and `SPRING_PRESETS` in TypeScript.

| Token | Value | Role |
| --- | --- | --- |
| `--dui-bg` / `--dui-surface` | `#000000` / `#070707` | Obsidian page & card surfaces |
| `--dui-green` / `--dui-amber` | `#7dffa1` / `#ffc14d` | Up/Safe & Degraded/Caution |
| `--dui-orange` / `--dui-red` | `#ff9a4a` / `#ff5b45` | Possible/Elevated & Down/Scam |
| `--dui-blue` | `#8eb6ff` | Info / telemetry accent |
| `--dui-ease-out-expo` | `cubic-bezier(0.16, 1, 0.3, 1)` | Cinematic deceleration |
| `--dui-ease-out-quint` | `cubic-bezier(0.22, 1, 0.36, 1)` | Crisp UI exit |
| `--dui-ease-in-out-quart` | `cubic-bezier(0.76, 0, 0.24, 1)` | Smooth panel/aurora sweep |
| `--dui-ease-spring-soft` | `cubic-bezier(0.34, 1.4, 0.64, 1)` | Soft CSS spring overshoot |
| `--dui-ease-spring-snappy` | `cubic-bezier(0.25, 1.6, 0.5, 1)` | Tactile switch & press bounce |

## Components

- **Navigation & Hero**: `.dui-header`, `.dui-nav`, `.dui-menu` (mobile drop menu + desktop inline nav), `.dui-dropdown` (overflow dropdown), `.dui-segmented` (sliding segmented control), `.dui-install`, `.dui-hero`
- **Animated Backgrounds**: `.dui-bg-aurora` (gradient mesh), `.dui-bg-grain` (SVG noise overlay), `.dui-bg-radar` + `.dui-radar-sweep`
- **Liquid Glass**: `.dui-glass[data-dui-liquid="true"]` (SVG `feDisplacementMap` edge refraction + `backdrop-filter` fallback)
- **Buttons & Micro-Interactions**: `.dui-btn` (outline/solid/ghost/danger/success + loading→success→error morphs), `.dui-switch` (bouncy toggle), `[data-dui-copy]` (copy-to-clipboard check morph), `.dui-progress`
- **Inputs & Search**: `.dui-search`, `.dui-field`, `.dui-input`, `.dui-textarea`, `.dui-select`
- **Status Grammar**: `.dui-stamp[data-status]`, `.dui-pill[data-status]`, `.dui-pulse-dot`
- **Verdict & Telemetry**: `.dui-verdict`, `.dui-signals`, `.dui-tickets`, `.dui-stats`, `.dui-directory`, `.dui-table`, `.dui-chart-card` / `.dui-spark`
- **Overlays & Feedback**: `.dui-tabs`, `.dui-banner`, `.dui-toast`, `.dui-modal` (native `<dialog>`), `.dui-skeleton`, `.dui-footer`

### Responsive Drop Menu & Segmented Control

`.dui-menu` uses native HTML `popover` for zero-JS open/close on mobile (`<= 768px`) and renders inline on desktop (`> 768px`) from the same markup. `.dui-dropdown` uses native `<details>`/`<summary>`, and `.dui-segmented` animates its active indicator with `transform` only.

```html
<header class="dui-header">
  <div class="dui-header-inner">
    <a class="dui-brand" href="#top">
      <p class="dui-brand-name">Damn UI</p>
    </a>
    <div class="dui-menu" data-dui-menu>
      <button type="button" class="dui-menu-toggle" popovertarget="dui-nav-panel" aria-controls="dui-nav-panel" aria-expanded="false" aria-label="Toggle navigation menu">
        <span class="dui-menu-bars" aria-hidden="true"><span></span><span></span><span></span></span>
      </button>
      <div id="dui-nav-panel" class="dui-menu-panel" popover>
        <nav class="dui-menu-nav" aria-label="Primary">
          <a href="#overview" aria-current="page">Overview</a>
          <a href="#status">Status</a>
          <details class="dui-dropdown" data-dui-dropdown>
            <summary class="dui-dropdown-toggle">More <span class="dui-dropdown-caret" aria-hidden="true">▾</span></summary>
            <div class="dui-dropdown-panel" role="menu">
              <a href="#docs" role="menuitem">Docs</a>
            </div>
          </details>
        </nav>
        <div class="dui-menu-actions">
          <div class="dui-segmented" role="group" aria-label="Theme" data-dui-segmented>
            <span class="dui-segmented-indicator" aria-hidden="true"></span>
            <button type="button" class="dui-segmented-btn" data-set-theme="outage" aria-pressed="true">Outage</button>
            <button type="button" class="dui-segmented-btn" data-set-theme="caller" aria-pressed="false">Caller</button>
          </div>
        </div>
        <div class="dui-menu-footer">
          <span>V0.1.0 · MIT</span>
          <a href="https://github.com/tommy-myers/damn-ui">GitHub ↗</a>
        </div>
      </div>
    </div>
  </div>
</header>
```

## Motion Engine

| Primitive | Attribute / Class | API |
| --- | --- | --- |
| Spring physics engine | `data-dui-spring-press` | `solveSpring()`, `animateSpringTransform()`, `SPRING_PRESETS` |
| FLIP layout transitions | — | `captureLayout()`, `playFlip()`, `flipLayout()` |
| Drag-to-reorder cards | `data-dui-sortable` | `bindSortable()` (pointer + keyboard Arrow keys) |
| NumberFlow rolling digits | `data-dui-number-flow` | `NumberFlow`, `createNumberFlow()` |
| Split-text blur reveal | `data-dui-split="chars\|words"` | `splitText()`, `observeSplitText()` |
| Scroll reveal & stagger | `data-dui-reveal`, `data-dui-stagger` | `reveal()`, `stagger()` |
| Magnetic & cursor glow | `data-dui-magnetic`, `data-dui-glow` | `attachMagnetic()`, `attachGlow()` |
| Scramble & typewriter | `data-dui-scramble`, `data-dui-typewriter` | `scrambleText()`, `typewriter()` |
| Stateful button morph | `data-state="loading\|success\|error"` | `setButtonState()` |
| Copy check morph & progress | `data-dui-copy`, `.dui-progress` | `bindCopyButtons()`, `setProgress()` |
| Responsive menu & dropdown | `data-dui-menu`, `data-dui-dropdown` | `bindMenus()` (native `popover`/`<details>` zero-JS fallback) |
| Sliding segmented control | `data-dui-segmented` | `bindSegmented()` (compositor `transform`-only indicator) |

## Bundle Sizes

| Artifact | Raw | Gzip |
| --- | --- | --- |
| `dist/damn-ui.min.css` | 44.89 KB | 9.06 KB |
| `dist/tokens.css` | 3.64 KB | 1.13 KB |
| `dist/damn-ui.min.js` (ESM) | 22.47 KB | 7.43 KB |
| `dist/damn-ui.iife.min.js` (Browser) | 22.94 KB | 7.65 KB |

## Development

```bash
npm install
npm run typecheck
npm run build
```

<!-- dui-examples:start -->

## Usage & Examples

Every example below is generated from [`examples/snippets.json`](examples/snippets.json), the same source as the code viewers on the [demo](https://damnui.dev/). A standalone page that loads the built `dist/` files is in [`examples/index.html`](examples/index.html).

### Install & Setup

Load the stylesheet and call init() once.

```html
<!doctype html>
<html lang="en" data-theme="outage">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/damn-ui/dist/damn-ui.min.css" />
</head>
<body class="dui-bg-grain">
  <!-- components go here -->
  <script src="https://cdn.jsdelivr.net/npm/damn-ui/dist/damn-ui.iife.min.js" defer></script>
  <script>
    document.addEventListener("DOMContentLoaded", () => DamnUI.init());
  </script>
</body>
</html>
```

```js
// npm i damn-ui
import "damn-ui/css/min";
import { init } from "damn-ui";

init();

// Vendored files work too: copy dist/damn-ui.min.css and
// dist/damn-ui.iife.min.js into your static assets and link them.
```

### Theme Presets & Density

Pick a theme preset and density on the html element, or switch them from JavaScript.

```html
<!-- Outage (default) -->
<html lang="en" data-theme="outage">

<!-- Caller -->
<html lang="en" data-theme="caller">

<!-- Comfort density: larger type, thicker borders -->
<html lang="en" data-theme="outage" data-density="comfort">
```

```js
import { setTheme, setDensity } from "damn-ui";

setTheme("caller");            // "outage" | "caller"
setDensity("comfort");         // "default" | "comfort"

// IIFE: DamnUI.setTheme("caller"); DamnUI.setDensity("comfort");
```

### Drop Menu

Responsive navigation: inline on desktop, a full-screen drop menu on phones. Opens with the native popover, so it works without JavaScript.

```html
<header class="dui-header">
  <div class="dui-header-inner">
    <a class="dui-brand" href="#top">
      <p class="dui-brand-name">Damn UI</p>
    </a>

    <div class="dui-menu" data-dui-menu>
      <button type="button" class="dui-menu-toggle" popovertarget="dui-menu-panel"
              aria-controls="dui-menu-panel" aria-expanded="false" aria-label="Toggle navigation menu">
        <span class="dui-menu-bars" aria-hidden="true"><span></span><span></span><span></span></span>
      </button>

      <div id="dui-menu-panel" class="dui-menu-panel" popover>
        <nav class="dui-menu-nav" aria-label="Primary">
          <a href="#showcase" aria-current="page">Showcase</a>
          <a href="#verdict">Verdict</a>
          <a href="#incidents">Outage Lists</a>
        </nav>
      </div>
    </div>
  </div>
</header>
```

```js
// The menu opens with the native popover, so it works without JS.
// init() calls bindMenus() to keep aria-expanded and the close behavior in sync.
import { init } from "damn-ui";

init();
```

### Dropdown

Overflow menu built on native details and summary, so it opens without JavaScript.

```html
<details class="dui-dropdown" data-dui-dropdown>
  <summary class="dui-dropdown-toggle">
    More <span class="dui-dropdown-caret" aria-hidden="true">▾</span>
  </summary>
  <div class="dui-dropdown-panel" role="menu">
    <a href="#incidents" role="menuitem">Outage Lists</a>
    <a href="#tokens" role="menuitem">Design Tokens</a>
  </div>
</details>
```

### Segmented Control

Sliding switch for a small set of options, with the active indicator animated by transform.

```html
<div class="dui-segmented" role="group" aria-label="Theme preset" data-dui-segmented>
  <span class="dui-segmented-indicator" aria-hidden="true"></span>
  <button type="button" class="dui-segmented-btn" data-set-theme="outage" aria-pressed="true">Outage</button>
  <button type="button" class="dui-segmented-btn" data-set-theme="caller" aria-pressed="false">Caller</button>
</div>
```

```js
// init() calls bindSegmented() to slide the indicator.
import { init, setTheme } from "damn-ui";

init();

document.querySelectorAll("[data-set-theme]").forEach((btn) => {
  btn.addEventListener("click", () => {
    setTheme(btn.dataset.setTheme);
    btn.parentElement.querySelectorAll("[data-set-theme]").forEach((b) => {
      b.setAttribute("aria-pressed", String(b === btn));
    });
  });
});
```

### Hero

Full-bleed aurora hero with a kicker, split-text heading and lede.

```html
<section class="dui-hero dui-bg-aurora">
  <div class="dui-wrap">
    <p class="dui-kicker" data-dui-typewriter>SPRING PHYSICS · FLIP LAYOUT · LIQUID GLASS</p>
    <h1 data-dui-split="chars">Built for live signal</h1>
    <p class="dui-lede">Obsidian surfaces, hairline borders, condensed display type.</p>
  </div>
</section>
```

```js
import { init } from "damn-ui";

// init() wires [data-dui-split] and [data-dui-typewriter].
init();
```

### Search

Search field with a submit button.

```html
<form class="dui-search" novalidate>
  <label class="dui-sr-only" for="hero-q">Search</label>
  <input class="dui-input" id="hero-q" type="search" placeholder="Search endpoint, node, or identifier..." />
  <button type="submit" class="dui-btn dui-btn-solid" data-dui-magnetic data-dui-glow data-dui-spring-press>Inspect</button>
</form>
```

### Install Bar

One-line install command with a copy button.

```html
<div class="dui-install">
  <code>npm i damn-ui</code>
  <button type="button" class="dui-btn dui-btn-sm dui-btn-ghost" data-dui-copy="npm i damn-ui" data-dui-spring-press>Copy</button>
</div>
```

```js
import { init } from "damn-ui";

init(); // binds [data-dui-copy]
```

### Liquid Glass

Frosted glass panel with optional SVG liquid edge refraction.

```html
<aside class="dui-glass" data-dui-liquid="true" data-dui-glow>
  <span class="dui-stamp" data-status="up" data-live="true">Live</span>
  <strong class="dui-mono" data-dui-number-flow="99.94" data-dui-decimals="2" data-dui-suffix="%">99.94%</strong>
</aside>
```

```js
import { init } from "damn-ui";

// init() applies the liquid-glass SVG filter and [data-dui-number-flow].
init();
```

### Rolling Telemetry Strip (NumberFlow)

Per-digit rolling counters for live stats, with aligned prefixes and suffixes.

```html
<div class="dui-stats" data-dui-stagger="65">
  <div class="dui-stat" data-dui-reveal data-dui-glow>
    <span class="dui-kicker">Reports Tracked</span>
    <b id="nf-reports" data-dui-number-flow="12840">12,840</b>
  </div>
  <div class="dui-stat" data-dui-reveal data-dui-glow>
    <span class="dui-kicker">Median Latency</span>
    <b id="nf-latency" data-dui-number-flow="42.6" data-dui-decimals="1" data-dui-suffix=" ms">42.6 ms</b>
  </div>
  <div class="dui-stat" data-dui-reveal data-dui-glow>
    <span class="dui-kicker">30-Day Uptime</span>
    <b id="nf-uptime" data-dui-number-flow="99.94" data-dui-decimals="2" data-dui-suffix="%">99.94%</b>
  </div>
</div>
```

```js
import { init, createNumberFlow } from "damn-ui";

init(); // binds every [data-dui-number-flow]

const reports = createNumberFlow(document.getElementById("nf-reports"), 12840);
const latency = createNumberFlow(document.getElementById("nf-latency"), 42.6, { decimals: 1, suffix: " ms" });

reports.update(13120);
latency.update(38.1);

// IIFE: const reports = DamnUI.createNumberFlow(el, 12840);
```

### Status Verdict

Verdict block with a status stamp, summary and signal tiles.

```html
<article class="dui-verdict" data-status="down" data-dui-reveal data-dui-glow>
  <div class="dui-verdict-head">
    <div>
      <p class="dui-kicker">Primary Assessment · Updated 12s ago</p>
      <h3 class="dui-verdict-title">Elevated Failure Rate Detected</h3>
    </div>
    <span class="dui-stamp" data-status="down" data-live="true">Critical</span>
  </div>
  <p class="dui-verdict-summary">
    Automated checks across 4 regional clusters report elevated error responses.
  </p>
  <div class="dui-signals" data-dui-stagger="60">
    <div class="dui-signal" data-dui-reveal>
      <span class="dui-kicker">Probe Failures</span>
      <span class="dui-signal-value" style="color: var(--dui-red)">38%</span>
      <p>3 of 8 edge regions timing out</p>
    </div>
    <div class="dui-signal" data-dui-reveal>
      <span class="dui-kicker">Confidence</span>
      <span class="dui-signal-value" style="color: var(--dui-green)">High</span>
      <p>Multi-source corroboration</p>
    </div>
  </div>
</article>
```

### Radar Sweep

Animated radar sweep on a grid background. It sits behind the content of its container.

```html
<div class="dui-verdict dui-bg-radar" data-status="up">
  <div class="dui-radar-sweep" aria-hidden="true"></div>
  <p class="dui-kicker">Live Radar Sweep</p>
</div>
```

### Incident & Outage Lists

Hairline telemetry list with status-colored markers and pulsing live markers.

```html
<ul class="dui-list dui-incidents">
  <li data-status="down" data-live="true">
    <a href="/status/api">US-East API Gateway returning HTTP 503</a>
    <span class="dui-incident-meta">OUTAGE · LIVE SINCE 14:22 UTC · 3 REGIONS FAILING</span>
    <span class="dui-incident-desc">Active HTTP probes confirm elevated 503 responses.</span>
  </li>
  <li data-status="degraded" data-live="true">
    <a href="/status/checkout">Checkout webhooks experiencing 4s latency spikes</a>
    <span class="dui-incident-meta">DEGRADED · LIVE SINCE 14:40 UTC</span>
  </li>
  <li data-status="official">
    <a href="/incidents/auth">Vendor-acknowledged authentication disruption</a>
    <span class="dui-incident-meta">NOV 12, 2026 · VENDOR-ACKNOWLEDGED</span>
  </li>
  <li data-status="up">
    <a href="/status/cdn">EU-West media CDN recovered</a>
    <span class="dui-incident-meta">RESOLVED · 18 MIN DURATION</span>
  </li>
</ul>
```

### Sortable Incident Cards (FLIP)

Drag-to-reorder cards with FLIP spring gliding and keyboard reordering.

```html
<div class="dui-tickets" id="sortable-grid" data-dui-sortable data-dui-stagger="60">
  <div class="dui-ticket" tabindex="0" data-status="down" data-rank="1" data-dui-reveal data-dui-glow>
    <span class="dui-stamp" data-status="down" data-live="true">Outage</span>
    <div>
      <strong>Edge Gateway</strong>
      <p>502 responses across US-East and EU-West clusters.</p>
    </div>
  </div>
  <div class="dui-ticket" tabindex="0" data-status="degraded" data-rank="3" data-dui-reveal data-dui-glow>
    <span class="dui-stamp" data-status="degraded">Degraded</span>
    <div>
      <strong>Auth Relay</strong>
      <p>P95 latency elevated to 920 ms during token refresh.</p>
    </div>
  </div>
  <div class="dui-ticket" tabindex="0" data-status="up" data-rank="4" data-dui-reveal data-dui-glow>
    <span class="dui-stamp" data-status="up">Operational</span>
    <div>
      <strong>Core DNS</strong>
      <p>All 24 global resolvers responding under 18 ms.</p>
    </div>
  </div>
</div>
```

```js
import { init, flipLayout } from "damn-ui";

init(); // binds [data-dui-sortable]: drag, or focus a card and press Arrow keys

// Reorder with a FLIP spring transition
const grid = document.getElementById("sortable-grid");
const cards = Array.from(grid.children);
flipLayout(cards, () => {
  cards
    .sort((a, b) => Number(a.dataset.rank) - Number(b.dataset.rank))
    .forEach((card) => grid.appendChild(card));
});
```

### Status Stamps

Status labels colored by state, with an optional pulsing live marker.

```html
<span class="dui-stamp" data-status="up">Operational / Safe</span>
<span class="dui-stamp" data-status="degraded">Degraded / Caution</span>
<span class="dui-stamp" data-status="possible">Possible / Elevated</span>
<span class="dui-stamp" data-status="down" data-live="true">Down / Scam</span>
```

### Pills

Small inline label for versions, tags and table statuses.

```html
<span class="dui-pill" data-status="info">API v2</span>
<span class="dui-pill" data-status="up">Healthy</span>
<span class="dui-pill" data-status="down">Outage</span>
```

### Live Dot

Pulsing dot that marks a live stream. The pulse stops when reduced motion is requested.

```html
<span class="dui-meta">
  <span class="dui-pulse-dot" aria-hidden="true"></span> Live Stream
</span>
```

### Bar Sparkline

Pure SVG bar sparkline with peak and zero bars, a heading and an axis.

```html
<figure class="dui-chart-card">
  <div class="dui-chart-head">
    <h3>24-Hour Report Volume</h3>
    <span class="dui-meta">Peak: 1,420 / hr</span>
  </div>
  <svg class="dui-spark" viewBox="0 0 240 88" role="img" aria-label="24-hour report volume bar sparkline">
    <rect class="dui-spark-bar" x="2" y="72" width="7" height="16" />
    <rect class="dui-spark-bar" x="12" y="68" width="7" height="20" />
    <rect class="dui-spark-bar" data-peak="true" x="162" y="10" width="7" height="78" />
    <rect class="dui-spark-bar-zero" x="52" y="84" width="7" height="4" />
  </svg>
  <div class="dui-spark-axis"><span>24h ago</span><span>12h ago</span><span>Now</span></div>
</figure>
```

### Line Chart

Pure SVG line chart drawn against a baseline, with a legend.

```html
<figure class="dui-chart-card">
  <div class="dui-chart-head">
    <h3>Signal vs Baseline</h3>
    <span class="dui-meta">5-Minute Buckets</span>
  </div>
  <svg class="dui-spark" viewBox="0 0 240 88" role="img" aria-label="Telemetry line chart against baseline">
    <polyline class="dui-spark-baseline" points="0,66 40,65 80,67 120,64 160,65 200,66 240,64" />
    <polyline class="dui-spark-line" points="0,68 24,66 48,62 72,64 96,56 120,48 144,34 168,14 192,22 216,38 240,42" />
  </svg>
  <ul class="dui-legend">
    <li><span class="dui-swatch" style="background:#f4f7ff;"></span> Live Signal</li>
    <li><span class="dui-swatch" style="background:rgba(255,255,255,0.45);"></span> 30-Day Baseline</li>
  </ul>
</figure>
```

### Tabs

Accessible tabs that switch panels on click and with the Arrow, Home and End keys.

```html
<div class="dui-tabs" role="tablist" aria-label="Telemetry views">
  <button type="button" class="dui-tab" role="tab" aria-selected="true" aria-controls="panel-regions" id="tab-regions">Regional Checks</button>
  <button type="button" class="dui-tab" role="tab" aria-selected="false" aria-controls="panel-history" id="tab-history">History</button>
</div>

<div class="dui-tabpanel" id="panel-regions" role="tabpanel" aria-labelledby="tab-regions">
  <p>Checks from 4 regions, updated 12s ago.</p>
</div>

<div class="dui-tabpanel" id="panel-history" role="tabpanel" aria-labelledby="tab-history" hidden>
  <p>No incidents in the last 30 days.</p>
</div>
```

```js
import { init } from "damn-ui";

init(); // bindTabs() switches panels on click and with Arrow/Home/End keys
```

### Table

Data table with numeric columns and status pills.

```html
<div class="dui-table-wrap">
  <table class="dui-table">
    <thead>
      <tr>
        <th scope="col">Region</th>
        <th scope="col">Status</th>
        <th scope="col">Latency</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>US-East (IAD)</td>
        <td><span class="dui-pill" data-status="up">Healthy</span></td>
        <td class="dui-num">19 ms</td>
      </tr>
      <tr data-status="down">
        <td>US-West (SJC)</td>
        <td><span class="dui-pill" data-status="down">Outage</span></td>
        <td class="dui-num">timeout</td>
      </tr>
    </tbody>
  </table>
</div>
```

### Skeleton

Loading placeholder blocks for cards that are still fetching.

```html
<div class="dui-skeleton-card">
  <div class="dui-skeleton dui-skeleton-title"></div>
  <div class="dui-skeleton dui-skeleton-line"></div>
  <div class="dui-skeleton dui-skeleton-line is-short"></div>
</div>
```

### Buttons

Outline, solid, ghost and danger buttons with spring press and loading, success and error morphs.

```html
<div class="dui-actions">
  <button type="button" class="dui-btn dui-btn-solid" id="btn-morph-ok" data-dui-spring-press data-dui-glow>Run Probe</button>
  <button type="button" class="dui-btn dui-btn-danger" id="btn-morph-err" data-dui-spring-press>Run Probe (Error)</button>
  <button type="button" class="dui-btn dui-btn-ghost" data-dui-spring-press>Ghost Button</button>
</div>
```

```js
import { setButtonState } from "damn-ui";

const probe = document.getElementById("btn-morph-ok");
probe.addEventListener("click", () => {
  setButtonState(probe, "loading");
  setTimeout(() => setButtonState(probe, "success", "All Healthy"), 950);
  setTimeout(() => setButtonState(probe, "idle"), 2950);
});
```

### Copy Button

Button that copies text to the clipboard and morphs into a check mark.

```html
<button type="button" class="dui-btn dui-btn-ghost" data-dui-copy="npm install damn-ui" data-dui-spring-press>Copy Install</button>
```

```js
import { init } from "damn-ui";

init(); // binds [data-dui-copy]
```

### Progress Bar

Progress bar driven by a CSS variable, updated with setProgress().

```html
<div class="dui-progress" id="demo-progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="72" style="--dui-progress: 0.72;">
  <div class="dui-progress-bar"></div>
</div>

<div class="dui-actions">
  <button type="button" class="dui-btn dui-btn-sm dui-btn-ghost" data-set-progress="25">25%</button>
  <button type="button" class="dui-btn dui-btn-sm dui-btn-ghost" data-set-progress="72">72%</button>
  <button type="button" class="dui-btn dui-btn-sm dui-btn-ghost" data-set-progress="100">100%</button>
</div>
```

```js
import { setProgress } from "damn-ui";

const bar = document.getElementById("demo-progress");
setProgress(bar, 100); // 0 to 100

document.querySelectorAll("[data-set-progress]").forEach((btn) => {
  btn.addEventListener("click", () => setProgress(bar, Number(btn.dataset.setProgress)));
});
```

### Toast

Short notification shown with showToast(), in info, good, warn or bad tones.

```html
<div class="dui-actions">
  <button type="button" class="dui-btn dui-btn-sm" id="btn-toast-good" data-dui-spring-press>Toast: Good</button>
  <button type="button" class="dui-btn dui-btn-sm" id="btn-toast-bad" data-dui-spring-press>Toast: Alert</button>
</div>
```

```js
import { showToast } from "damn-ui";

document.getElementById("btn-toast-good").addEventListener("click", () => {
  showToast("All regional probes recovered", { tone: "good" }); // info | good | warn | bad
});
```

### Modal

Native dialog modal with built-in focus handling and reduced-motion guards.

```html
<button type="button" class="dui-btn dui-btn-sm dui-btn-solid" data-dui-modal-open="demo-modal" data-dui-spring-press>Open Modal</button>

<dialog class="dui-modal" id="demo-modal" aria-labelledby="modal-title">
  <div class="dui-modal-head">
    <h2 id="modal-title">Telemetry Snapshot</h2>
    <button type="button" class="dui-btn dui-btn-sm dui-btn-ghost" data-dui-modal-close aria-label="Close modal">Close</button>
  </div>
  <div class="dui-modal-body">
    <div class="dui-banner" data-tone="good">All focus management and reduced-motion guards are built in.</div>
  </div>
  <div class="dui-modal-foot">
    <button type="button" class="dui-btn dui-btn-sm dui-btn-solid" data-dui-modal-close>Acknowledge</button>
  </div>
</dialog>
```

```js
import { init } from "damn-ui";

init(); // binds [data-dui-modal-open] and [data-dui-modal-close]
```

### Switch

Bouncy ARIA switch that fires a dui:change event.

```html
<button type="button" class="dui-switch" role="switch" aria-checked="true" aria-label="Toggle live radar sweep" id="sw-radar"></button>
```

```js
import { init } from "damn-ui";

init(); // bindSwitches() toggles aria-checked

document.getElementById("sw-radar").addEventListener("dui:change", (e) => {
  console.log(e.detail.checked);
});
```

### Text Input

Labeled text field with an underline style.

```html
<div class="dui-field">
  <label class="dui-label" for="f-target">Target Endpoint</label>
  <input class="dui-input" id="f-target" type="text" placeholder="API.EXAMPLE.COM" />
</div>
```

### Select

Labeled dropdown field.

```html
<div class="dui-field">
  <label class="dui-label" for="f-region">Region</label>
  <select class="dui-select" id="f-region">
    <option>US-East</option>
    <option>EU-West</option>
  </select>
</div>
```

### Textarea

Labeled multi-line text field.

```html
<div class="dui-field">
  <label class="dui-label" for="f-note">Note</label>
  <textarea class="dui-textarea" id="f-note" rows="3"></textarea>
</div>
```

### Banner

Inline notice in good, warn or bad tones.

```html
<div class="dui-banner" data-tone="warn">Scheduled maintenance window begins at 02:00 UTC.</div>
```

### Directory Rows

Directory and feed rows with a mark, name, metric and status.

```html
<div class="dui-directory">
  <a class="dui-row" href="/status/api">
    <span class="dui-mark">API</span>
    <span>
      <span class="dui-row-name">Edge Gateway</span>
      <span class="dui-row-sub">API · US-East</span>
    </span>
    <span class="dui-row-metric">99.98%</span>
    <span class="dui-stamp" data-status="up">Up</span>
  </a>
</div>
```

### Footer

Site footer with link columns.

```html
<footer class="dui-footer">
  <div class="dui-wrap">
    <div class="dui-footer-cols">
      <div>
        <h3>Damn UI</h3>
        <ul>
          <li><a href="#top">Overview</a></li>
          <li><a href="#verdict">Verdict &amp; Radar</a></li>
        </ul>
      </div>
      <div>
        <h3>License</h3>
        <ul>
          <li>MIT License</li>
          <li>Zero Dependencies</li>
        </ul>
      </div>
    </div>
  </div>
</footer>
```

<!-- dui-examples:end -->

## License

MIT © 2026 Thomas Myers
