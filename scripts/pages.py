#!/usr/bin/env python3
"""Generate the multi-page damn-ui demo: landing, docs home, component docs, examples gallery.
Previews come from demo/source.html. Code viewers come from examples/snippets.json via scripts/examples.mjs output in demo/source.html.
"""
from pathlib import Path
import html
import json
import re

ROOT = Path(__file__).resolve().parent.parent
SRC = (ROOT / "demo/source.html").read_text()
SITE = "https://damnui.dev"

def between(start, end, src=SRC):
    a = src.find(start)
    b = src.find(end, a)
    if a < 0 or b < 0:
        raise SystemExit(f"missing slice {start!r} .. {end!r}")
    return src[a:b]


def strip_demo_section_head(preview):
    """Drop the old demo section header (eyebrow, h2, description) from a docs preview.
    Keep controls that lived in that header, such as Simulate Live Tick.
    """
    start = preview.find('<div class="dui-section-head"')
    if start < 0 or start > 400:
        return preview
    i = preview.find('>', start) + 1
    depth = 1
    while i < len(preview) and depth:
        nxt_open = preview.find('<div', i)
        nxt_close = preview.find('</div>', i)
        if nxt_close < 0:
            return preview
        if nxt_open != -1 and nxt_open < nxt_close:
            depth += 1
            i = nxt_open + 4
        else:
            depth -= 1
            i = nxt_close + len('</div>')
    head = preview[start:i]
    if '<h2' not in head:
        return preview
    controls = []
    # Keep buttons and button groups that were siblings of the title block.
    import re
    for m in re.finditer(r'<div class="dui-actions">[\s\S]*?</div>|<button\b[\s\S]*?</button>', head):
        controls.append(m.group(0).strip())
    replacement = ''
    if controls:
        replacement = '<div class="dui-docs-preview-controls">\n' + '\n'.join(controls) + '\n</div>\n'
    return preview[:start] + replacement + preview[i:]

VIEWERS = (ROOT / "examples/viewers.html").read_text()

def code(id_):
    start = f"<!-- dui-code:{id_} -->"
    end = f"<!-- /dui-code:{id_} -->"
    a = VIEWERS.find(start)
    b = VIEWERS.find(end, a)
    if a < 0 or b < 0:
        raise SystemExit(f"missing viewer {id_}")
    return VIEWERS[a:b + len(end)]

STYLE = re.search(r"<style>(.*?)</style>", SRC, re.S).group(1)

HERO = between('    <section class="dui-hero dui-bg-aurora" id="top">', "<!-- dui-slot:setup -->") + "    </section>\n"
SHOWCASE = between('      <section id="showcase">', '      <div class="dui-section-head" id="stats"')
STATS = between('      <div class="dui-section-head" id="stats"', "<!-- dui-slot:stats -->")
VERDICT = between('      <section id="verdict">', "<!-- dui-slot:verdict -->")
INCIDENTS = between('      <section id="incidents">', "<!-- dui-slot:incidents -->")
SORTABLE_ALL = between('      <section id="sortable">', "<!-- dui-slot:sortable -->")
SORTABLE = SORTABLE_ALL + "      </section>\n"
STATUS_CARD = between('        <div class="dui-card" id="status"', "      </section>\n\n<!-- dui-slot:status -->")
STATUS = '      <section id="status">\n' + STATUS_CARD + '      </section>\n'
CHARTS = between('      <section id="telemetry">', "<!-- dui-slot:charts -->") + '      </section>\n'

TABS = between('        <div id="tabs"', "<!-- dui-slot:tabs -->")
MOTION = between('      <section id="motion">', "<!-- dui-slot:forms -->")
forms_at = MOTION.find('          <div class="dui-card dui-stack" id="forms"')
if forms_at < 0:
    raise SystemExit('forms card missing')
CONTROLS = MOTION[:forms_at] + '        </div>\n      </section>\n'
end_forms = MOTION.find("        </div>\n      </section>", forms_at)
FORMS = "      <section id=\"forms\">\n" + MOTION[forms_at:end_forms] + "      </section>\n"

MODAL = between('  <dialog class="dui-modal"', "  <footer")

