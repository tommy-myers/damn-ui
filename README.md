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
- **Verdict & Telemetry**: `.dui-verdict`, `.dui-signals`, `.dui-tickets`, `.dui-stats`, `.dui-directory`, `.dui-table`, `.dui-chart-card` / `.dui-spark` / `.dui-area`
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
  <div class="dui-actions">
    <span class="dui-stamp" data-status="up" data-live="true">Live</span>
    <strong class="dui-mono" data-dui-number-flow="99.94" data-dui-decimals="2" data-dui-suffix="%">99.94%</strong>
  </div>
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
<div class="dui-actions">
  <span class="dui-stamp" data-status="up">Operational / Safe</span>
  <span class="dui-stamp" data-status="degraded">Degraded / Caution</span>
  <span class="dui-stamp" data-status="possible">Possible / Elevated</span>
  <span class="dui-stamp" data-status="down" data-live="true">Down / Scam</span>
</div>
```

### Pills

Small inline label for versions, tags and table statuses.

```html
<div class="dui-actions">
  <span class="dui-pill" data-status="info">API v2</span>
  <span class="dui-pill" data-status="up">Healthy</span>
  <span class="dui-pill" data-status="down">Outage</span>
</div>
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

### Horizontal Bar Chart

The bar sparkline turned horizontal: the same thin bars grow left to right across the card, with labels on the left and the value axis along the bottom.

```html
<figure class="dui-chart-card">
  <div class="dui-chart-head">
    <h3>24-Hour Report Volume</h3>
    <span class="dui-meta">Peak: 1,420 / hr</span>
  </div>
  <svg class="dui-spark dui-spark--horizontal" viewBox="0 0 88 240" preserveAspectRatio="none" role="img" aria-label="24-hour report volume horizontal bar chart">
    <rect class="dui-spark-bar" x="0" y="2" width="16" height="7" />
    <rect class="dui-spark-bar" x="0" y="12" width="20" height="7" />
    <rect class="dui-spark-bar" x="0" y="22" width="18" height="7" />
    <rect class="dui-spark-bar" x="0" y="32" width="24" height="7" />
    <rect class="dui-spark-bar" x="0" y="42" width="14" height="7" />
    <rect class="dui-spark-bar-zero" x="0" y="52" width="4" height="7" />
    <rect class="dui-spark-bar" x="0" y="62" width="22" height="7" />
    <rect class="dui-spark-bar" x="0" y="72" width="28" height="7" />
    <rect class="dui-spark-bar" x="0" y="82" width="34" height="7" />
    <rect class="dui-spark-bar" x="0" y="92" width="30" height="7" />
    <rect class="dui-spark-bar" x="0" y="102" width="40" height="7" />
    <rect class="dui-spark-bar" x="0" y="112" width="44" height="7" />
    <rect class="dui-spark-bar" x="0" y="122" width="36" height="7" />
    <rect class="dui-spark-bar" x="0" y="132" width="48" height="7" />
    <rect class="dui-spark-bar" x="0" y="142" width="54" height="7" />
    <rect class="dui-spark-bar" x="0" y="152" width="60" height="7" />
    <rect class="dui-spark-bar" data-peak="true" x="0" y="162" width="78" height="7" />
    <rect class="dui-spark-bar" data-peak="true" x="0" y="172" width="82" height="7" />
    <rect class="dui-spark-bar" data-peak="true" x="0" y="182" width="70" height="7" />
    <rect class="dui-spark-bar" x="0" y="192" width="56" height="7" />
    <rect class="dui-spark-bar" x="0" y="202" width="46" height="7" />
    <rect class="dui-spark-bar" x="0" y="212" width="40" height="7" />
    <rect class="dui-spark-bar" x="0" y="222" width="34" height="7" />
    <rect class="dui-spark-bar" x="0" y="232" width="30" height="7" />
  </svg>
  <div class="dui-spark-axis"><span>24h ago</span><span>12h ago</span><span>Now</span></div>
  <div class="dui-spark-axis"><span>0</span><span>710</span><span>1,420</span></div>
</figure>
```

