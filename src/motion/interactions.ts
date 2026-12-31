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