PAGES = [
    {"slug": "menu", "group": "Navigation", "title": "Drop Menu", "desc": "Responsive drop menu, overflow dropdown and sliding segmented control. Opens with the native popover, so it works without JavaScript.", "preview": "", "codes": ["menu"]},
    {"slug": "hero", "group": "Navigation", "title": "Hero, Search & Liquid Glass", "desc": "Full-bleed aurora hero, search field, install bar and liquid-glass panel.", "preview": HERO, "codes": ["hero"]},
    {"slug": "stats", "group": "Telemetry", "title": "Rolling Stats", "desc": "Per-digit rolling counters for live stats, with aligned prefixes and suffixes.", "preview": STATS, "codes": ["stats"]},
    {"slug": "verdict", "group": "Telemetry", "title": "Status Verdict", "desc": "A verdict block with the live radar sweep, status stamp and signal tiles.", "preview": VERDICT, "codes": ["verdict"]},
    {"slug": "incidents", "group": "Telemetry", "title": "Incident Lists", "desc": "Hairline telemetry lists with status-colored and pulsing live markers.", "preview": INCIDENTS, "codes": ["incidents"]},
    {"slug": "sortable", "group": "Telemetry", "title": "Sortable Cards", "desc": "Drag-to-reorder cards with FLIP spring gliding and keyboard reordering.", "preview": SORTABLE, "codes": ["sortable"]},
    {"slug": "status", "group": "Telemetry", "title": "Stamps & Pills", "desc": "Status stamps, pills and the pulsing live dot.", "preview": STATUS, "codes": ["status"]},
    {"slug": "charts", "group": "Data Display", "title": "Charts & Sparklines", "desc": "Pure CSS and SVG bar sparklines and line charts.", "preview": CHARTS, "codes": ["charts"]},
    {"slug": "tabs", "group": "Data Display", "title": "Tabs, Tables & Skeletons", "desc": "Accessible tabs, data tables and loading skeletons.", "preview": TABS, "codes": ["tabs"]},
    {"slug": "controls", "group": "Controls", "title": "Buttons & Feedback", "desc": "Spring-pressed buttons, stateful morphs, copy, progress, toasts and the native dialog modal.", "preview": CONTROLS, "codes": ["controls"], "modal": True},
    {"slug": "forms", "group": "Controls", "title": "Switches & Inputs", "desc": "Bouncy switches, underline inputs and banners.", "preview": FORMS, "codes": ["forms"]},
    {"slug": "directory", "group": "Data Display", "title": "Directory Rows", "desc": "Directory and feed rows with a mark, name, metric and status.", "preview": "", "codes": []},
    {"slug": "footer", "group": "Navigation", "title": "Footer", "desc": "Site footer with link columns.", "preview": "", "codes": []},
    {"slug": "content", "group": "Content", "title": "FAQ & Pricing", "desc": "Native <details> FAQ accordion and auto-fit pricing tier cards. Pure CSS.", "preview": "", "codes": []},
    {"slug": "monitoring", "group": "Telemetry", "title": "Uptime, Timeline & Gauge", "desc": "Daily uptime history bars, incident timeline with pulsing live marker, and SVG speed-test gauge.", "preview": "", "codes": [], "extras": True},
    {"slug": "data", "group": "Data Display", "title": "Bar List & US Tile Map", "desc": "Ranked horizontal bar lists and a 12x8 CSS Grid US cartogram with zero map libraries.", "preview": "", "codes": [], "extras": True},
    {"slug": "community", "group": "Controls", "title": "Chips, Consent & Comments", "desc": "Accessible choice chips, generic consent banner, and comment thread with official replies.", "preview": "", "codes": [], "extras": True},
]

SNIPPETS = {e["id"]: e for e in json.loads((ROOT / "examples/snippets.json").read_text())}

def snippet_preview(id_, rename=None):
    html_src = SNIPPETS[id_]["html"]
    if rename:
        for a, b in rename.items():
            html_src = html_src.replace(a, b)
    if id_ == "footer":
        html_src = html_src.replace("<footer", "<div", 1).replace("</footer>", "</div>", 1)
    return html_src

for p in PAGES:
    if p["slug"] == "menu":
        p["preview"] = snippet_preview("menu", {"dui-nav-panel": "dui-menu-preview-panel"})
    elif p["slug"] in ("directory", "footer"):
        p["preview"] = snippet_preview(p["slug"])

def prefix_for(depth):
    return "./" if depth == 0 else "../" * depth

