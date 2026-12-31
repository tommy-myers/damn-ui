# Changelog

All notable changes to this project will be documented in this file.

## [Unreleased] - 2026-12-31

### Added
- Added copyable code examples for every showcased component on the demo and in the README, rendered from one source (`examples/snippets.json`) by `scripts/examples.mjs` during `npm run build`. The demo gets a new `.dui-code` viewer per section: Preview/Code and HTML/JS `.dui-segmented` toggles, a copy button using the existing `[data-dui-copy]` behavior, and build-time syntax highlighting with no library. The code is pre-rendered `<pre><code>`, so it stays readable and selectable with JavaScript off. Also added `examples/index.html`, a standalone page that loads the built `dist/` files. Why: Thomas asked for code examples on the UI site and on GitHub so developers can copy working markup and init calls for each component.

### Fixed
- Made the mobile `.dui-menu` panel fully opaque: its background is now solid `var(--dui-bg)` (with the subtle glow kept on top) instead of `rgba(0, 0, 0, 0.96)`, so page content such as hero headings and consent banners no longer shows faintly through the open menu. Also raised the specificity of the mobile menu row rules (`.dui-menu .dui-menu-nav ...`) and set `align-items: stretch`, so app styles like `.nav { align-items: center }` or `.nav a { font-size }` can no longer shrink, center, or narrow the big left-aligned display rows and their full-width dividers. Why: WebKit iPhone screenshots of DIID and DWII showed page content behind the open panel, and DIID menu links rendered small, centered, with short divider rules.
- Added content-hash cache-busters (`?v=<sha256[:8]>`) to the demo `index.html` stylesheet and script links, stamped automatically by `scripts/build.mjs` on every build. Why: Cloudflare Pages serves `dist/` with `max-age=14400`, so phones could keep a pre-menu CSS file for up to 4 hours while loading the new menu HTML, which made the opened mobile menu render unstyled on iOS Safari.
- Gate `[data-dui-reveal]` hidden state on `html.dui-js [data-dui-reveal]:not(.is-visible)` and mark already-in-viewport elements visible before adding `html.dui-js` in `reveal()`. Why: prevents crawlers, no-JS clients, and slow-JS connections from seeing scroll-reveal sections stuck at `opacity: 0` (SEO and accessibility fix, zero flash/CLS).

### Added
- Added responsive mobile drop menu (`.dui-menu`), overflow dropdown (`.dui-dropdown`), sliding segmented control (`.dui-segmented`), and install snippet bar (`.dui-install`), plus optional `bindMenus()` and `bindSegmented()` progressive-enhancement helpers wired into `init()`, and applied them to `index.html`. Why: replace the multi-row wrapping mobile header and overlapping install snippet on phones with a fast, CSS-first (native `popover` / `<details>`, works with JS disabled) single-row 60px header and full-screen animated drop menu.
- Added incident/outage list component (`.dui-list` / `.dui-incidents`) with status-colored markers (`data-status="down|degraded|up|official"`), pulsing live markers (`data-live="true"`, respecting `prefers-reduced-motion`), hairline dividers, stacked title/mono-uppercase meta/description layout, hover accents, and a live showcase in `index.html`. Why: replace plain bulleted outage lists on DIID and DWII with a crisp telemetry list primitive.
- Added "See It In Action" live showcase section to index.html (with optimized WebP homepage previews and normal followed links to [Damn Is It Down](https://damnisitdown.com) and [Damn Who Is It](https://damnwhoisit.com)), copied assets/ in the GitHub Pages workflow, and added a "Built with damn-ui" list to README.md. Why: showcase real production apps using both theme presets and drive organic brand discovery.
- Public demo hosting setup: canonical URL (`https://ui.damnisitdown.com/`), Open Graph & Twitter meta tags, "View on GitHub" links, `npm i damn-ui` copyable snippet, footer attribution, live demo links in `README.md`, and GitHub Pages Actions workflow (`.github/workflows/pages.yml`). Why: publish the interactive `damn-ui` demo on both Cloudflare Pages and GitHub Pages with clean canonical SEO.

### Changed
- Renamed repository, npm package, built dist artifacts, IIFE global (`DamnUI`), demo header/title, and documentation from `signal-ui` to `damn-ui` (keeping the `dui-` CSS prefix). Why: Thomas selected `damn-ui` as the official package and repository name.

## [0.1.0] - 2026-12-31

### Added
- Initial release of `signal-ui`, a framework-agnostic dark cinematic UI framework with zero runtime dependencies. Why: provide a reusable open-source design system and native WAAPI motion engine without coupling to any specific application.
- Design tokens in CSS (`src/css/tokens.css`) and JSON (`tokens/tokens.json`) with custom cubic-bezier easing presets, spring presets, two generic theme presets (`outage` and `caller`), and a high-legibility `comfort` density mode.
- Core CSS component library (`src/css/components.css`), animated backgrounds (`src/css/backgrounds.css`: aurora mesh, SVG film grain, live signal radar sweep), and liquid-glass panels (`src/css/glass.css`: SVG `feDisplacementMap` edge refraction with `backdrop-filter` fallback).
- Zero-dependency TypeScript motion engine (`src/motion/`): damped spring physics solver (`stiffness`, `damping`, `mass`), FLIP layout transitions, NumberFlow-style per-digit rolling counters, letter/word split-text blur reveals, drag-to-reorder cards with spring settle, bouncy ARIA switches, loading→success→error morphing buttons, copy-to-clipboard check morph, progress bar, scroll reveal, stagger, magnetic/glow hover, scramble/typewriter headings, and strict `prefers-reduced-motion` compliance.
- Static interactive demo and documentation page (`index.html`) showcasing all components, glass panels, backgrounds, and animations in both theme presets.