### Area Chart

Pure SVG area chart: a soft gradient fill under an accent line, with gridlines, an optional overlapping second series and an optional red peak dot.

```html
<figure class="dui-chart-card">
  <div class="dui-chart-head">
    <h3>Requests Over Time</h3>
    <span class="dui-meta">Peak: 1,420 / hr</span>
  </div>
  <div class="dui-area-plot">
    <svg class="dui-area" viewBox="0 0 240 88" preserveAspectRatio="none" role="img" aria-label="Requests over time area chart, this period compared with the previous period">
      <defs>
        <linearGradient id="dui-area-fade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="currentColor" stop-opacity="0.45" />
          <stop offset="1" stop-color="currentColor" stop-opacity="0.02" />
        </linearGradient>
        <linearGradient id="dui-area-fade-alt" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="currentColor" stop-opacity="0.16" />
          <stop offset="1" stop-color="currentColor" stop-opacity="0.01" />
        </linearGradient>
      </defs>
      <line class="dui-area-grid" x1="0" y1="22" x2="240" y2="22" />
      <line class="dui-area-grid" x1="0" y1="44" x2="240" y2="44" />
      <line class="dui-area-grid" x1="0" y1="66" x2="240" y2="66" />
      <path class="dui-area-fill dui-area-fill--alt" fill="url(#dui-area-fade-alt)" d="M0,76 L24,74 L48,75 L72,72 L96,70 L120,68 L144,64 L168,60 L192,62 L216,66 L240,64 L240,88 L0,88 Z" />
      <path class="dui-area-line dui-area-line--alt" d="M0,76 L24,74 L48,75 L72,72 L96,70 L120,68 L144,64 L168,60 L192,62 L216,66 L240,64" />
      <path class="dui-area-fill" fill="url(#dui-area-fade)" d="M0,68 L24,66 L48,62 L72,64 L96,56 L120,48 L144,34 L168,14 L192,22 L216,38 L240,42 L240,88 L0,88 Z" />
      <path class="dui-area-line" d="M0,68 L24,66 L48,62 L72,64 L96,56 L120,48 L144,34 L168,14 L192,22 L216,38 L240,42" />
    </svg>
    <span class="dui-area-peak" style="left: 70%; top: 15.9%;" aria-hidden="true"></span>
  </div>
  <div class="dui-spark-axis"><span>24h ago</span><span>12h ago</span><span>Now</span></div>
  <ul class="dui-legend">
    <li><span class="dui-swatch" style="background: var(--dui-accent);"></span> This Period</li>
    <li><span class="dui-swatch" style="background: rgba(255, 255, 255, 0.6);"></span> Previous Period</li>
  </ul>
</figure>
```

### Pie Chart

Pure CSS pie chart drawn with one conic-gradient, with slice shares set by custom properties, plus a legend with values. The second card shows the donut variant: add `.dui-pie--donut` and a `.dui-pie-center` label for the total.

```html
<figure class="dui-chart-card">
  <div class="dui-chart-head">
    <h3>Reports by Source</h3>
    <span class="dui-meta">Last 24 Hours</span>
  </div>
  <div class="dui-pie-layout">
    <div class="dui-pie" role="img" aria-label="Reports by source: Web 46%, Mobile app 27%, API 17%, Other 10%" style="--dui-pie-1: 46%; --dui-pie-2: 27%; --dui-pie-3: 17%; --dui-pie-4: 10%;"></div>
    <ul class="dui-legend dui-pie-legend">
      <li><span class="dui-swatch" style="background: var(--dui-accent);"></span> Web <b>46%</b></li>
      <li><span class="dui-swatch" style="background: #c9d8f5;"></span> Mobile App <b>27%</b></li>
      <li><span class="dui-swatch" style="background: #5f7fb8;"></span> API <b>17%</b></li>
      <li><span class="dui-swatch" style="background: rgba(255, 255, 255, 0.24);"></span> Other <b>10%</b></li>
    </ul>
  </div>
</figure>
<figure class="dui-chart-card">
  <div class="dui-chart-head">
    <h3>Reports by Status</h3>
    <span class="dui-meta">Donut Variant</span>
  </div>
  <div class="dui-pie-layout">
    <div class="dui-pie dui-pie--donut" role="img" aria-label="Reports by status: Up 71%, Degraded 19%, Down 10%, 1,420 reports total" style="--dui-pie-1: 71%; --dui-pie-2: 19%; --dui-pie-3: 10%;">
      <span class="dui-pie-center" aria-hidden="true"><span><strong>1,420</strong>Reports</span></span>
    </div>
    <ul class="dui-legend dui-pie-legend">
      <li><span class="dui-swatch" style="background: var(--dui-accent);"></span> Up <b>71%</b></li>
      <li><span class="dui-swatch" style="background: #c9d8f5;"></span> Degraded <b>19%</b></li>
      <li><span class="dui-swatch" style="background: #5f7fb8;"></span> Down <b>10%</b></li>
    </ul>
  </div>
</figure>
```