def header(prefix, current):
    def cur(name):
        return ' aria-current="page"' if current == name else ""
    comps = "\n".join(
        f'                <a href="{prefix}docs/{p["slug"]}/" role="menuitem">{html.escape(p["title"])}</a>'
        for p in PAGES
    )
    return f'''  <header class="dui-header dui-header-slim">
    <div class="dui-header-inner">
      <a class="dui-brand" href="{prefix}">
        <p class="dui-brand-name">Damn UI</p>
      </a>
      <div class="dui-menu" data-dui-menu>
        <button type="button" class="dui-menu-toggle" popovertarget="dui-nav-panel" aria-controls="dui-nav-panel" aria-expanded="false" aria-label="Toggle navigation menu">
          <span class="dui-menu-bars" aria-hidden="true"><span></span><span></span><span></span></span>
        </button>
        <div id="dui-nav-panel" class="dui-menu-panel" popover>
          <nav class="dui-menu-nav" aria-label="Primary">
            <a href="{prefix}docs/"{cur("docs")}>Docs</a>
            <a href="{prefix}examples/"{cur("examples")}>Examples</a>
            <a href="https://github.com/tommy-myers/damn-ui" target="_blank" rel="noopener">GitHub</a>
            <details class="dui-dropdown dui-menu-components" data-dui-dropdown>
              <summary class="dui-dropdown-toggle">Components <span class="dui-dropdown-caret" aria-hidden="true">▾</span></summary>
              <div class="dui-dropdown-panel" role="menu">
                <a href="{prefix}docs/" role="menuitem">Getting Started</a>
{comps}
              </div>
            </details>
          </nav>
          <div class="dui-menu-actions">
            <div class="dui-segmented" role="group" aria-label="Theme preset" data-dui-segmented>
              <span class="dui-segmented-indicator" aria-hidden="true"></span>
              <button type="button" class="dui-segmented-btn" data-set-theme="outage" aria-pressed="true">Outage</button>
              <button type="button" class="dui-segmented-btn" data-set-theme="caller" aria-pressed="false">Caller</button>
            </div>
          </div>
          <div class="dui-menu-footer">
            <span>DAMN UI · V0.1.0 · MIT</span>
            <a href="https://github.com/tommy-myers/damn-ui" target="_blank" rel="noopener">GitHub ↗</a>
          </div>
        </div>
      </div>
    </div>
  </header>'''

def sidebar(prefix, active):
    groups = [("Get Started", [("docs/", "Getting Started", "docs")])]
    order = []
    for p in PAGES:
        if p["group"] not in order:
            order.append(p["group"])
    for g in order:
        groups.append((g, [(f'docs/{p["slug"]}/', p["title"], p["slug"]) for p in PAGES if p["group"] == g]))
    out = ['        <nav class="dui-sidenav" data-dui-sidenav aria-label="Components">']
    for g, items in groups:
        out.append(f'          <p class="dui-sidenav-group">{html.escape(g)}</p>')
        for href, label, key in items:
            cur = ' aria-current="page"' if key == active else ""
            out.append(f'          <a href="{prefix}{href}"{cur}>{html.escape(label)}</a>')
    out.append("        </nav>")
    return "\n".join(out)

def footer(prefix):
    return f'''  <footer class="dui-footer">
    <div class="dui-wrap">
      <div class="dui-footer-cols">
        <div>
          <h3>Damn UI</h3>
          <ul>
            <li><a href="{prefix}">Home</a></li>
            <li><a href="{prefix}docs/">Docs</a></li>
            <li><a href="{prefix}examples/">Examples</a></li>
          </ul>
        </div>
        <div>
          <h3>Presets</h3>
          <ul>
            <li><a href="?theme=outage">Outage Preset</a></li>
            <li><a href="?theme=caller">Caller Preset</a></li>
          </ul>
        </div>
        <div>
          <h3>Source</h3>
          <ul>
            <li><a href="https://github.com/tommy-myers/damn-ui">GitHub</a></li>
            <li><a href="https://www.npmjs.com/package/damn-ui">npm</a></li>
          </ul>
        </div>
        <div>
          <h3>License</h3>
          <ul>
            <li>MIT License</li>
            <li>Zero Dependencies</li>
            <li>Reduced-Motion Safe</li>
          </ul>
        </div>
      </div>
      <p style="margin:28px 0 0;padding-top:18px;border-top:1px solid var(--dui-line);color:var(--dui-muted);font-size:0.75rem;letter-spacing:0.14em;text-transform:uppercase;">
        Built by the team behind <a href="https://damnisitdown.com" target="_blank" rel="noopener" style="color:var(--dui-ink);">Damn Is It Down</a>.
      </p>
    </div>
  </footer>'''

