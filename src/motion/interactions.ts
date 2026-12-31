import { prefersReducedMotion } from "./easing";
import { captureLayout, playFlip } from "./flip";
import { animateSpringTransform, SPRING_PRESETS } from "./spring";

export type ButtonMorphState = "idle" | "loading" | "success" | "error";

const CHECK_SVG = `<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="square" aria-hidden="true"><path d="M2.5 8.5L6.2 12.2L13.5 4.2"/></svg>`;
const ERROR_SVG = `<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="square" aria-hidden="true"><path d="M3.5 3.5L12.5 12.5M12.5 3.5L3.5 12.5"/></svg>`;
const COPY_SVG = `<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="5" y="5" width="8.5" height="8.5"/><path d="M3 11V2.5H11.5"/></svg>`;

/** Binds bouncy ARIA switch toggles ([role="switch"].dui-switch) with spring thumb feedback. */
export function bindSwitches(root: ParentNode = document): () => void {
  const cleanups: Array<() => void> = [];

  root.querySelectorAll<HTMLButtonElement>('button.dui-switch[role="switch"]').forEach((sw) => {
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

/** Morphs a button cleanly between idle -> loading -> success -> error states. */
export function setButtonState(btn: HTMLButtonElement, state: ButtonMorphState, label?: string): void {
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

/** Binds [data-dui-copy] buttons for one-click copy-to-clipboard with checkmark morph. */
export function bindCopyButtons(root: ParentNode = document): () => void {
  const cleanups: Array<() => void> = [];

  root.querySelectorAll<HTMLButtonElement>("[data-dui-copy]").forEach((btn) => {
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

/** Updates a .dui-progress bar smoothly (0 to 100). */
export function setProgress(el: HTMLElement, percent: number): void {
  const clamped = Math.max(0, Math.min(100, percent));
  el.style.setProperty("--dui-progress", String(clamped / 100));
  el.setAttribute("aria-valuenow", String(Math.round(clamped)));
}

/**
 * Dependency-free drag-to-reorder cards with live FLIP sibling gliding and spring settle on drop.
 * Also supports keyboard ArrowUp/ArrowDown reordering when focused.
 */
export function bindSortable(
  container: HTMLElement,
  onReorder?: (items: HTMLElement[]) => void
): () => void {
  const cleanups: Array<() => void> = [];

  const getItems = () => Array.from(container.children).filter((c): c is HTMLElement => c instanceof HTMLElement);

  const onPointerDown = (e: PointerEvent) => {
    if (e.button !== 0) return;
    const target = (e.target as HTMLElement | null)?.closest<HTMLElement>("[data-dui-sortable] > *");
    if (!target || target.parentElement !== container) return;

    const startY = e.clientY;
    const startX = e.clientX;
    let moved = false;

    const onMove = (ev: PointerEvent) => {
      const dx = ev.clientX - startX;
      const dy = ev.clientY - startY;
      if (!moved && Math.hypot(dx, dy) < 5) return;

      if (!moved) {
        moved = true;
        target.classList.add("is-dragging");
        target.setPointerCapture(ev.pointerId);
      }

      target.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) scale(1.02)`;

      // Check overlap with siblings for live FLIP reorder
      const items = getItems();
      const draggedIdx = items.indexOf(target);
      for (let i = 0; i < items.length; i++) {
        const sibling = items[i];
        if (sibling === target) continue;
        const rect = sibling.getBoundingClientRect();
        const midX = rect.left + rect.width / 2;
        const midY = rect.top + rect.height / 2;
        const over =
          ev.clientX >= rect.left &&
          ev.clientX <= rect.right &&
          ev.clientY >= rect.top &&
          ev.clientY <= rect.bottom;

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

  // Keyboard accessibility: ArrowUp/ArrowLeft and ArrowDown/ArrowRight reorder focused card
  const onKeyDown = (e: KeyboardEvent) => {
    const item = (e.target as HTMLElement | null)?.closest<HTMLElement>("[data-dui-sortable] > *");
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

/**
 * Progressive enhancement for .dui-menu (mobile drop menu) & .dui-dropdown.
 * Native popover and <details> work with zero JS; this adds focus trapping,
 * body scroll lock, aria-expanded sync, Esc/outside-click close, and link-click close.
 */
export function bindMenus(root: ParentNode = document): () => void {
  const cleanups: Array<() => void> = [];
  const FOCUSABLE = 'a[href], button:not([disabled]), summary, input:not([disabled]), [tabindex]:not([tabindex="-1"])';

  root.querySelectorAll<HTMLElement>("[data-dui-menu], .dui-menu").forEach((menu) => {
    if (menu.dataset.duiMenuBound) return;
    menu.dataset.duiMenuBound = "1";

    const toggle = menu.querySelector<HTMLButtonElement>(".dui-menu-toggle");
    const panel = menu.querySelector<HTMLElement>(".dui-menu-panel");
    if (!toggle || !panel) return;

    const header = menu.closest<HTMLElement>(".dui-header");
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
      const p = panel as HTMLElement & { hidePopover?: () => void };
      if (typeof p.hidePopover === "function") {
        try { p.hidePopover(); } catch { /* noop */ }
      }
      menu.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
      document.documentElement.classList.remove("dui-menu-open");
    };

    const onToggle = (e: Event) => {
      const te = e as ToggleEvent;
      const open = te.newState === "open";
      syncHeaderHeight();
      menu.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", String(open));
      document.documentElement.classList.toggle("dui-menu-open", open);

      if (open) {
        panel.querySelectorAll<HTMLElement>(".dui-segmented").forEach((seg) => {
          seg.dispatchEvent(new CustomEvent("dui:measure"));
        });
      } else if (panel.contains(document.activeElement)) {
        toggle.focus();
      }
    };

    const onPanelClick = (e: MouseEvent) => {
      const link = (e.target as HTMLElement | null)?.closest<HTMLAnchorElement>("a[href]");
      if (link && isOpen() && window.innerWidth <= 768) {
        closePanel();
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (!isOpen() || window.innerWidth > 768) return;
      if (e.key === "Escape") {
        closePanel();
        toggle.focus();
        return;
      }
      if (e.key !== "Tab") return;

      const focusables = [toggle, ...Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE))].filter(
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

  const dropdowns = Array.from(root.querySelectorAll<HTMLDetailsElement>("[data-dui-dropdown], .dui-dropdown"));
  if (dropdowns.length > 0) {
    const onDocClick = (e: MouseEvent) => {
      const target = e.target as Node | null;
      dropdowns.forEach((dd) => {
        if (!dd.open) return;
        if (target && !dd.contains(target)) {
          dd.open = false;
        } else if (target instanceof Element && target.closest(".dui-dropdown-panel a[href]")) {
          dd.open = false;
        }
      });
    };

    const onDocKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      dropdowns.forEach((dd) => {
        if (dd.open) {
          dd.open = false;
          dd.querySelector<HTMLElement>("summary")?.focus();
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

/**
 * Sliding indicator for .dui-segmented controls.
 * Animates only transform (translate3d + scaleX) for zero layout thrash.
 */
export function bindSegmented(root: ParentNode = document): () => void {
  const cleanups: Array<() => void> = [];

  root.querySelectorAll<HTMLElement>("[data-dui-segmented], .dui-segmented").forEach((seg) => {
    if (seg.dataset.duiSegBound) return;
    seg.dataset.duiSegBound = "1";

    let indicator = seg.querySelector<HTMLElement>(".dui-segmented-indicator");
    if (!indicator) {
      indicator = document.createElement("span");
      indicator.className = "dui-segmented-indicator";
      indicator.setAttribute("aria-hidden", "true");
      seg.prepend(indicator);
    }

    const measure = (instant = false) => {
      const active = seg.querySelector<HTMLElement>(
        '.dui-segmented-btn[aria-pressed="true"], .dui-segmented-btn[aria-checked="true"], .dui-segmented-btn.is-active'
      );
      if (!active || active.offsetWidth === 0) return;
      const x = active.offsetLeft - 2;
      const w = active.offsetWidth;
      if (instant && !seg.classList.contains("is-measuring")) seg.classList.add("is-measuring");
      indicator!.style.transform = "translate3d(" + x + "px, 0, 0) scaleX(" + w + ")";
      if (!seg.classList.contains("is-ready")) seg.classList.add("is-ready");
      if (instant) {
        void indicator!.offsetWidth;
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

/**
 * Highlights the current section in [data-dui-sidenav] and .dui-toc anchor lists.
 * Plain anchor links without JS. Uses IntersectionObserver; no scroll listeners.
 */
export function bindSidenav(root: ParentNode = document): () => void {
  if (typeof IntersectionObserver === "undefined") return () => {};
  const links = Array.from(root.querySelectorAll<HTMLAnchorElement>("[data-dui-sidenav] a[href^='#'], .dui-toc a[href^='#']"));
  if (!links.length) return () => {};
  const ids = Array.from(new Set(links.map((a) => decodeURIComponent(a.hash.slice(1))).filter(Boolean)));
  const targets = ids.map((id) => document.getElementById(id)).filter((el): el is HTMLElement => Boolean(el));
  if (!targets.length) return () => {};

  const setActive = (id: string) => {
    links.forEach((a) => {
      if (decodeURIComponent(a.hash.slice(1)) === id) a.setAttribute("aria-current", "location");
      else a.removeAttribute("aria-current");
    });
  };

  const visible = new Map<string, number>();
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) visible.set(entry.target.id, entry.boundingClientRect.top);
        else visible.delete(entry.target.id);
      }
      let best: string | null = null;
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

/**
 * Optional tooltip binding for .dui-uptime strips.
 * Reads data-label or aria-label from each .dui-uptime-bar on hover, focus, or click.
 */
export function bindUptimeBars(root: ParentNode = document): () => void {
  const cleanups: Array<() => void> = [];

  root.querySelectorAll<HTMLElement>("[data-dui-uptime], .dui-uptime").forEach((wrap) => {
    if (wrap.dataset.duiUptimeBound) return;
    const tip = wrap.querySelector<HTMLElement>(".dui-uptime-tip");
    if (!tip) return;
    wrap.dataset.duiUptimeBound = "1";
    const defaultText = tip.textContent || "";

    const show = (e: Event) => {
      const bar = (e.target as HTMLElement | null)?.closest<HTMLElement>(".dui-uptime-bar");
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

export interface ConsentOptions {
  storageKey?: string;
  onChoice?: (choice: string) => void;
}

/**
 * Generic consent banner controller.
 * Remembers the user's choice in localStorage and dispatches a "dui:consent" CustomEvent.
 * Contains no analytics code.
 */
export function bindConsent(root: ParentNode = document, options: ConsentOptions = {}): () => void {
  const cleanups: Array<() => void> = [];

  root.querySelectorAll<HTMLElement>("[data-dui-consent-banner]").forEach((banner) => {
    if (banner.dataset.duiConsentBound) return;
    banner.dataset.duiConsentBound = "1";

    const key = banner.dataset.storageKey || options.storageKey || "dui-consent";
    const isPreview = banner.hasAttribute("data-dui-consent-preview");
    const status = banner.querySelector<HTMLElement>("[data-dui-consent-status]");

    if (!isPreview) {
      let saved: string | null = null;
      try {
        saved = window.localStorage.getItem(key);
      } catch {}
      banner.hidden = Boolean(saved);
    }

    const onClick = (e: MouseEvent) => {
      const btn = (e.target as HTMLElement | null)?.closest<HTMLElement>("[data-dui-consent]");
      if (!btn || !banner.contains(btn)) return;
      const choice = btn.dataset.duiConsent || "";
      if (!choice) return;

      if (!isPreview) {
        try {
          window.localStorage.setItem(key, choice);
        } catch {}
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

/**
 * Choice chips toggle controller for single or multi-select chip groups.
 * Set data-dui-chips="single" for radio-like single selection, or "multi" (default) for multi-select.
 */
export function bindChips(root: ParentNode = document): () => void {
  const cleanups: Array<() => void> = [];

  root.querySelectorAll<HTMLElement>("[data-dui-chips]").forEach((group) => {
    if (group.dataset.duiChipsBound) return;
    group.dataset.duiChipsBound = "1";

    const mode = group.dataset.duiChips === "single" ? "single" : "multi";

    const onClick = (e: MouseEvent) => {
      const chip = (e.target as HTMLElement | null)?.closest<HTMLButtonElement>(".dui-chip");
      if (!chip || !group.contains(chip)) return;

      const chips = Array.from(group.querySelectorAll<HTMLButtonElement>(".dui-chip"));
      const currentlyPressed = chip.getAttribute("aria-pressed") === "true";

      if (mode === "single") {
        chips.forEach((c) => c.setAttribute("aria-pressed", String(c === chip ? !currentlyPressed : false)));
      } else {
        chip.setAttribute("aria-pressed", String(!currentlyPressed));
      }

      const values = chips
        .filter((c) => c.getAttribute("aria-pressed") === "true")
        .map((c) => c.dataset.value || c.textContent?.trim() || "");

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