### Polar Area Chart

Pure CSS polar area chart: every slice has the same angle and its radius shows its value. Each `.dui-polar-slice` is a circle sized by its `--r` value, with rings and spokes behind it, plus a legend with values. Focus a legend item with the keyboard to highlight its slice.

```html
<figure class="dui-chart-card">
  <div class="dui-chart-head">
    <h3>Reports by Region</h3>
    <span class="dui-meta">Last 24 Hours</span>
  </div>
  <div class="dui-pie-layout">
    <div class="dui-polar" role="img" aria-label="Reports by region: North 1,420, East 980, South 640, West 1,180, Central 760" style="--n: 5;">
      <span class="dui-polar-slice" style="--i: 0; --r: 1; --c: var(--dui-accent);"></span>
      <span class="dui-polar-slice" style="--i: 1; --r: 0.69; --c: #c9d8f5;"></span>
      <span class="dui-polar-slice" style="--i: 2; --r: 0.45; --c: #5f7fb8;"></span>
      <span class="dui-polar-slice" style="--i: 3; --r: 0.83; --c: #8fa6cc;"></span>
      <span class="dui-polar-slice" style="--i: 4; --r: 0.54; --c: rgba(255, 255, 255, 0.45);"></span>
    </div>
    <ul class="dui-legend dui-pie-legend dui-polar-legend">
      <li tabindex="0"><span class="dui-swatch" style="background: var(--dui-accent);"></span> North <b>1,420</b></li>
      <li tabindex="0"><span class="dui-swatch" style="background: #c9d8f5;"></span> East <b>980</b></li>
      <li tabindex="0"><span class="dui-swatch" style="background: #5f7fb8;"></span> South <b>640</b></li>
      <li tabindex="0"><span class="dui-swatch" style="background: #8fa6cc;"></span> West <b>1,180</b></li>
      <li tabindex="0"><span class="dui-swatch" style="background: rgba(255, 255, 255, 0.45);"></span> Central <b>760</b></li>
    </ul>
  </div>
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

### FAQ Accordion

Native <details> accordion with hairline rules and a CSS-rotated indicator. Works without JavaScript.

```html
<div class="dui-faq">
  <details class="dui-faq-item" open>
    <summary>Does this work without JavaScript?</summary>
    <div class="dui-faq-body">
      <p>Yes. It uses native HTML <code>&lt;details&gt;</code> and <code>&lt;summary&gt;</code> elements with CSS-only styling.</p>
    </div>
  </details>
  <details class="dui-faq-item">
    <summary>Can I switch themes at runtime?</summary>
    <div class="dui-faq-body">
      <p>Set <code>data-theme="outage"</code> or <code>data-theme="caller"</code> on the root element. All colors inherit from CSS custom properties.</p>
    </div>
  </details>
  <details class="dui-faq-item">
    <summary>How is reduced motion handled?</summary>
    <div class="dui-faq-body">
      <p>Transitions disable automatically when <code>prefers-reduced-motion: reduce</code> is active.</p>
    </div>
  </details>
