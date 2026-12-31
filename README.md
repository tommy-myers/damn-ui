# Damn UI

A dark, cinematic, high-contrast UI framework with aerospace condensed typography, status telemetry components, two theme presets (`outage` and `caller`), SVG liquid-glass panels, animated backgrounds, and a zero-dependency TypeScript motion engine (springs, FLIP layout, NumberFlow-style rolling digits, split-text reveals, drag-to-reorder).

- **Framework-agnostic & dependency-free**: Pure CSS custom properties, SVG filters, and vanilla TypeScript/WAAPI. Works with plain HTML, Hono/JSX, React, Vue, Svelte, Astro, or server-rendered pages.
- **Compact & 60fps**: **9.06 KB** CSS + **7.43 KB** JS minified and gzipped (**16.49 KB** total). Transform, opacity, and clip-path only.
- **Accessible**: High-contrast dark surfaces, visible focus rings, 44px tap targets, native `<dialog>` modals, ARIA tabs/switches, keyboard-accessible card reordering, and strict `prefers-reduced-motion: reduce` support everywhere.

## Live Demo

- **Primary (Cloudflare Pages):** https://ui.damnisitdown.com/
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

## License

MIT © 2026 Thomas Myers
