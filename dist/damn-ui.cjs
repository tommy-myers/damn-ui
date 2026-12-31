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

// src/index.ts
var index_exports = {};
__export(index_exports, {
  EASING: () => EASING,
  NumberFlow: () => NumberFlow,
  SPRING_PRESETS: () => SPRING_PRESETS,
  animateSpringTransform: () => animateSpringTransform,
  attachGlow: () => attachGlow,
  attachMagnetic: () => attachMagnetic,
  bindChips: () => bindChips,
  bindConsent: () => bindConsent,
  bindCopyButtons: () => bindCopyButtons,
  bindMenus: () => bindMenus,
  bindModals: () => bindModals,
  bindNumberFlows: () => bindNumberFlows,
  bindSegmented: () => bindSegmented,
  bindSidenav: () => bindSidenav,
  bindSortable: () => bindSortable,
  bindSpringPress: () => bindSpringPress,
  bindSwitches: () => bindSwitches,
  bindTabs: () => bindTabs,
  bindUptimeBars: () => bindUptimeBars,
  captureLayout: () => captureLayout,
  countUp: () => countUp,
  createNumberFlow: () => createNumberFlow,
  ensureGlassFilter: () => ensureGlassFilter,
  flipLayout: () => flipLayout,
  init: () => init,
  observeCounters: () => observeCounters,
  observeSplitText: () => observeSplitText,
  playFlip: () => playFlip,
  prefersReducedMotion: () => prefersReducedMotion,
  reveal: () => reveal,
  scrambleText: () => scrambleText,
  setButtonState: () => setButtonState,
  setDensity: () => setDensity,
  setProgress: () => setProgress,
  setTheme: () => setTheme,
  showToast: () => showToast,
  solveSpring: () => solveSpring,
  splitText: () => splitText,
  stagger: () => stagger,
  transitionSection: () => transitionSection,
  typewriter: () => typewriter
});
module.exports = __toCommonJS(index_exports);

// src/motion/easing.ts
var EASING = {
  outExpo: "cubic-bezier(0.16, 1, 0.3, 1)",
  outQuint: "cubic-bezier(0.22, 1, 0.36, 1)",
  inOutQuart: "cubic-bezier(0.76, 0, 0.24, 1)",
  springSoft: "cubic-bezier(0.34, 1.4, 0.64, 1)",
  springSnappy: "cubic-bezier(0.25, 1.6, 0.5, 1)",
  sharp: "cubic-bezier(0.4, 0, 0.2, 1)"
};
function prefersReducedMotion() {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

// src/motion/glass.ts
var FILTER_ID = "dui-liquid-glass";
function ensureGlassFilter() {
  if (typeof document === "undefined" || document.getElementById(FILTER_ID)) return;
  const svgNS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(svgNS, "svg");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");
  svg.style.cssText = "position:absolute;width:0;height:0;overflow:hidden;pointer-events:none;";
  svg.innerHTML = `
    <defs>
      <filter id="${FILTER_ID}" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency="0.014 0.018" numOctaves="2" seed="7" result="noise" />
        <feGaussianBlur in="noise" stdDeviation="1.6" result="softNoise" />
        <feDisplacementMap in="SourceGraphic" in2="softNoise" scale="14" xChannelSelector="R" yChannelSelector="G" />
      </filter>
    </defs>
  `;
  document.body.appendChild(svg);
}

// src/motion/spring.ts
var SPRING_PRESETS = {
  snappy: { stiffness: 420, damping: 28, mass: 1 },
  bouncy: { stiffness: 320, damping: 18, mass: 1 },
  gentle: { stiffness: 180, damping: 24, mass: 1 },
  stiff: { stiffness: 560, damping: 36, mass: 1 }
};
function solveSpring(config = {}) {
  const k = config.stiffness ?? 360;
  const c = config.damping ?? 24;
  const m = Math.max(0.1, config.mass ?? 1);
  const precision = config.precision ?? 2e-3;
  const dt = 1 / 60;
  const maxSteps = 240;
  let x = 0;
  let v = config.velocity ?? 0;
  const values = [0];
  for (let i = 1; i <= maxSteps; i++) {
    const sub = dt / 2;
    for (let s = 0; s < 2; s++) {
      const a = (-k * (x - 1) - c * v) / m;
      v += a * sub;
      x += v * sub;
    }
    values.push(x);
    if (Math.abs(1 - x) < precision && Math.abs(v) < precision * 10) {
      values[values.length - 1] = 1;
      break;
    }
  }
  return { values, duration: Math.max(120, Math.round((values.length - 1) * dt * 1e3)) };
}
function animateSpringTransform(el, from, to = {}, config = SPRING_PRESETS.snappy) {
  if (prefersReducedMotion() || typeof el.animate !== "function") {
    el.style.transform = "";
    return null;
  }
  const { values, duration } = solveSpring(config);
  const fx = from.x ?? 0;
  const fy = from.y ?? 0;
  const fsx = from.sx ?? from.scale ?? 1;
  const fsy = from.sy ?? from.scale ?? 1;
  const tx = to.x ?? 0;
  const ty = to.y ?? 0;
  const tsx = to.sx ?? to.scale ?? 1;
  const tsy = to.sy ?? to.scale ?? 1;
  const frames = values.map((p) => {
    const x = fx + (tx - fx) * p;
    const y = fy + (ty - fy) * p;
    const sx = fsx + (tsx - fsx) * p;
    const sy = fsy + (tsy - fsy) * p;
    return { transform: `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(${sx.toFixed(4)}, ${sy.toFixed(4)})` };
  });
  return el.animate(frames, { duration, easing: "linear", fill: "none" });
}
function bindSpringPress(root = document) {
  if (prefersReducedMotion()) return () => {
  };
  const cleanups = [];
  root.querySelectorAll("[data-dui-spring-press]").forEach((el) => {
    const onDown = () => {
      el.animate([{ transform: "scale(1)" }, { transform: "scale(0.95)" }], {
        duration: 90,
        easing: "cubic-bezier(0.22, 1, 0.36, 1)",
        fill: "forwards"
      });
    };
    const onUp = () => {
      el.getAnimations().forEach((a) => a.cancel());
      animateSpringTransform(el, { scale: 0.95 }, { scale: 1 }, SPRING_PRESETS.bouncy);
    };
    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointercancel", onUp);
    el.addEventListener("pointerleave", onUp);
    cleanups.push(() => {
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointercancel", onUp);
      el.removeEventListener("pointerleave", onUp);
    });
  });
  return () => cleanups.forEach((fn) => fn());
}

// src/motion/flip.ts
function captureLayout(elements) {
  const map = /* @__PURE__ */ new Map();
  for (const el of elements) {
    map.set(el, el.getBoundingClientRect());
  }
  return map;
}
function playFlip(snapshot, config = SPRING_PRESETS.snappy, options = {}) {
  if (prefersReducedMotion()) return;
  const includeScale = options.scale ?? false;
  for (const [el, first] of snapshot.entries()) {
    if (!el.isConnected) continue;
    const last = el.getBoundingClientRect();
    const dx = first.left - last.left;
    const dy = first.top - last.top;
    const sx = includeScale && last.width > 0 ? first.width / last.width : 1;
    const sy = includeScale && last.height > 0 ? first.height / last.height : 1;
    if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5 && Math.abs(sx - 1) < 0.01 && Math.abs(sy - 1) < 0.01) {
      continue;
    }
    animateSpringTransform(el, { x: dx, y: dy, sx, sy }, { x: 0, y: 0, sx: 1, sy: 1 }, config);
  }
}
function flipLayout(elements, mutate, config = SPRING_PRESETS.snappy, options = {}) {
  const list = Array.from(elements);
  const snap = captureLayout(list);
  mutate();
  playFlip(snap, config, options);
}