</div>
```

### Pricing Cards

Auto-fit CSS grid of pricing tiers with an accented featured plan. Pure CSS, zero JavaScript.

```html
<div class="dui-plans">
  <article class="dui-plan">
    <div class="dui-plan-head">
      <h3 class="dui-plan-name">Starter</h3>
    </div>
    <p class="dui-plan-price">$0 <span class="dui-plan-period">/ month</span></p>
    <p class="dui-plan-desc">For personal projects and public status feeds.</p>
    <ul class="dui-plan-features">
      <li>5 monitored endpoints</li>
      <li>60-second probe interval</li>
      <li>30-day uptime history</li>
    </ul>
    <div class="dui-plan-cta">
      <a class="dui-btn dui-btn-ghost" href="#pricing">Get started</a>
    </div>
  </article>
  <article class="dui-plan is-featured">
    <div class="dui-plan-head">
      <h3 class="dui-plan-name">Pro</h3>
      <span class="dui-pill">Popular</span>
    </div>
    <p class="dui-plan-price">$19 <span class="dui-plan-period">/ month</span></p>
    <p class="dui-plan-desc">For production teams needing real-time alerts.</p>
    <ul class="dui-plan-features">
      <li>50 monitored endpoints</li>
      <li>10-second multi-region checks</li>
      <li>Webhook &amp; SMS escalation</li>
    </ul>
    <div class="dui-plan-cta">
      <a class="dui-btn dui-btn-solid" href="#pricing">Start Pro</a>
    </div>
  </article>
  <article class="dui-plan">
    <div class="dui-plan-head">
      <h3 class="dui-plan-name">Scale</h3>
    </div>
    <p class="dui-plan-price">$79 <span class="dui-plan-period">/ month</span></p>
    <p class="dui-plan-desc">Dedicated capacity and custom SLA reporting.</p>
    <ul class="dui-plan-features">
      <li>Unlimited endpoints</li>
      <li>Custom retention &amp; exports</li>
      <li>Priority engineering support</li>
    </ul>
    <div class="dui-plan-cta">
      <a class="dui-btn dui-btn-ghost" href="#pricing">Contact sales</a>
    </div>
  </article>
