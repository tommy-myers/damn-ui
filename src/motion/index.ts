import { prefersReducedMotion } from "./easing";
import { ensureGlassFilter } from "./glass";
import { bindChips, bindConsent, bindCopyButtons, bindMenus, bindSegmented, bindSidenav, bindSortable, bindSwitches, bindUptimeBars } from "./interactions";
import { bindNumberFlows } from "./number-flow";
import { observeSplitText } from "./split-text";
import { bindSpringPress } from "./spring";

export { EASING, prefersReducedMotion, type EasingName } from "./easing";
export {
  SPRING_PRESETS,
  solveSpring,
  animateSpringTransform,
  bindSpringPress,
  type SpringConfig,
  type SpringPresetName
} from "./spring";
export { captureLayout, playFlip, flipLayout, type LayoutSnapshot } from "./flip";
export { NumberFlow, createNumberFlow, bindNumberFlows, type NumberFlowOptions } from "./number-flow";
export { splitText, observeSplitText, type SplitTextOptions } from "./split-text";
export { ensureGlassFilter } from "./glass";
export {
  bindSwitches,
  setButtonState,
  bindCopyButtons,
  setProgress,
  bindSortable,
  bindMenus,
  bindSidenav,
  bindSegmented,
  bindUptimeBars,
  bindConsent,
  bindChips,
  type ConsentOptions,
  type ButtonMorphState
} from "./interactions";

export type ThemePreset = "outage" | "caller";
export type DensityMode = "default" | "comfort";
export type ToastTone = "info" | "good" | "warn" | "bad";

export interface RevealOptions {
  rootMargin?: string;
  threshold?: number;
  once?: boolean;
}

export interface CountUpOptions {
  duration?: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  locale?: string;
}

export interface ScrambleOptions {
  duration?: number;
  chars?: string;
}

export interface TypewriterOptions {
  speed?: number;
  caret?: boolean;
}

export interface MagneticOptions {
  strength?: number;
}

export interface ToastOptions {
  tone?: ToastTone;
  duration?: number;
}

const DEFAULT_SCRAMBLE_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/#+-";

export function setTheme(theme: ThemePreset, target: HTMLElement = document.documentElement): void {
  const apply = () => target.setAttribute("data-theme", theme);
  if (!prefersReducedMotion() && typeof document !== "undefined" && "startViewTransition" in document) {
    (document as Document & { startViewTransition: (cb: () => void) => void }).startViewTransition(apply);
  } else {
    apply();
  }
}

export function setDensity(mode: DensityMode, target: HTMLElement = document.documentElement): void {
  if (mode === "default") {
    target.removeAttribute("data-density");
  } else {
    target.setAttribute("data-density", mode);
  }
}

export function stagger(root: ParentNode = document, stepMs = 70): void {
  const reduced = prefersReducedMotion();
  root.querySelectorAll<HTMLElement>("[data-dui-stagger]").forEach((container) => {
    const customStep = Number(container.dataset.duiStagger) || stepMs;
    Array.from(container.children).forEach((child, idx) => {
      if (child instanceof HTMLElement) {
        child.style.setProperty("--dui-delay", reduced ? "0ms" : `${idx * customStep}ms`);
      }
    });
  });
}