// src/motion/interactions.ts
var CHECK_SVG = `<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="square" aria-hidden="true"><path d="M2.5 8.5L6.2 12.2L13.5 4.2"/></svg>`;
var ERROR_SVG = `<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="square" aria-hidden="true"><path d="M3.5 3.5L12.5 12.5M12.5 3.5L3.5 12.5"/></svg>`;
var COPY_SVG = `<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="5" y="5" width="8.5" height="8.5"/><path d="M3 11V2.5H11.5"/></svg>`;
function bindSwitches(root = document) {
  const cleanups = [];
  root.querySelectorAll('button.dui-switch[role="switch"]').forEach((sw) => {
    if (!sw.querySelector(".dui-switch-thumb")) {
      const thumb = document.createElement("span");
      thumb.className = "dui-switch-thumb";
      thumb.setAttribute("aria-hidden", "true");
      sw.appendChild(thumb);
    }
    const onClick = () => {
      const next = sw.getAttribute("aria-checked") !== "true";
      sw.setAttribute("aria-checked", String(next));
      sw.dispatchEvent(new CustomEvent("dui:change", { detail: { checked: next }, bubbles: true }));
    };
    sw.addEventListener("click", onClick);
    cleanups.push(() => sw.removeEventListener("click", onClick));
  });
  return () => cleanups.forEach((fn) => fn());
}
function setButtonState(btn, state, label) {
  if (!btn.dataset.duiIdleHtml) {
    btn.dataset.duiIdleHtml = btn.innerHTML;
  }
  btn.dataset.state = state;
  if (state === "idle") {
    btn.innerHTML = label ?? btn.dataset.duiIdleHtml;
    btn.removeAttribute("aria-busy");
    return;
  }
  if (state === "loading") {
    btn.setAttribute("aria-busy", "true");
    btn.innerHTML = `<span class="dui-btn-icon"><span class="dui-spinner"></span></span><span>${label ?? "Working..."}</span>`;
    return;
  }
  btn.removeAttribute("aria-busy");
  if (state === "success") {
    btn.innerHTML = `<span class="dui-btn-icon">${CHECK_SVG}</span><span>${label ?? "Done"}</span>`;
    animateSpringTransform(btn, { scale: 0.96 }, { scale: 1 }, SPRING_PRESETS.bouncy);
  } else if (state === "error") {
    btn.innerHTML = `<span class="dui-btn-icon">${ERROR_SVG}</span><span>${label ?? "Failed"}</span>`;
  }
}
function bindCopyButtons(root = document) {
  const cleanups = [];
  root.querySelectorAll("[data-dui-copy]").forEach((btn) => {
    const initialLabel = btn.textContent?.trim() || "Copy";
    if (!btn.querySelector(".dui-btn-icon")) {
      btn.innerHTML = `<span class="dui-btn-icon">${COPY_SVG}</span><span>${initialLabel}</span>`;
    }
    let resetTimer = 0;
    const onClick = async () => {
      const value = btn.dataset.duiCopy ?? "";
      try {
        if (navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(value);
        }
        window.clearTimeout(resetTimer);
        setButtonState(btn, "success", "Copied");
        resetTimer = window.setTimeout(() => {
          btn.dataset.state = "idle";
          btn.innerHTML = `<span class="dui-btn-icon">${COPY_SVG}</span><span>${initialLabel}</span>`;
        }, 1800);
      } catch {
        setButtonState(btn, "error", "Copy Failed");
      }
    };
    btn.addEventListener("click", onClick);
    cleanups.push(() => {
      window.clearTimeout(resetTimer);
      btn.removeEventListener("click", onClick);
    });
  });
  return () => cleanups.forEach((fn) => fn());
}
function setProgress(el, percent) {
  const clamped = Math.max(0, Math.min(100, percent));
  el.style.setProperty("--dui-progress", String(clamped / 100));
  el.setAttribute("aria-valuenow", String(Math.round(clamped)));
}
function bindSortable(container, onReorder) {
  const cleanups = [];
  const getItems = () => Array.from(container.children).filter((c) => c instanceof HTMLElement);
  const onPointerDown = (e) => {
    if (e.button !== 0) return;
    const target = e.target?.closest("[data-dui-sortable] > *");
    if (!target || target.parentElement !== container) return;
    const startY = e.clientY;
    const startX = e.clientX;
    let moved = false;
    const onMove = (ev) => {
      const dx = ev.clientX - startX;
      const dy = ev.clientY - startY;
      if (!moved && Math.hypot(dx, dy) < 5) return;
      if (!moved) {
        moved = true;
        target.classList.add("is-dragging");
        target.setPointerCapture(ev.pointerId);
      }
      target.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) scale(1.02)`;
      const items = getItems();
      const draggedIdx = items.indexOf(target);
      for (let i = 0; i < items.length; i++) {
        const sibling = items[i];
        if (sibling === target) continue;
        const rect = sibling.getBoundingClientRect();
        const midX = rect.left + rect.width / 2;
        const midY = rect.top + rect.height / 2;
        const over = ev.clientX >= rect.left && ev.clientX <= rect.right && ev.clientY >= rect.top && ev.clientY <= rect.bottom;
        if (over) {
          const snap = captureLayout(items.filter((el) => el !== target));
          if (draggedIdx < i) {
            container.insertBefore(target, sibling.nextSibling);
          } else if (draggedIdx > i || ev.clientY < midY || ev.clientX < midX) {
            container.insertBefore(target, sibling);
          }
          playFlip(snap, SPRING_PRESETS.snappy);
          break;
        }
      }
    };
    const onUp = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      if (!moved) return;
      target.classList.remove("is-dragging");
      const currentTransform = target.style.transform;
      target.style.transform = "";
      if (!prefersReducedMotion() && currentTransform) {
        const match = /translate3d\(([\d.-]+)px,\s*([\d.-]+)px/.exec(currentTransform);
        const fx = match ? Number(match[1]) * 0.25 : 0;
        const fy = match ? Number(match[2]) * 0.25 : 0;
        animateSpringTransform(target, { x: fx, y: fy, scale: 1.02 }, { x: 0, y: 0, scale: 1 }, SPRING_PRESETS.bouncy);
      }
      onReorder?.(getItems());
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
  };
  const onKeyDown = (e) => {
    const item = e.target?.closest("[data-dui-sortable] > *");
    if (!item || item.parentElement !== container) return;
    const items = getItems();
    const idx = items.indexOf(item);
    if ((e.key === "ArrowUp" || e.key === "ArrowLeft") && idx > 0) {
      e.preventDefault();
      const snap = captureLayout(items);
      container.insertBefore(item, items[idx - 1]);
      playFlip(snap, SPRING_PRESETS.snappy);
      item.focus();
      onReorder?.(getItems());
    } else if ((e.key === "ArrowDown" || e.key === "ArrowRight") && idx < items.length - 1) {
      e.preventDefault();
      const snap = captureLayout(items);
      container.insertBefore(items[idx + 1], item);
      playFlip(snap, SPRING_PRESETS.snappy);
      item.focus();
      onReorder?.(getItems());
    }
  };
  container.addEventListener("pointerdown", onPointerDown);
  container.addEventListener("keydown", onKeyDown);
  cleanups.push(() => {
    container.removeEventListener("pointerdown", onPointerDown);
    container.removeEventListener("keydown", onKeyDown);
  });
  return () => cleanups.forEach((fn) => fn());
}
function bindMenus(root = document) {
  const cleanups = [];
  const FOCUSABLE = 'a[href], button:not([disabled]), summary, input:not([disabled]), [tabindex]:not([tabindex="-1"])';
  root.querySelectorAll("[data-dui-menu], .dui-menu").forEach((menu) => {
    if (menu.dataset.duiMenuBound) return;
    menu.dataset.duiMenuBound = "1";
    const toggle = menu.querySelector(".dui-menu-toggle");
    const panel = menu.querySelector(".dui-menu-panel");
    if (!toggle || !panel) return;
    const header = menu.closest(".dui-header");
    const syncHeaderHeight = () => {
      if (!header) return;
      const h = Math.round(header.getBoundingClientRect().height);
      if (h > 0) document.documentElement.style.setProperty("--dui-header-h", h + "px");
    };
    const isOpen = () => {
      try {
        return panel.matches(":popover-open");
      } catch {
        return menu.classList.contains("is-open");
      }
    };
    const closePanel = () => {
      const p = panel;
      if (typeof p.hidePopover === "function") {
        try {
          p.hidePopover();
        } catch {
        }
      }
      menu.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
      document.documentElement.classList.remove("dui-menu-open");
    };
    const onToggle = (e) => {
      const te = e;
      const open = te.newState === "open";
      syncHeaderHeight();
      menu.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", String(open));
      document.documentElement.classList.toggle("dui-menu-open", open);
      if (open) {
        panel.querySelectorAll(".dui-segmented").forEach((seg) => {
          seg.dispatchEvent(new CustomEvent("dui:measure"));
        });
      } else if (panel.contains(document.activeElement)) {
        toggle.focus();
      }
    };
    const onPanelClick = (e) => {
      const link = e.target?.closest("a[href]");
      if (link && isOpen() && window.innerWidth <= 768) {
        closePanel();
      }
    };
    const onKeyDown = (e) => {
      if (!isOpen() || window.innerWidth > 768) return;
      if (e.key === "Escape") {
        closePanel();
        toggle.focus();
        return;
      }
      if (e.key !== "Tab") return;
      const focusables = [toggle, ...Array.from(panel.querySelectorAll(FOCUSABLE))].filter(
        (el) => el.offsetParent !== null || el === toggle
      );
      if (focusables.length < 2) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    const onResize = () => {
      syncHeaderHeight();
      if (window.innerWidth > 768 && isOpen()) closePanel();
    };
    syncHeaderHeight();
    panel.addEventListener("toggle", onToggle);
    panel.addEventListener("click", onPanelClick);
    document.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", onResize, { passive: true });
    cleanups.push(() => {
      panel.removeEventListener("toggle", onToggle);
      panel.removeEventListener("click", onPanelClick);
      document.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", onResize);
      document.documentElement.classList.remove("dui-menu-open");
      delete menu.dataset.duiMenuBound;
    });
  });
  const dropdowns = Array.from(root.querySelectorAll("[data-dui-dropdown], .dui-dropdown"));
  if (dropdowns.length > 0) {
    const onDocClick = (e) => {
      const target = e.target;
      dropdowns.forEach((dd) => {
        if (!dd.open) return;
        if (target && !dd.contains(target)) {
          dd.open = false;
        } else if (target instanceof Element && target.closest(".dui-dropdown-panel a[href]")) {
          dd.open = false;
        }
      });
    };
    const onDocKey = (e) => {
      if (e.key !== "Escape") return;
      dropdowns.forEach((dd) => {
        if (dd.open) {
          dd.open = false;
          dd.querySelector("summary")?.focus();
        }
      });
    };
    document.addEventListener("click", onDocClick);
    document.addEventListener("keydown", onDocKey);
    cleanups.push(() => {
      document.removeEventListener("click", onDocClick);
      document.removeEventListener("keydown", onDocKey);
    });
  }
  return () => cleanups.forEach((fn) => fn());
}
function bindSegmented(root = document) {
  const cleanups = [];
  root.querySelectorAll("[data-dui-segmented], .dui-segmented").forEach((seg) => {
    if (seg.dataset.duiSegBound) return;
    seg.dataset.duiSegBound = "1";
    let indicator = seg.querySelector(".dui-segmented-indicator");
    if (!indicator) {
      indicator = document.createElement("span");
      indicator.className = "dui-segmented-indicator";
      indicator.setAttribute("aria-hidden", "true");
      seg.prepend(indicator);
    }
    const measure = (instant = false) => {
      const active = seg.querySelector(
        '.dui-segmented-btn[aria-pressed="true"], .dui-segmented-btn[aria-checked="true"], .dui-segmented-btn.is-active'
      );
      if (!active || active.offsetWidth === 0) return;
      const x = active.offsetLeft - 2;
      const w = active.offsetWidth;
      if (instant && !seg.classList.contains("is-measuring")) seg.classList.add("is-measuring");
      indicator.style.transform = "translate3d(" + x + "px, 0, 0) scaleX(" + w + ")";
      if (!seg.classList.contains("is-ready")) seg.classList.add("is-ready");
      if (instant) {
        void indicator.offsetWidth;
        seg.classList.remove("is-measuring");
      }
    };
    const onClick = () => requestAnimationFrame(() => measure(false));
    const onMeasure = () => requestAnimationFrame(() => measure(true));
    const onResize = () => measure(true);
    const mo = new MutationObserver((records) => {
      if (records.some((r) => r.target !== seg)) measure(false);
    });
    mo.observe(seg, {
      subtree: true,
      attributes: true,
      attributeFilter: ["aria-pressed", "aria-checked", "class"]
    });
    measure(true);
    seg.addEventListener("click", onClick);
    seg.addEventListener("dui:measure", onMeasure);
    window.addEventListener("resize", onResize, { passive: true });
    cleanups.push(() => {
      mo.disconnect();
      seg.removeEventListener("click", onClick);
      seg.removeEventListener("dui:measure", onMeasure);
      window.removeEventListener("resize", onResize);
      delete seg.dataset.duiSegBound;
    });
  });
  return () => cleanups.forEach((fn) => fn());
}
function bindSidenav(root = document) {
  if (typeof IntersectionObserver === "undefined") return () => {
  };
  const links = Array.from(root.querySelectorAll("[data-dui-sidenav] a[href^='#'], .dui-toc a[href^='#']"));
  if (!links.length) return () => {
  };
  const ids = Array.from(new Set(links.map((a) => decodeURIComponent(a.hash.slice(1))).filter(Boolean)));
  const targets = ids.map((id) => document.getElementById(id)).filter((el) => Boolean(el));
  if (!targets.length) return () => {
  };
  const setActive = (id) => {
    links.forEach((a) => {
      if (decodeURIComponent(a.hash.slice(1)) === id) a.setAttribute("aria-current", "location");
      else a.removeAttribute("aria-current");
    });
  };
  const visible = /* @__PURE__ */ new Map();
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) visible.set(entry.target.id, entry.boundingClientRect.top);
        else visible.delete(entry.target.id);
      }
      let best = null;
      let bestTop = Infinity;
      visible.forEach((top, id) => {
        if (top < bestTop) {
          bestTop = top;
          best = id;
        }
      });
      if (best) setActive(best);
    },
    { rootMargin: "-72px 0px -55% 0px", threshold: 0 }
  );
  targets.forEach((el) => io.observe(el));
  return () => io.disconnect();
}
function bindUptimeBars(root = document) {
  const cleanups = [];
  root.querySelectorAll("[data-dui-uptime], .dui-uptime").forEach((wrap) => {
    if (wrap.dataset.duiUptimeBound) return;
    const tip = wrap.querySelector(".dui-uptime-tip");
    if (!tip) return;
    wrap.dataset.duiUptimeBound = "1";
    const defaultText = tip.textContent || "";
    const show = (e) => {
      const bar = e.target?.closest(".dui-uptime-bar");
      if (!bar) return;
      const label = bar.dataset.label || bar.getAttribute("aria-label") || bar.getAttribute("title") || "";
      if (label) tip.textContent = label;
    };
    const reset = () => {
      tip.textContent = defaultText;
    };
    wrap.addEventListener("pointerover", show);
    wrap.addEventListener("focusin", show);
    wrap.addEventListener("click", show);
    wrap.addEventListener("pointerleave", reset);
    cleanups.push(() => {
      wrap.removeEventListener("pointerover", show);
      wrap.removeEventListener("focusin", show);
      wrap.removeEventListener("click", show);
      wrap.removeEventListener("pointerleave", reset);
      delete wrap.dataset.duiUptimeBound;
    });
  });
  return () => cleanups.forEach((fn) => fn());
}
function bindConsent(root = document, options = {}) {
  const cleanups = [];
  root.querySelectorAll("[data-dui-consent-banner]").forEach((banner) => {
    if (banner.dataset.duiConsentBound) return;
    banner.dataset.duiConsentBound = "1";
    const key = banner.dataset.storageKey || options.storageKey || "dui-consent";
    const isPreview = banner.hasAttribute("data-dui-consent-preview");
    const status = banner.querySelector("[data-dui-consent-status]");
    if (!isPreview) {
      let saved = null;
      try {
        saved = window.localStorage.getItem(key);
      } catch {
      }
      banner.hidden = Boolean(saved);
    }
    const onClick = (e) => {
      const btn = e.target?.closest("[data-dui-consent]");
      if (!btn || !banner.contains(btn)) return;
      const choice = btn.dataset.duiConsent || "";
      if (!choice) return;
      if (!isPreview) {
        try {
          window.localStorage.setItem(key, choice);
        } catch {
        }
        banner.hidden = true;
      } else if (status) {
        status.textContent = "Saved choice: " + choice;
      }
      options.onChoice?.(choice);
      banner.dispatchEvent(new CustomEvent("dui:consent", { bubbles: true, detail: { choice, storageKey: key } }));
    };
    banner.addEventListener("click", onClick);
    cleanups.push(() => {
      banner.removeEventListener("click", onClick);
      delete banner.dataset.duiConsentBound;
    });
  });
  return () => cleanups.forEach((fn) => fn());
}
function bindChips(root = document) {
  const cleanups = [];
  root.querySelectorAll("[data-dui-chips]").forEach((group) => {
    if (group.dataset.duiChipsBound) return;
    group.dataset.duiChipsBound = "1";
    const mode = group.dataset.duiChips === "single" ? "single" : "multi";
    const onClick = (e) => {
      const chip = e.target?.closest(".dui-chip");
      if (!chip || !group.contains(chip)) return;
      const chips = Array.from(group.querySelectorAll(".dui-chip"));
      const currentlyPressed = chip.getAttribute("aria-pressed") === "true";
      if (mode === "single") {
        chips.forEach((c) => c.setAttribute("aria-pressed", String(c === chip ? !currentlyPressed : false)));
      } else {
        chip.setAttribute("aria-pressed", String(!currentlyPressed));
      }
      const values = chips.filter((c) => c.getAttribute("aria-pressed") === "true").map((c) => c.dataset.value || c.textContent?.trim() || "");
      group.dispatchEvent(new CustomEvent("dui:chips-change", { bubbles: true, detail: { values, mode } }));
    };
    group.addEventListener("click", onClick);
    cleanups.push(() => {
      group.removeEventListener("click", onClick);
      delete group.dataset.duiChipsBound;
    });
  });
  return () => cleanups.forEach((fn) => fn());
}

// src/motion/number-flow.ts
var NumberFlow = class {
  el;
  fmt;
  prefix;
  suffix;
  currentValue;
  constructor(el, initialValue, options = {}) {
    this.el = el;
    const decimals = options.decimals ?? Number(el.dataset.duiDecimals ?? (String(initialValue).includes(".") ? 1 : 0));
    this.prefix = options.prefix ?? el.dataset.duiPrefix ?? "";
    this.suffix = options.suffix ?? el.dataset.duiSuffix ?? "";
    this.fmt = new Intl.NumberFormat(options.locale, {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    });
    this.currentValue = initialValue;
    this.el.classList.add("dui-nf");
    this.render(initialValue, true);
  }
  get value() {
    return this.currentValue;
  }
  update(nextValue) {
    this.currentValue = nextValue;
    this.render(nextValue, false);
  }
  render(val, instant) {
    const formatted = `${this.prefix}${this.fmt.format(val)}${this.suffix}`;
    this.el.setAttribute("aria-label", formatted);
    if (prefersReducedMotion()) {
      this.el.textContent = formatted;
      return;
    }
    const chars = Array.from(formatted);
    const existing = Array.from(this.el.children);
    const sameShape = existing.length === chars.length && chars.every((ch, i) => {
      const isDigit = ch >= "0" && ch <= "9";
      return isDigit ? existing[i].classList.contains("dui-nf-slot") : existing[i].classList.contains("dui-nf-symbol");
    });
    if (!sameShape) {
      this.el.innerHTML = "";
      for (const ch of chars) {
        if (ch >= "0" && ch <= "9") {
          const slot = document.createElement("span");
          slot.className = "dui-nf-slot";
          slot.setAttribute("aria-hidden", "true");
          const reel = document.createElement("span");
          reel.className = "dui-nf-reel";
          for (let d = 0; d <= 9; d++) {
            const cell = document.createElement("span");
            cell.className = "dui-nf-digit";
            cell.textContent = String(d);
            reel.appendChild(cell);
          }
          const digit = Number(ch);
          reel.style.transform = instant ? `translate3d(0, -${digit * 10}%, 0)` : "translate3d(0, 0%, 0)";
          slot.appendChild(reel);
          this.el.appendChild(slot);
          if (!instant) {
            requestAnimationFrame(() => {
              reel.style.transform = `translate3d(0, -${digit * 10}%, 0)`;
            });
          }
        } else {
          const sym = document.createElement("span");
          sym.className = "dui-nf-symbol";
          sym.setAttribute("aria-hidden", "true");
          sym.textContent = ch;
          this.el.appendChild(sym);
        }
      }
      return;
    }
    chars.forEach((ch, i) => {
      const node = existing[i];
      if (ch >= "0" && ch <= "9") {
        const reel = node.firstElementChild;
        if (reel) {
          reel.style.transform = `translate3d(0, -${Number(ch) * 10}%, 0)`;
        }
      } else {
        node.textContent = ch;
      }
    });
  }
};
function createNumberFlow(el, initialValue, options = {}) {
  const val = initialValue ?? Number(el.dataset.duiNumberFlow ?? el.textContent?.replace(/[^0-9.-]/g, "") ?? 0);
  return new NumberFlow(el, Number.isFinite(val) ? val : 0, options);
}
function bindNumberFlows(root = document) {
  const instances = /* @__PURE__ */ new Map();
  root.querySelectorAll("[data-dui-number-flow]").forEach((el) => {
    instances.set(el, createNumberFlow(el));
  });
  return instances;
}

// src/motion/split-text.ts
function splitText(el, options = {}) {
  const original = el.dataset.duiSplitSource ?? el.textContent ?? "";
  el.dataset.duiSplitSource = original;
  el.setAttribute("aria-label", original.trim());
  if (prefersReducedMotion() || typeof el.animate !== "function") {
    el.textContent = original;
    return;
  }
  const mode = options.mode ?? (el.dataset.duiSplit === "words" ? "words" : "chars");
  const staggerMs = options.staggerMs ?? (mode === "words" ? 65 : 26);
  const durationMs = options.durationMs ?? 560;
  const blurPx = options.blurPx ?? 8;
  el.innerHTML = "";
  let animIndex = 0;
  const animateUnit = (span) => {
    span.animate(
      [
        { opacity: 0, transform: "translate3d(0, 0.42em, 0)", filter: `blur(${blurPx}px)` },
        { opacity: 1, transform: "translate3d(0, 0, 0)", filter: "blur(0px)" }
      ],
      {
        duration: durationMs,
        delay: animIndex * staggerMs,
        easing: EASING.outExpo,
        fill: "both"
      }
    );
    animIndex += 1;
  };
  const tokens = original.split(/(\s+)/);
  for (const token of tokens) {
    if (!token) continue;
    if (/^\s+$/.test(token)) {
      el.appendChild(document.createTextNode(token));
      continue;
    }
    if (mode === "words") {
      const span = document.createElement("span");
      span.className = "dui-split-unit";
      span.setAttribute("aria-hidden", "true");
      span.textContent = token;
      el.appendChild(span);
      animateUnit(span);
    } else {
      const wordWrap = document.createElement("span");
      wordWrap.style.display = "inline-block";
      wordWrap.style.whiteSpace = "nowrap";
      wordWrap.setAttribute("aria-hidden", "true");
      for (const ch of Array.from(token)) {
        const span = document.createElement("span");
        span.className = "dui-split-unit";
        span.textContent = ch;
        wordWrap.appendChild(span);
        animateUnit(span);
      }
      el.appendChild(wordWrap);
    }
  }
}
function observeSplitText(root = document) {
  const els = Array.from(root.querySelectorAll("[data-dui-split]"));
  if (!els.length) return () => {
  };
  if (prefersReducedMotion() || typeof IntersectionObserver === "undefined") {
    els.forEach((el) => splitText(el));
    return () => {
    };
  }
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting && entry.target instanceof HTMLElement) {
          splitText(entry.target);
          io.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.15 }
  );
  els.forEach((el) => io.observe(el));
  return () => io.disconnect();
}

// src/motion/index.ts
var DEFAULT_SCRAMBLE_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/#+-";
function setTheme(theme, target = document.documentElement) {
  const apply = () => target.setAttribute("data-theme", theme);
  if (!prefersReducedMotion() && typeof document !== "undefined" && "startViewTransition" in document) {
    document.startViewTransition(apply);
  } else {
    apply();
  }
}
function setDensity(mode, target = document.documentElement) {
  if (mode === "default") {
    target.removeAttribute("data-density");
  } else {
    target.setAttribute("data-density", mode);
  }
}
function stagger(root = document, stepMs = 70) {
  const reduced = prefersReducedMotion();
  root.querySelectorAll("[data-dui-stagger]").forEach((container) => {
    const customStep = Number(container.dataset.duiStagger) || stepMs;
    Array.from(container.children).forEach((child, idx) => {
      if (child instanceof HTMLElement) {
        child.style.setProperty("--dui-delay", reduced ? "0ms" : `${idx * customStep}ms`);
      }
    });
  });
}
function reveal(root = document, options = {}) {
  const elements = Array.from(root.querySelectorAll("[data-dui-reveal]"));
  if (!elements.length) return () => {
  };
  if (prefersReducedMotion() || typeof IntersectionObserver === "undefined") {
    elements.forEach((el) => el.classList.add("is-visible"));
    return () => {
    };
  }
  const vh = typeof window !== "undefined" ? window.innerHeight || 0 : 0;
  const pending = [];
  for (const el of elements) {
    if (vh > 0 && el.getBoundingClientRect().top < vh * 0.96) {
      el.classList.add("is-visible");
    } else {
      pending.push(el);
    }
  }
  if (typeof document !== "undefined" && document.documentElement) {
    document.documentElement.classList.add("dui-js");
  }
  if (!pending.length) return () => {
  };
  const { rootMargin = "0px 0px -8% 0px", threshold = 0.08, once = true } = options;
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          if (once) io.unobserve(entry.target);
        } else if (!once) {
          entry.target.classList.remove("is-visible");
        }
      }
    },
    { rootMargin, threshold }
  );
  pending.forEach((el) => io.observe(el));
  return () => io.disconnect();
}
function countUp(el, targetValue, options = {}) {
  const raw = targetValue ?? Number(el.dataset.duiCount ?? el.textContent?.replace(/[^0-9.-]/g, "") ?? 0);
  if (!Number.isFinite(raw)) return;
  const decimals = options.decimals ?? Number(el.dataset.duiDecimals ?? (String(raw).includes(".") ? 1 : 0));
  const prefix = options.prefix ?? el.dataset.duiPrefix ?? "";
  const suffix = options.suffix ?? el.dataset.duiSuffix ?? "";
  const duration = options.duration ?? (Number(el.dataset.duiDuration) || 950);
  const fmt = new Intl.NumberFormat(options.locale, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  });
  if (prefersReducedMotion() || duration <= 0) {
    el.textContent = `${prefix}${fmt.format(raw)}${suffix}`;
    return;
  }
  const start = performance.now();
  const step = (now) => {
    const t = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - t, 3);
    el.textContent = `${prefix}${fmt.format(raw * eased)}${suffix}`;
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
function observeCounters(root = document) {
  const els = Array.from(root.querySelectorAll("[data-dui-count]"));
  if (!els.length) return () => {
  };
  if (prefersReducedMotion() || typeof IntersectionObserver === "undefined") {
    els.forEach((el) => countUp(el));
    return () => {
    };
  }
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting && entry.target instanceof HTMLElement) {
          countUp(entry.target);
          io.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.2 }
  );
  els.forEach((el) => io.observe(el));
  return () => io.disconnect();
}
function transitionSection(el) {
  if (prefersReducedMotion()) return;
  el.classList.remove("dui-transition-in");
  void el.offsetWidth;
  el.classList.add("dui-transition-in");
}
function attachMagnetic(root = document, options = {}) {
  if (prefersReducedMotion()) return () => {
  };
  const strength = options.strength ?? 0.2;
  const cleanups = [];
  root.querySelectorAll("[data-dui-magnetic]").forEach((el) => {
    const onMove = (e) => {
      if (e.pointerType === "touch") return;
      const rect = el.getBoundingClientRect();
      const dx = (e.clientX - (rect.left + rect.width / 2)) * strength;
      const dy = (e.clientY - (rect.top + rect.height / 2)) * strength;
      el.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
    };
    const onLeave = () => {
      el.style.transform = "";
    };
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    cleanups.push(() => {
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
      el.style.transform = "";
    });
  });
  return () => cleanups.forEach((fn) => fn());
}
function attachGlow(root = document) {
  if (prefersReducedMotion()) return () => {
  };
  const cleanups = [];
  root.querySelectorAll("[data-dui-glow]").forEach((el) => {
    const onMove = (e) => {
      const rect = el.getBoundingClientRect();
      el.style.setProperty("--mx", `${e.clientX - rect.left}px`);
      el.style.setProperty("--my", `${e.clientY - rect.top}px`);
    };
    el.addEventListener("pointermove", onMove);
    cleanups.push(() => el.removeEventListener("pointermove", onMove));
  });
  return () => cleanups.forEach((fn) => fn());
}
function scrambleText(el, finalText, options = {}) {
  const target = finalText ?? el.dataset.duiScrambleText ?? el.textContent ?? "";
  el.dataset.duiScrambleText = target;
  if (prefersReducedMotion()) {
    el.textContent = target;
    return;
  }
  const duration = options.duration ?? 680;
  const chars = options.chars ?? DEFAULT_SCRAMBLE_CHARS;
  const start = performance.now();
  const frame = (now) => {
    const progress = Math.min(1, (now - start) / duration);
    const revealed = Math.floor(progress * target.length);
    let out = "";
    for (let i = 0; i < target.length; i++) {
      const ch = target[i];
      if (i < revealed || ch === " " || ch === "\n") {
        out += ch;
      } else {
        out += chars[Math.random() * chars.length | 0];
      }
    }
    el.textContent = out;
    if (progress < 1) requestAnimationFrame(frame);
    else el.textContent = target;
  };
  requestAnimationFrame(frame);
}
function typewriter(el, finalText, options = {}) {
  const target = finalText ?? el.dataset.duiTypewriterText ?? el.textContent ?? "";
  el.dataset.duiTypewriterText = target;
  if (prefersReducedMotion()) {
    el.textContent = target;
    el.classList.remove("dui-caret");
    return () => {
    };
  }
  const speed = options.speed ?? 32;
  const useCaret = options.caret ?? true;
  if (useCaret) el.classList.add("dui-caret");
  let index = 0;
  el.textContent = "";
  const timer = window.setInterval(() => {
    index += 1;
    el.textContent = target.slice(0, index);
    if (index >= target.length) window.clearInterval(timer);
  }, speed);
  return () => window.clearInterval(timer);
}
function showToast(message, options = {}) {
  const { tone = "info", duration = 4200 } = options;
  let stack = document.querySelector(".dui-toast-stack");
  if (!stack) {
    stack = document.createElement("div");
    stack.className = "dui-toast-stack";
    stack.setAttribute("aria-live", "polite");
    document.body.appendChild(stack);
  }
  const toast = document.createElement("div");
  toast.className = "dui-toast";
  toast.dataset.tone = tone;
  toast.setAttribute("role", "status");
  const span = document.createElement("span");
  span.textContent = message;
  const close = document.createElement("button");
  close.type = "button";
  close.className = "dui-toast-close";
  close.setAttribute("aria-label", "Dismiss notification");
  close.textContent = "\xD7";
  close.addEventListener("click", () => toast.remove());
  toast.append(span, close);
  stack.appendChild(toast);
  if (duration > 0) window.setTimeout(() => toast.remove(), duration);
  return toast;
}
function bindTabs(root = document) {
  const cleanups = [];
  root.querySelectorAll('[role="tablist"]').forEach((tablist) => {
    const tabs = Array.from(tablist.querySelectorAll('[role="tab"]'));
    const activate = (tab) => {
      tabs.forEach((t) => {
        const selected = t === tab;
        t.setAttribute("aria-selected", String(selected));
        t.tabIndex = selected ? 0 : -1;
        const panelId = t.getAttribute("aria-controls");
        if (panelId) {
          const panel = document.getElementById(panelId);
          if (panel) {
            panel.hidden = !selected;
            if (selected) transitionSection(panel);
          }
        }
      });
    };
    tabs.forEach((tab, idx) => {
      const onClick = () => activate(tab);
      const onKey = (e) => {
        if (e.key === "ArrowRight") {
          e.preventDefault();
          const next = tabs[(idx + 1) % tabs.length];
          activate(next);
          next.focus();
        } else if (e.key === "ArrowLeft") {
          e.preventDefault();
          const prev = tabs[(idx - 1 + tabs.length) % tabs.length];
          activate(prev);
          prev.focus();
        }
      };
      tab.addEventListener("click", onClick);
      tab.addEventListener("keydown", onKey);
      cleanups.push(() => {
        tab.removeEventListener("click", onClick);
        tab.removeEventListener("keydown", onKey);
      });
    });
  });
  return () => cleanups.forEach((fn) => fn());
}
function bindModals(root = document) {
  const cleanups = [];
  root.querySelectorAll("[data-dui-modal-open]").forEach((btn) => {
    const onClick = () => {
      const id = btn.dataset.duiModalOpen;
      const dialog = id ? document.getElementById(id) : null;
      if (dialog instanceof HTMLDialogElement) dialog.showModal();
    };
    btn.addEventListener("click", onClick);
    cleanups.push(() => btn.removeEventListener("click", onClick));
  });
  root.querySelectorAll("[data-dui-modal-close]").forEach((btn) => {
    const onClick = () => {
      const dialog = btn.closest("dialog");
      if (dialog instanceof HTMLDialogElement) dialog.close();
    };
    btn.addEventListener("click", onClick);
    cleanups.push(() => btn.removeEventListener("click", onClick));
  });
  return () => cleanups.forEach((fn) => fn());
}
function init(root = document) {
  if (typeof document !== "undefined" && document.documentElement) document.documentElement.dataset.duiReady = "1";
  if (typeof document !== "undefined" && document.documentElement) document.documentElement.classList.add("dui-js");
  ensureGlassFilter();
  stagger(root);
  const stopReveal = reveal(root);
  const stopCounters = observeCounters(root);
  const stopSplit = observeSplitText(root);
  const stopMagnetic = attachMagnetic(root);
  const stopGlow = attachGlow(root);
  const stopSpringPress = bindSpringPress(root);
  const stopSwitches = bindSwitches(root);
  const stopCopy = bindCopyButtons(root);
  const stopTabs = bindTabs(root);
  const stopModals = bindModals(root);
  const stopMenus = bindMenus(root);
  const stopSidenav = bindSidenav(root);
  const stopSegmented = bindSegmented(root);
  const stopUptime = bindUptimeBars(root);
  const stopConsent = bindConsent(root);
  const stopChips = bindChips(root);
  bindNumberFlows(root);
  const stopSortables = Array.from(root.querySelectorAll("[data-dui-sortable]")).map(
    (el) => bindSortable(el)
  );
  root.querySelectorAll("[data-dui-scramble]").forEach((el) => scrambleText(el));
  const stopTypewriters = Array.from(root.querySelectorAll("[data-dui-typewriter]")).map(
    (el) => typewriter(el)
  );
  return () => {
    stopReveal();
    stopCounters();
    stopSplit();
    stopMagnetic();
    stopGlow();
    stopSpringPress();
    stopSwitches();
    stopCopy();
    stopTabs();
    stopModals();
    stopMenus();
    stopSidenav();
    stopSegmented();
    stopUptime();
    stopConsent();
    stopChips();
    stopSortables.forEach((fn) => fn());
    stopTypewriters.forEach((fn) => fn());
  };
}