</div>
```

### Uptime History Bars

CSS-only daily uptime strip with tone states (up, degraded, outage, nodata) and an optional tooltip helper.

```html
<div class="dui-uptime" data-dui-uptime>
  <div class="dui-uptime-head">
    <span class="dui-uptime-title">Core API · 30 Days</span>
    <span class="dui-uptime-pct">99.94% uptime</span>
  </div>
  <div class="dui-uptime-bars" role="group" aria-label="Daily uptime history">
    <button type="button" class="dui-uptime-bar" data-tone="up" data-label="Day 1: 100% operational" title="Day 1: 100% operational" aria-label="Day 1: 100% operational"></button>
    <button type="button" class="dui-uptime-bar" data-tone="up" data-label="Day 2: 100% operational" title="Day 2: 100% operational" aria-label="Day 2: 100% operational"></button>
    <button type="button" class="dui-uptime-bar" data-tone="up" data-label="Day 3: 100% operational" title="Day 3: 100% operational" aria-label="Day 3: 100% operational"></button>
    <button type="button" class="dui-uptime-bar" data-tone="up" data-label="Day 4: 100% operational" title="Day 4: 100% operational" aria-label="Day 4: 100% operational"></button>
    <button type="button" class="dui-uptime-bar" data-tone="up" data-label="Day 5: 100% operational" title="Day 5: 100% operational" aria-label="Day 5: 100% operational"></button>
    <button type="button" class="dui-uptime-bar" data-tone="up" data-label="Day 6: 100% operational" title="Day 6: 100% operational" aria-label="Day 6: 100% operational"></button>
    <button type="button" class="dui-uptime-bar" data-tone="degraded" data-label="Day 7: Elevated latency (14m)" title="Day 7: Elevated latency (14m)" aria-label="Day 7: Elevated latency (14m)"></button>
    <button type="button" class="dui-uptime-bar" data-tone="up" data-label="Day 8: 100% operational" title="Day 8: 100% operational" aria-label="Day 8: 100% operational"></button>
    <button type="button" class="dui-uptime-bar" data-tone="up" data-label="Day 9: 100% operational" title="Day 9: 100% operational" aria-label="Day 9: 100% operational"></button>
    <button type="button" class="dui-uptime-bar" data-tone="up" data-label="Day 10: 100% operational" title="Day 10: 100% operational" aria-label="Day 10: 100% operational"></button>
    <button type="button" class="dui-uptime-bar" data-tone="up" data-label="Day 11: 100% operational" title="Day 11: 100% operational" aria-label="Day 11: 100% operational"></button>
    <button type="button" class="dui-uptime-bar" data-tone="up" data-label="Day 12: 100% operational" title="Day 12: 100% operational" aria-label="Day 12: 100% operational"></button>
    <button type="button" class="dui-uptime-bar" data-tone="up" data-label="Day 13: 100% operational" title="Day 13: 100% operational" aria-label="Day 13: 100% operational"></button>
    <button type="button" class="dui-uptime-bar" data-tone="outage" data-label="Day 14: Regional outage (22m)" title="Day 14: Regional outage (22m)" aria-label="Day 14: Regional outage (22m)"></button>
    <button type="button" class="dui-uptime-bar" data-tone="degraded" data-label="Day 15: Elevated latency (14m)" title="Day 15: Elevated latency (14m)" aria-label="Day 15: Elevated latency (14m)"></button>
    <button type="button" class="dui-uptime-bar" data-tone="up" data-label="Day 16: 100% operational" title="Day 16: 100% operational" aria-label="Day 16: 100% operational"></button>
    <button type="button" class="dui-uptime-bar" data-tone="up" data-label="Day 17: 100% operational" title="Day 17: 100% operational" aria-label="Day 17: 100% operational"></button>
    <button type="button" class="dui-uptime-bar" data-tone="up" data-label="Day 18: 100% operational" title="Day 18: 100% operational" aria-label="Day 18: 100% operational"></button>
    <button type="button" class="dui-uptime-bar" data-tone="up" data-label="Day 19: 100% operational" title="Day 19: 100% operational" aria-label="Day 19: 100% operational"></button>
    <button type="button" class="dui-uptime-bar" data-tone="up" data-label="Day 20: 100% operational" title="Day 20: 100% operational" aria-label="Day 20: 100% operational"></button>
    <button type="button" class="dui-uptime-bar" data-tone="up" data-label="Day 21: 100% operational" title="Day 21: 100% operational" aria-label="Day 21: 100% operational"></button>
    <button type="button" class="dui-uptime-bar" data-tone="up" data-label="Day 22: 100% operational" title="Day 22: 100% operational" aria-label="Day 22: 100% operational"></button>
    <button type="button" class="dui-uptime-bar" data-tone="nodata" data-label="Day 23: No telemetry recorded" title="Day 23: No telemetry recorded" aria-label="Day 23: No telemetry recorded"></button>
    <button type="button" class="dui-uptime-bar" data-tone="up" data-label="Day 24: 100% operational" title="Day 24: 100% operational" aria-label="Day 24: 100% operational"></button>
    <button type="button" class="dui-uptime-bar" data-tone="up" data-label="Day 25: 100% operational" title="Day 25: 100% operational" aria-label="Day 25: 100% operational"></button>
    <button type="button" class="dui-uptime-bar" data-tone="up" data-label="Day 26: 100% operational" title="Day 26: 100% operational" aria-label="Day 26: 100% operational"></button>
    <button type="button" class="dui-uptime-bar" data-tone="up" data-label="Day 27: 100% operational" title="Day 27: 100% operational" aria-label="Day 27: 100% operational"></button>
    <button type="button" class="dui-uptime-bar" data-tone="degraded" data-label="Day 28: Elevated latency (14m)" title="Day 28: Elevated latency (14m)" aria-label="Day 28: Elevated latency (14m)"></button>
    <button type="button" class="dui-uptime-bar" data-tone="up" data-label="Day 29: 100% operational" title="Day 29: 100% operational" aria-label="Day 29: 100% operational"></button>
    <button type="button" class="dui-uptime-bar" data-tone="up" data-label="Day 30: 100% operational" title="Day 30: 100% operational" aria-label="Day 30: 100% operational"></button>
  </div>
  <div class="dui-uptime-foot">
    <span>30 days ago</span>
    <span class="dui-uptime-tip" aria-live="polite">Hover or focus a day to inspect</span>
    <span>Today</span>
  </div>
