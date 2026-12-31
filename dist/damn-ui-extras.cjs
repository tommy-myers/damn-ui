"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/extras/index.ts
var index_exports = {};
__export(index_exports, {
  DEFAULT_GAUGE_TICKS: () => DEFAULT_GAUGE_TICKS,
  US_TILES: () => US_TILES,
  bindComments: () => bindComments,
  bindGauges: () => bindGauges,
  gaugeFraction: () => gaugeFraction,
  initExtras: () => initExtras,
  renderTileMap: () => renderTileMap,
  setGaugeValue: () => setGaugeValue
});
module.exports = __toCommonJS(index_exports);

// src/extras/comments.ts
function bindComments(root = document, handlers = {}) {
  const cleanups = [];
  root.querySelectorAll("[data-dui-comments], .dui-comments").forEach((wrap) => {
    if (wrap.dataset.duiCommentsBound) return;
    wrap.dataset.duiCommentsBound = "1";
    const form = wrap.querySelector(".dui-comment-form");
    const list = wrap.querySelector(".dui-comment-list");
    const status = wrap.querySelector(".dui-comment-status");
    const onSubmit = async (e) => {
      e.preventDefault();
      if (!form) return;
      const textarea = form.querySelector("textarea");
      const text = (textarea?.value || "").trim();
      if (!text) {
        if (status) status.textContent = "Enter a comment first.";
        textarea?.focus();
        return;
      }
      if (handlers.onSubmit) {
        await handlers.onSubmit(text, form, wrap);
      } else if (list) {
        const li = document.createElement("li");
        li.className = "dui-comment-entry";
        li.dataset.commentId = "local-" + Date.now();
        const meta = document.createElement("div");
        meta.className = "dui-comment-meta";
        const author = document.createElement("span");
        author.className = "dui-comment-author";
        author.textContent = "You";
        const time = document.createElement("time");
        time.className = "dui-comment-time";
        time.textContent = "Just now";
        meta.append(author, time);
        const body = document.createElement("p");
        body.className = "dui-comment-body";
        body.textContent = text;
        li.append(meta, body);
        list.prepend(li);
        if (textarea) textarea.value = "";
        if (status) status.textContent = "Comment posted.";
      }
      wrap.dispatchEvent(new CustomEvent("dui:comment-submit", { bubbles: true, detail: { text } }));
    };
    const onClick = (e) => {
      const target = e.target;
      const reportBtn = target?.closest(".dui-comment-report");
      if (reportBtn && wrap.contains(reportBtn)) {
        const entry = reportBtn.closest(".dui-comment-entry");
        const id = entry?.dataset.commentId || "";
        if (handlers.onReport) {
          handlers.onReport(id, reportBtn, wrap);
        } else {
          reportBtn.textContent = "Reported";
          reportBtn.setAttribute("disabled", "");
        }
        wrap.dispatchEvent(new CustomEvent("dui:comment-report", { bubbles: true, detail: { id } }));
        return;
      }
      const moreBtn = target?.closest(".dui-comments-more");
      if (moreBtn && wrap.contains(moreBtn)) {
        if (handlers.onLoadMore) {
          handlers.onLoadMore(moreBtn, wrap);
        } else {
          moreBtn.textContent = "No older comments";
          moreBtn.disabled = true;
        }
        wrap.dispatchEvent(new CustomEvent("dui:comments-more", { bubbles: true }));
      }
    };
    form?.addEventListener("submit", onSubmit);
    wrap.addEventListener("click", onClick);
    cleanups.push(() => {
      form?.removeEventListener("submit", onSubmit);
      wrap.removeEventListener("click", onClick);
      delete wrap.dataset.duiCommentsBound;
    });
  });
  return () => cleanups.forEach((fn) => fn());
}