def shell(prefix, depth, path, title, desc, body, current, extra="", extras=False):
    canon = SITE + path
    return f'''<!doctype html>
<html lang="en" data-theme="outage">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>{html.escape(title)}</title>
  <meta name="description" content="{html.escape(desc)}" />
  <link rel="canonical" href="{canon}" />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="Damn UI" />
  <meta property="og:title" content="{html.escape(title)}" />
  <meta property="og:description" content="{html.escape(desc)}" />
  <meta property="og:url" content="{canon}" />
  <meta name="twitter:card" content="summary" />
  <meta name="twitter:title" content="{html.escape(title)}" />
  <meta name="twitter:description" content="{html.escape(desc)}" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@500;600;700&family=Barlow:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="{prefix}dist/damn-ui.min.css" />
  {(f'<link rel="stylesheet" href="{prefix}dist/damn-ui-extras.min.css" />' if extras else "")}
  <link rel="stylesheet" href="{prefix}demo/demo.css" />
  <script>try{{var t=localStorage.getItem("dui-demo-theme");var q=new URLSearchParams(location.search).get("theme");if(q==="caller"||q==="outage")t=q;if(t==="caller")document.documentElement.dataset.theme="caller";}}catch(e){{}}</script>
</head>
<body class="dui-bg-grain">
  <a class="dui-skip" href="#main">Skip to content</a>
{header(prefix, current)}
{body}
{extra}
{footer(prefix)}
  <script src="{prefix}dist/damn-ui.iife.min.js" defer></script>
  {(f'<script src="{prefix}dist/damn-ui-extras.iife.min.js" defer></script>' if extras else "")}
  <script src="{prefix}demo/demo.js" defer></script>
</body>
</html>
'''

def docs_layout(prefix, active, main, toc):
    return f'''  <main id="main" class="dui-docs">
      <aside class="dui-docs-side">
{sidebar(prefix, active)}
      </aside>
      <div class="dui-docs-main">
{main}
      </div>
      <aside class="dui-toc" aria-label="On this page">
        <p class="dui-toc-title">On This Page</p>
{toc}
      </aside>
  </main>'''

def write(path, text):
    dest = ROOT / path
    dest.parent.mkdir(parents=True, exist_ok=True)
    dest.write_text(text)

# demo css
demo_css = STYLE + '''
.dui-props { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; margin-top: 28px; }
.dui-prop { border-top: 1px solid var(--dui-line); padding-top: 14px; }
.dui-prop h2 { font-size: 1.4rem; margin: 0 0 6px; }
.dui-prop p { margin: 0; color: var(--dui-muted); }
.dui-feature-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 220px), 1fr)); gap: 14px; }
.dui-feature-card { display: flex; flex-direction: column; gap: 8px; padding: 18px; border: var(--dui-border) solid var(--dui-line); background: var(--dui-surface); text-decoration: none; color: inherit; min-height: 120px; }
.dui-feature-card:hover { border-color: var(--dui-line-strong); }
.dui-feature-card strong { font-family: var(--dui-display); text-transform: uppercase; letter-spacing: 0.06em; font-size: 1.35rem; }
.dui-feature-card span { color: var(--dui-muted); font-size: 0.92rem; }
.dui-install-cta { margin: 48px 0 24px; padding: 28px; border: var(--dui-border) solid var(--dui-line); background: var(--dui-surface); }
@media (max-width: 800px) { .dui-props { grid-template-columns: 1fr; } }
.dui-doc-component { margin-top: 40px; scroll-margin-top: 80px; }
.dui-doc-component > h2 { margin: 0 0 6px; font-family: var(--dui-display); font-weight: 700; letter-spacing: 0.04em; text-transform: uppercase; font-size: clamp(1.6rem, 3vw, 2.2rem); line-height: 1; }
.dui-doc-component > .dui-docs-desc { margin: 0; }
/* Keep inline code in a description on one line, so a name like `--r` never breaks after a hyphen. */
.dui-docs-desc code { white-space: nowrap; }
.dui-doc-component .dui-docs-preview { margin-top: 16px; padding: 18px; border: var(--dui-border) solid var(--dui-line); background: var(--dui-surface); min-width: 0; overflow-x: auto; }
.dui-doc-component .dui-code { margin-top: 16px; }
.dui-example-link { display: inline-block; margin-top: 8px; font-family: var(--dui-mono); font-size: 0.78rem; letter-spacing: 0.08em; text-transform: uppercase; }
.dui-examples-list { display: grid; grid-template-columns: minmax(0, 1fr); gap: 8px; }
'''
(ROOT / "demo/demo.css").write_text(demo_css)