</div>
```

```js
import { bindUptimeBars } from "damn-ui";

// Optional: updates .dui-uptime-tip on hover, focus, or click.
// Static bars still expose native title/aria-label without JS.
bindUptimeBars();
```

### Incident Timeline

Vertical event rail with start, returned, recovered, and pulsing live states. Pure CSS.

```html
<ol class="dui-timeline">
  <li class="dui-timeline-item" data-kind="live">
    <time class="dui-timeline-time">14:42 UTC · Now</time>
    <h3 class="dui-timeline-title">Monitoring recovery</h3>
    <p class="dui-timeline-body">Error rates returned to baseline across all edge nodes. Observing traffic before closing.</p>
  </li>
  <li class="dui-timeline-item" data-kind="returned">
    <time class="dui-timeline-time">14:19 UTC</time>
    <h3 class="dui-timeline-title">Partial mitigation deployed</h3>
    <p class="dui-timeline-body">Traffic shifted away from the degraded upstream cluster; p95 latency dropped below 90 ms.</p>
  </li>
  <li class="dui-timeline-item" data-kind="start">
    <time class="dui-timeline-time">14:05 UTC</time>
    <h3 class="dui-timeline-title">Elevated 502 responses</h3>
    <p class="dui-timeline-body">Automated probes detected connection resets on US-East ingress workers.</p>
  </li>
  <li class="dui-timeline-item" data-kind="recovered">
    <time class="dui-timeline-time">Yesterday · 22:10 UTC</time>
    <h3 class="dui-timeline-title">Scheduled maintenance completed</h3>
    <p class="dui-timeline-body">Database replica failover finished with zero dropped requests.</p>
  </li>
</ol>
```

### Speed-Test Gauge

Optional module (damn-ui/extras): static SVG 270° arc gauge with a small setGaugeValue() helper. Works statically without JS.

```html
<div class="dui-gauge" id="demo-gauge" role="meter" aria-label="Throughput" aria-valuemin="0" aria-valuemax="1000" aria-valuenow="312">
  <svg viewBox="0 0 320 270" class="dui-gauge-svg" role="img" aria-label="312 Mbps">
    <path d="M 72.32 247.68 A 124 124 0 1 1 247.68 247.68" class="dui-gauge-track" />
    <path d="M 72.32 247.68 A 124 124 0 1 1 247.68 247.68" class="dui-gauge-fill" stroke-dasharray="584.3" stroke-dashoffset="128.0" data-len="584.3" />
      <line x1="83.6" y1="236.4" x2="76.6" y2="243.4" class="dui-gauge-tick" />
      <text x="93.5" y="230.0" class="dui-gauge-label">0</text>
      <line x1="54.1" y1="181.1" x2="44.3" y2="183.0" class="dui-gauge-tick" />
      <text x="67.8" y="181.8" class="dui-gauge-label">5</text>
      <line x1="60.2" y1="118.7" x2="51.0" y2="114.8" class="dui-gauge-tick" />
      <text x="73.2" y="127.5" class="dui-gauge-label">10</text>
      <line x1="100.0" y1="70.2" x2="94.4" y2="61.9" class="dui-gauge-tick" />
      <text x="107.8" y="85.3" class="dui-gauge-label">25</text>
      <line x1="160.0" y1="52.0" x2="160.0" y2="42.0" class="dui-gauge-tick" />
      <text x="160.0" y="69.5" class="dui-gauge-label">50</text>
      <line x1="220.0" y1="70.2" x2="225.6" y2="61.9" class="dui-gauge-tick" />
      <text x="212.2" y="85.3" class="dui-gauge-label">100</text>
      <line x1="259.8" y1="118.7" x2="269.0" y2="114.8" class="dui-gauge-tick" />
      <text x="246.8" y="127.5" class="dui-gauge-label">250</text>
      <line x1="265.9" y1="181.1" x2="275.7" y2="183.0" class="dui-gauge-tick" />
      <text x="252.2" y="181.8" class="dui-gauge-label">500</text>
      <line x1="236.4" y1="236.4" x2="243.4" y2="243.4" class="dui-gauge-tick" />
      <text x="226.5" y="230.0" class="dui-gauge-label">1000</text>
    <g class="dui-gauge-needle" style="transform:rotate(345.9deg)">
      <line x1="160" y1="160" x2="262" y2="160" />
      <circle cx="160" cy="160" r="7" />
    </g>
    <text x="160" y="232" class="dui-gauge-value">312</text>
    <text x="160" y="252" class="dui-gauge-unit">Mbps</text>
  </svg>