export function reveal(root: ParentNode = document, options: RevealOptions = {}): () => void {
  const elements = Array.from(root.querySelectorAll<HTMLElement>("[data-dui-reveal]"));
  if (!elements.length) return () => {};

  if (prefersReducedMotion() || typeof IntersectionObserver === "undefined") {
    elements.forEach((el) => el.classList.add("is-visible"));
    return () => {};
  }

  const vh = typeof window !== "undefined" ? window.innerHeight || 0 : 0;
  const pending: HTMLElement[] = [];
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

  if (!pending.length) return () => {};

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

export function countUp(el: HTMLElement, targetValue?: number, options: CountUpOptions = {}): void {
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
  const step = (now: number) => {
    const t = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - t, 3);
    el.textContent = `${prefix}${fmt.format(raw * eased)}${suffix}`;
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

export function observeCounters(root: ParentNode = document): () => void {
  const els = Array.from(root.querySelectorAll<HTMLElement>("[data-dui-count]"));
  if (!els.length) return () => {};

  if (prefersReducedMotion() || typeof IntersectionObserver === "undefined") {
    els.forEach((el) => countUp(el));
    return () => {};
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

export function transitionSection(el: HTMLElement): void {
  if (prefersReducedMotion()) return;
  el.classList.remove("dui-transition-in");
  void el.offsetWidth;
  el.classList.add("dui-transition-in");
}

export function attachMagnetic(root: ParentNode = document, options: MagneticOptions = {}): () => void {
  if (prefersReducedMotion()) return () => {};
  const strength = options.strength ?? 0.2;
  const cleanups: Array<() => void> = [];

  root.querySelectorAll<HTMLElement>("[data-dui-magnetic]").forEach((el) => {
    const onMove = (e: PointerEvent) => {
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

export function attachGlow(root: ParentNode = document): () => void {
  if (prefersReducedMotion()) return () => {};
  const cleanups: Array<() => void> = [];

  root.querySelectorAll<HTMLElement>("[data-dui-glow]").forEach((el) => {
    const onMove = (e: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      el.style.setProperty("--mx", `${e.clientX - rect.left}px`);
      el.style.setProperty("--my", `${e.clientY - rect.top}px`);
    };
    el.addEventListener("pointermove", onMove);
    cleanups.push(() => el.removeEventListener("pointermove", onMove));
  });

  return () => cleanups.forEach((fn) => fn());
}

export function scrambleText(el: HTMLElement, finalText?: string, options: ScrambleOptions = {}): void {
  const target = finalText ?? el.dataset.duiScrambleText ?? el.textContent ?? "";
  el.dataset.duiScrambleText = target;

  if (prefersReducedMotion()) {
    el.textContent = target;
    return;
  }

  const duration = options.duration ?? 680;
  const chars = options.chars ?? DEFAULT_SCRAMBLE_CHARS;
  const start = performance.now();

  const frame = (now: number) => {
    const progress = Math.min(1, (now - start) / duration);
    const revealed = Math.floor(progress * target.length);
    let out = "";
    for (let i = 0; i < target.length; i++) {
      const ch = target[i];
      if (i < revealed || ch === " " || ch === "\n") {
        out += ch;
      } else {
        out += chars[(Math.random() * chars.length) | 0];
      }
    }
    el.textContent = out;
    if (progress < 1) requestAnimationFrame(frame);
    else el.textContent = target;
  };

  requestAnimationFrame(frame);
}

export function typewriter(el: HTMLElement, finalText?: string, options: TypewriterOptions = {}): () => void {
  const target = finalText ?? el.dataset.duiTypewriterText ?? el.textContent ?? "";
  el.dataset.duiTypewriterText = target;

  if (prefersReducedMotion()) {
    el.textContent = target;
    el.classList.remove("dui-caret");
    return () => {};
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

export function showToast(message: string, options: ToastOptions = {}): HTMLElement {
  const { tone = "info", duration = 4200 } = options;
  let stack = document.querySelector<HTMLElement>(".dui-toast-stack");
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
  close.textContent = "×";
  close.addEventListener("click", () => toast.remove());

  toast.append(span, close);
  stack.appendChild(toast);

  if (duration > 0) window.setTimeout(() => toast.remove(), duration);
  return toast;
}

export function bindTabs(root: ParentNode = document): () => void {
  const cleanups: Array<() => void> = [];

  root.querySelectorAll<HTMLElement>('[role="tablist"]').forEach((tablist) => {
    const tabs = Array.from(tablist.querySelectorAll<HTMLElement>('[role="tab"]'));
    const activate = (tab: HTMLElement) => {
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
      const onKey = (e: KeyboardEvent) => {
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

export function bindModals(root: ParentNode = document): () => void {
  const cleanups: Array<() => void> = [];

  root.querySelectorAll<HTMLElement>("[data-dui-modal-open]").forEach((btn) => {
    const onClick = () => {
      const id = btn.dataset.duiModalOpen;
      const dialog = id ? document.getElementById(id) : null;
      if (dialog instanceof HTMLDialogElement) dialog.showModal();
    };
    btn.addEventListener("click", onClick);
    cleanups.push(() => btn.removeEventListener("click", onClick));
  });

  root.querySelectorAll<HTMLElement>("[data-dui-modal-close]").forEach((btn) => {
    const onClick = () => {
      const dialog = btn.closest("dialog");
      if (dialog instanceof HTMLDialogElement) dialog.close();
    };
    btn.addEventListener("click", onClick);
    cleanups.push(() => btn.removeEventListener("click", onClick));
  });

  return () => cleanups.forEach((fn) => fn());
}

export function init(root: ParentNode = document): () => void {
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

  const stopSortables = Array.from(root.querySelectorAll<HTMLElement>("[data-dui-sortable]")).map((el) =>
    bindSortable(el)
  );

  root.querySelectorAll<HTMLElement>("[data-dui-scramble]").forEach((el) => scrambleText(el));
  const stopTypewriters = Array.from(root.querySelectorAll<HTMLElement>("[data-dui-typewriter]")).map((el) =>
    typewriter(el)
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