// src/extras/gauge.ts
var DEFAULT_GAUGE_TICKS = [0, 5, 10, 25, 50, 100, 250, 500, 1e3];
function gaugeFraction(value, ticks = DEFAULT_GAUGE_TICKS) {
  if (value <= ticks[0]) return 0;
  const last = ticks.length - 1;
  if (value >= ticks[last]) return 1;
  for (let i = 0; i < last; i++) {
    const a = ticks[i];
    const b = ticks[i + 1];
    if (value >= a && value <= b) {
      return (i + (value - a) / (b - a)) / last;
    }
  }
  return 0;
}
function setGaugeValue(el, value, options = {}) {
  const ticks = options.ticks ?? DEFAULT_GAUGE_TICKS;
  const startAngle = options.startAngle ?? 135;
  const sweep = options.sweep ?? 270;
  const frac = gaugeFraction(value, ticks);
  const fill = el.querySelector(".dui-gauge-fill");
  if (fill) {
    const len = Number(fill.dataset.len || fill.getAttribute("stroke-dasharray") || 584.3);
    fill.setAttribute("stroke-dashoffset", (len * (1 - frac)).toFixed(1));
  }
  const needle = el.querySelector(".dui-gauge-needle");
  if (needle) {
    const deg = startAngle + sweep * frac;
    needle.style.transform = "rotate(" + deg.toFixed(1) + "deg)";
  }
  const readout = el.querySelector(".dui-gauge-value");
  if (readout) {
    const decimals = options.decimals ?? (value < 10 && value % 1 !== 0 ? 1 : 0);
    readout.textContent = value.toFixed(decimals);
  }
  if (options.unit) {
    const unitEl = el.querySelector(".dui-gauge-unit");
    if (unitEl) unitEl.textContent = options.unit;
  }
  el.setAttribute("aria-valuenow", String(value));
}
function bindGauges(root = document) {
  const cleanups = [];
  root.querySelectorAll("[data-dui-gauge-controls]").forEach((wrap) => {
    if (wrap.dataset.duiGaugeBound) return;
    wrap.dataset.duiGaugeBound = "1";
    const onClick = (e) => {
      const btn = e.target?.closest("[data-dui-gauge-set]");
      if (!btn || !wrap.contains(btn)) return;
      const val = Number(btn.dataset.duiGaugeSet);
      const targetId = btn.dataset.duiGaugeTarget;
      const gauge = targetId ? document.getElementById(targetId) : wrap.querySelector(".dui-gauge");
      if (gauge && Number.isFinite(val)) {
        setGaugeValue(gauge, val);
      }
    };
    wrap.addEventListener("click", onClick);
    cleanups.push(() => {
      wrap.removeEventListener("click", onClick);
      delete wrap.dataset.duiGaugeBound;
    });
  });
  return () => cleanups.forEach((fn) => fn());
}