</div>
```

```js
import { setGaugeValue } from "damn-ui/extras/gauge";
// Load dist/damn-ui-extras.min.css alongside dist/damn-ui.min.css

const el = document.getElementById("demo-gauge");
setGaugeValue(el, 840, { unit: "Mbps" });
```

### Horizontal Bar List

CSS-only ranked horizontal bar list driven by --dui-bar-pct and optional severity tones.

```html
<ol class="dui-bar-list">
  <li class="dui-bar-row">
    <div class="dui-bar-head">
      <span class="dui-bar-label">California</span>
      <span class="dui-bar-val">1,420 · 100%</span>
    </div>
    <div class="dui-bar-track"><div class="dui-bar-fill" style="--dui-bar-pct: 100%" data-tone="bad"></div></div>
  </li>
  <li class="dui-bar-row">
    <div class="dui-bar-head">
      <span class="dui-bar-label">Texas</span>
      <span class="dui-bar-val">1,085 · 76%</span>
    </div>
    <div class="dui-bar-track"><div class="dui-bar-fill" style="--dui-bar-pct: 76%" data-tone="warn"></div></div>
  </li>
  <li class="dui-bar-row">
    <div class="dui-bar-head">
      <span class="dui-bar-label">New York</span>
      <span class="dui-bar-val">790 · 56%</span>
    </div>
    <div class="dui-bar-track"><div class="dui-bar-fill" style="--dui-bar-pct: 56%"></div></div>
  </li>
  <li class="dui-bar-row">
    <div class="dui-bar-head">
      <span class="dui-bar-label">Florida</span>
      <span class="dui-bar-val">412 · 29%</span>
    </div>
    <div class="dui-bar-track"><div class="dui-bar-fill" style="--dui-bar-pct: 29%" data-tone="good"></div></div>
  </li>
</ol>
```

### US Tile Map

Optional module (damn-ui/extras): 12×8 CSS Grid US cartogram with 6 intensity levels and legend. Zero map libraries.

```html
<div id="us-map" class="dui-tilemap"></div>
```

```js
import { renderTileMap } from "damn-ui/extras/tilemap";
// Load dist/damn-ui-extras.min.css alongside dist/damn-ui.min.css

renderTileMap(document.getElementById("us-map"), {
  CA: { level: 5, label: "Surge" },
  TX: { level: 5, label: "Surge" },
  NY: { level: 5, label: "Surge" },
  FL: { level: 5, label: "Surge" },
  IL: 4, PA: 4, GA: 4, WA: 3, CO: 3, NC: 3
});
```

### Choice Chips

Accessible 44px toggle chips supporting single or multi-select via aria-pressed and bindChips().

```html
<fieldset class="dui-chips" data-dui-chips="multi">
  <legend>What is affected?</legend>
  <button type="button" class="dui-chip" data-value="login" aria-pressed="true">Login</button>
  <button type="button" class="dui-chip" data-value="api" aria-pressed="true">API</button>
  <button type="button" class="dui-chip" data-value="checkout" aria-pressed="false">Checkout</button>
  <button type="button" class="dui-chip" data-value="mobile" aria-pressed="false">Mobile App</button>
  <button type="button" class="dui-chip" data-value="dashboard" aria-pressed="false">Dashboard</button>