# landing
feature_cards = "\n".join(
    f'          <a class="dui-feature-card" href="./docs/{p["slug"]}/">{html.escape(p["title"])}<span>{html.escape(p["desc"])}</span></a>'
    for p in PAGES[:6]
)
landing_body = f'''  <main id="main">
{HERO}
    <div class="dui-wrap">
      <section aria-labelledby="why-heading">
        <div class="dui-section-head" data-dui-reveal>
          <div>
            <p class="dui-kicker">Why damn-ui</p>
            <h2 id="why-heading">Built for live interfaces</h2>
          </div>
        </div>
        <div class="dui-props">
          <div class="dui-prop"><h2>Zero dependencies</h2><p>Plain CSS and a small motion runtime. No framework lock-in.</p></div>
          <div class="dui-prop"><h2>Two themes</h2><p>Outage and caller presets, plus compact and comfort density.</p></div>
          <div class="dui-prop"><h2>Works without JS</h2><p>Menus use native popover and details. Content stays visible for crawlers.</p></div>
        </div>
      </section>
      <section aria-labelledby="features-heading">
        <div class="dui-section-head" data-dui-reveal>
          <div>
            <p class="dui-kicker">Components</p>
            <h2 id="features-heading">Feature showcase</h2>
          </div>
          <a class="dui-btn dui-btn-sm dui-btn-ghost" href="./docs/">Browse docs</a>
        </div>
        <div class="dui-feature-grid">
{feature_cards}
        </div>
      </section>
{SHOWCASE}
      <section class="dui-install-cta" aria-labelledby="install-heading">
        <p class="dui-kicker">Install</p>
        <h2 id="install-heading">Start with one command</h2>
        <div class="dui-install">
          <code>npm i damn-ui</code>
          <button type="button" class="dui-btn dui-btn-sm dui-btn-ghost" data-dui-copy="npm i damn-ui" data-dui-spring-press>Copy</button>
        </div>
        <div class="dui-actions" style="margin-top:16px;">
          <a class="dui-btn dui-btn-solid" href="./docs/">Read the docs</a>
          <a class="dui-btn dui-btn-ghost" href="./examples/">See examples</a>
        </div>
      </section>
    </div>
  </main>'''
write("index.html", shell("./", 0, "/", "Damn UI — Dark Cinematic Component & Motion Framework", "Framework-agnostic dark cinematic UI system with aerospace typography, spring physics, FLIP layout transitions, NumberFlow rolling counters, liquid glass, and zero dependencies.", landing_body, "home"))

# docs home
prefix = "../"
docs_main = f'''        <p class="dui-kicker">Docs</p>
        <h1>Getting Started</h1>
        <p class="dui-docs-desc">Install damn-ui from npm, a CDN, or vendored files, then set a theme and density.</p>
        <h2 id="install">Install</h2>
        <p>npm:</p>
        <pre class="dui-code-block" tabindex="0"><code>npm i damn-ui</code></pre>
        <p>CDN:</p>
        <pre class="dui-code-block" tabindex="0"><code>&lt;link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/damn-ui/dist/damn-ui.min.css" /&gt;
&lt;script src="https://cdn.jsdelivr.net/npm/damn-ui/dist/damn-ui.iife.min.js" defer&gt;&lt;/script&gt;</code></pre>
        <p>Vendored files: copy <code>dist/damn-ui.min.css</code> and <code>dist/damn-ui.iife.min.js</code> into your static assets.</p>
        <h2 id="setup">Setup</h2>
{code("setup").replace('class="dui-code"', 'class="dui-code is-code"', 1)}
        <h2 id="themes">Themes &amp; density</h2>
{code("themes").replace('class="dui-code"', 'class="dui-code is-code"', 1)}
'''
toc = '''        <a href="#install">Install</a>
        <a href="#setup">Setup</a>
        <a href="#themes">Themes &amp; density</a>'''