// src/extras/tilemap.ts
var US_TILES = [
  { abbr: "AK", name: "Alaska", x: 0, y: 0 },
  { abbr: "ME", name: "Maine", x: 11, y: 0 },
  { abbr: "WI", name: "Wisconsin", x: 6, y: 1 },
  { abbr: "VT", name: "Vermont", x: 10, y: 1 },
  { abbr: "NH", name: "New Hampshire", x: 11, y: 1 },
  { abbr: "WA", name: "Washington", x: 0, y: 2 },
  { abbr: "ID", name: "Idaho", x: 1, y: 2 },
  { abbr: "MT", name: "Montana", x: 2, y: 2 },
  { abbr: "ND", name: "North Dakota", x: 3, y: 2 },
  { abbr: "MN", name: "Minnesota", x: 4, y: 2 },
  { abbr: "IL", name: "Illinois", x: 5, y: 2 },
  { abbr: "MI", name: "Michigan", x: 6, y: 2 },
  { abbr: "NY", name: "New York", x: 8, y: 2 },
  { abbr: "MA", name: "Massachusetts", x: 9, y: 2 },
  { abbr: "OR", name: "Oregon", x: 0, y: 3 },
  { abbr: "NV", name: "Nevada", x: 1, y: 3 },
  { abbr: "WY", name: "Wyoming", x: 2, y: 3 },
  { abbr: "SD", name: "South Dakota", x: 3, y: 3 },
  { abbr: "IA", name: "Iowa", x: 4, y: 3 },
  { abbr: "IN", name: "Indiana", x: 5, y: 3 },
  { abbr: "OH", name: "Ohio", x: 6, y: 3 },
  { abbr: "PA", name: "Pennsylvania", x: 7, y: 3 },
  { abbr: "NJ", name: "New Jersey", x: 8, y: 3 },
  { abbr: "CT", name: "Connecticut", x: 9, y: 3 },
  { abbr: "RI", name: "Rhode Island", x: 10, y: 3 },
  { abbr: "CA", name: "California", x: 0, y: 4 },
  { abbr: "UT", name: "Utah", x: 1, y: 4 },
  { abbr: "CO", name: "Colorado", x: 2, y: 4 },
  { abbr: "NE", name: "Nebraska", x: 3, y: 4 },
  { abbr: "MO", name: "Missouri", x: 4, y: 4 },
  { abbr: "KY", name: "Kentucky", x: 5, y: 4 },
  { abbr: "WV", name: "West Virginia", x: 6, y: 4 },
  { abbr: "VA", name: "Virginia", x: 7, y: 4 },
  { abbr: "MD", name: "Maryland", x: 8, y: 4 },
  { abbr: "DE", name: "Delaware", x: 9, y: 4 },
  { abbr: "AZ", name: "Arizona", x: 1, y: 5 },
  { abbr: "NM", name: "New Mexico", x: 2, y: 5 },
  { abbr: "KS", name: "Kansas", x: 3, y: 5 },
  { abbr: "AR", name: "Arkansas", x: 4, y: 5 },
  { abbr: "TN", name: "Tennessee", x: 5, y: 5 },
  { abbr: "NC", name: "North Carolina", x: 7, y: 5 },
  { abbr: "DC", name: "Washington, DC", x: 8, y: 5 },
  { abbr: "OK", name: "Oklahoma", x: 3, y: 6 },
  { abbr: "LA", name: "Louisiana", x: 4, y: 6 },
  { abbr: "MS", name: "Mississippi", x: 5, y: 6 },
  { abbr: "AL", name: "Alabama", x: 6, y: 6 },
  { abbr: "GA", name: "Georgia", x: 7, y: 6 },
  { abbr: "SC", name: "South Carolina", x: 8, y: 6 },
  { abbr: "HI", name: "Hawaii", x: 0, y: 7 },
  { abbr: "TX", name: "Texas", x: 3, y: 7 },
  { abbr: "FL", name: "Florida", x: 7, y: 7 },
  { abbr: "PR", name: "Puerto Rico", x: 9, y: 7 }
];
var DEFAULT_LEGEND = ["Quiet", "Low", "Normal", "Elevated", "High", "Surge"];
function renderTileMap(container, data = {}, options = {}) {
  container.classList.add("dui-tilemap");
  container.replaceChildren();
  const grid = document.createElement("div");
  grid.className = "dui-tilemap-grid";
  grid.setAttribute("role", "group");
  grid.setAttribute("aria-label", "US regional activity tile map");
  for (const tile of US_TILES) {
    const raw = data[tile.abbr];
    const datum = typeof raw === "number" ? { level: Math.max(0, Math.min(5, Math.round(raw))) } : raw || { level: 0 };
    const el = document.createElement(datum.href ? "a" : "button");
    el.className = "dui-tile";
    el.style.setProperty("--x", String(tile.x));
    el.style.setProperty("--y", String(tile.y));
    el.dataset.state = tile.abbr;
    el.dataset.level = String(datum.level);
    el.textContent = tile.abbr;
    const title = datum.label ? tile.name + ": " + datum.label : tile.name + " (Level " + datum.level + ")";
    el.setAttribute("aria-label", title);
    el.title = title;
    if (el instanceof HTMLAnchorElement && datum.href) {
      el.href = datum.href;
    } else if (el instanceof HTMLButtonElement) {
      el.type = "button";
    }
    el.addEventListener("click", () => {
      options.onSelect?.(tile, datum);
      container.dispatchEvent(new CustomEvent("dui:tile-select", { bubbles: true, detail: { tile, datum } }));
    });
    grid.appendChild(el);
  }
  container.appendChild(grid);
  const labels = options.legend ?? DEFAULT_LEGEND;
  if (labels.length > 0) {
    const legend = document.createElement("div");
    legend.className = "dui-tilemap-legend";
    labels.forEach((lbl, idx) => {
      const span = document.createElement("span");
      span.className = "dui-tilemap-swatch";
      const sw = document.createElement("i");
      sw.dataset.level = String(idx);
      sw.setAttribute("aria-hidden", "true");
      span.append(sw, document.createTextNode(lbl));
      legend.appendChild(span);
    });
    container.appendChild(legend);
  }
}

// src/extras/index.ts
function initExtras(root = document) {
  const stopComments = bindComments(root);
  const stopGauges = bindGauges(root);
  return () => {
    stopComments();
    stopGauges();
  };
}
