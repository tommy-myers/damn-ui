import { prefersReducedMotion } from "./easing";
import { animateSpringTransform, SPRING_PRESETS, type SpringConfig } from "./spring";

export type LayoutSnapshot = Map<HTMLElement, DOMRect>;

/** Captures bounding rects of elements before a DOM layout change (First). */
export function captureLayout(elements: Iterable<HTMLElement>): LayoutSnapshot {
  const map: LayoutSnapshot = new Map();
  for (const el of elements) {
    map.set(el, el.getBoundingClientRect());
  }
  return map;
}

/** Animates elements smoothly from their captured rects to their new layout rects (Invert + Play). */
export function playFlip(
  snapshot: LayoutSnapshot,
  config: SpringConfig = SPRING_PRESETS.snappy,
  options: { scale?: boolean } = {}
): void {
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

/** Captures layout, runs a synchronous DOM mutation (reorder/filter/expand), and spring-glides items. */
export function flipLayout(
  elements: Iterable<HTMLElement>,
  mutate: () => void,
  config: SpringConfig = SPRING_PRESETS.snappy,
  options: { scale?: boolean } = {}
): void {
  const list = Array.from(elements);
  const snap = captureLayout(list);
  mutate();
  playFlip(snap, config, options);
}