write("docs/index.html", shell(prefix, 1, "/docs/", "Getting Started — Damn UI Docs", "Install damn-ui from npm, a CDN, or vendored files, and set the outage or caller theme and density.", docs_layout(prefix, "docs", docs_main, toc), "docs"))

COMPONENTS = {}
for e in SNIPPETS.values():
    COMPONENTS.setdefault(e["page"], []).append(e)

def desc_html(text):
    # `backtick` spans in a snippet description become <code>, so class names
    # such as .dui-pie--donut keep their double hyphen (fonts can draw "--" as a dash).
    parts = html.escape(text).split("`")
    return "".join(p if i % 2 == 0 else f"<code>{p}</code>" for i, p in enumerate(parts))

def component_section(e, link=None):
    preview = e.get("preview") or e["html"]
    if e["id"] == "footer":
        preview = preview.replace("<footer", "<div", 1).replace("</footer>", "</div>", 1)
    parts = [
        f'        <section class="dui-doc-component" id="{e["id"]}" aria-labelledby="{e["id"]}-heading">',
        f'          <h2 id="{e["id"]}-heading">{html.escape(e["title"])}</h2>',
        f'          <p class="dui-docs-desc">{desc_html(e["desc"])}</p>',
        f'          <div class="dui-docs-preview" aria-label="{html.escape(e["title"])} preview">',
        preview,
        "          </div>",
        code(e["id"]),
    ]
    if link:
        parts.append(f'          <a class="dui-example-link" href="{link}">Open docs page</a>')
    parts.append("        </section>")
    return "\n".join(parts)

for p in PAGES:
    prefix = "../../"
    comps = COMPONENTS[p["slug"]]
    sections = "\n".join(component_section(e) for e in comps)
    main = f'''        <p class="dui-kicker">Docs / {html.escape(p["group"])}</p>
        <h1>{html.escape(p["title"])}</h1>
        <p class="dui-docs-desc">{html.escape(p["desc"])}</p>
{sections}'''
    toc = "\n".join(f'        <a href="#{e["id"]}">{html.escape(e["title"])}</a>' for e in comps)
    body = docs_layout(prefix, p["slug"], main, toc)
    write(f'docs/{p["slug"]}/index.html', shell(prefix, 2, f'/docs/{p["slug"]}/', f'{p["title"]} — Damn UI Docs', p["desc"], body, "docs", extras=bool(p.get("extras"))))

# examples gallery
prefix = "../"
sections = []
for e in SNIPPETS.values():
    if e["page"] == "docs":
        sections.append(f'''        <section class="dui-doc-component" id="{e["id"]}">
          <h2>{html.escape(e["title"])}</h2>
          <p class="dui-docs-desc">{desc_html(e["desc"])}</p>
{code(e["id"]).replace('class="dui-code"', 'class="dui-code is-code"', 1)}
          <a class="dui-example-link" href="../docs/">Open docs page</a>
        </section>''')
    else:
        sections.append(component_section(e, f'../docs/{e["page"]}/#{e["id"]}'))
ex_body = f'''  <main id="main" class="dui-wrap">
    <div class="dui-section-head">
      <div>
        <p class="dui-kicker">Examples</p>
        <h1>Example gallery</h1>
        <p class="dui-docs-desc">One section per component: what it is, a live preview, and copyable code for only that component.</p>
      </div>
    </div>
    <div class="dui-examples-list">
{chr(10).join(sections)}
    </div>
  </main>'''
write("examples/index.html", shell(prefix, 1, "/examples/", "Examples — Damn UI", "Gallery of damn-ui component examples with live previews and copyable code.", ex_body, "examples", extras=True))

urls = ["/", "/docs/", "/examples/"] + [f'/docs/{p["slug"]}/' for p in PAGES]
sitemap = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
for u in urls:
    sitemap.append(f"  <url><loc>{SITE}{u}</loc></url>")
sitemap.append("</urlset>\n")
(ROOT / "sitemap.xml").write_text("\n".join(sitemap))
def mark_code(path):
    dest = ROOT / path
    text = dest.read_text()
    text = text.replace('class="dui-code is-code"', 'class="dui-code is-code"')
    text = text.replace('data-dui-code-view="preview" aria-pressed="true"', 'data-dui-code-view="preview" aria-pressed="false"')
    text = text.replace('data-dui-code-view="code" aria-pressed="false"', 'data-dui-code-view="code" aria-pressed="true"')
    dest.write_text(text)

mark_code("docs/index.html")
print("generated", len(urls), "pages")