</fieldset>
```

```js
import { bindChips } from "damn-ui";

bindChips();
document.addEventListener("dui:chips-change", (e) => {
  console.log("Selected:", e.detail.values);
});
```

### Consent Banner

Fixed bottom consent card with Allow all, Essential only, and privacy link. Optional bindConsent() saves choice to localStorage.

```html
<section class="dui-consent" data-dui-consent-banner data-storage-key="site-consent" role="dialog" aria-label="Cookie preferences" hidden>
  <p class="dui-consent-text">We use essential storage to keep the site working, plus optional diagnostics to improve reliability.</p>
  <div class="dui-consent-actions">
    <button type="button" class="dui-btn dui-btn-sm dui-btn-solid" data-dui-consent="all">Allow all</button>
    <button type="button" class="dui-btn dui-btn-sm dui-btn-ghost" data-dui-consent="essential">Essential only</button>
    <a class="dui-consent-link" href="/privacy#choices">Privacy choices</a>
  </div>
</section>
```

```js
import { bindConsent } from "damn-ui";

bindConsent(document, {
  storageKey: "site-consent",
  onChoice(choice) {
    console.log("Consent choice:", choice);
  }
});
```

### Comment Thread

Optional module (damn-ui/extras): comment composer, entries, official reply callout, report link, and Older pagination. No backend assumptions.

```html
<section class="dui-comments" data-dui-comments aria-label="Status discussion">
  <form class="dui-comment-form">
    <label class="dui-label" for="dui-comment-input">Add a report</label>
    <textarea class="dui-textarea" id="dui-comment-input" rows="3" placeholder="Share what you are seeing and your region..."></textarea>
    <div class="dui-comment-form-foot">
      <span class="dui-comment-status" role="status" aria-live="polite"></span>
      <button type="submit" class="dui-btn dui-btn-sm dui-btn-solid">Post comment</button>
    </div>
  </form>
  <ol class="dui-comment-list">
    <li class="dui-comment-entry" data-comment-id="c-102">
      <div class="dui-comment-meta">
        <span class="dui-comment-author">Alex R.</span>
        <time class="dui-comment-time">4 min ago · Chicago</time>
      </div>
      <p class="dui-comment-body">API requests are timing out on the v2 webhook endpoint since 14:05 UTC.</p>
      <div class="dui-comment-official">
        <span class="dui-comment-official-badge">Official reply</span>
        <div class="dui-comment-meta">
          <span class="dui-comment-author">Operations Team</span>
          <time class="dui-comment-time">2 min ago</time>
        </div>
        <p class="dui-comment-body">Confirmed — traffic has been rerouted off the affected ingress pool. Retries should succeed now.</p>
      </div>
      <div class="dui-comment-foot">
        <button type="button" class="dui-comment-report">Report</button>
      </div>
    </li>
    <li class="dui-comment-entry" data-comment-id="c-101">
      <div class="dui-comment-meta">
        <span class="dui-comment-author">Jordan M.</span>
        <time class="dui-comment-time">12 min ago · Dallas</time>
      </div>
      <p class="dui-comment-body">Seeing intermittent 502s when loading account settings on mobile.</p>
      <div class="dui-comment-foot">
        <button type="button" class="dui-comment-report">Report</button>
      </div>
    </li>
  </ol>
  <button type="button" class="dui-btn dui-btn-sm dui-btn-ghost dui-comments-more">Older comments</button>
</section>
```

```js
import { bindComments } from "damn-ui/extras/comments";
// Load dist/damn-ui-extras.min.css alongside dist/damn-ui.min.css

bindComments(document, {
  async onSubmit(text, form) {
    // Wire to your own endpoint here
    console.log("Submit:", text);
    form.reset();
  },
  onReport(id) {
    console.log("Report comment:", id);
  },
  onLoadMore(btn) {
    btn.disabled = true;
  }
});
```

<!-- dui-examples:end -->

## License

MIT © 2026 Thomas Myers
