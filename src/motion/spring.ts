import { prefersReducedMotion } from "./easing";

export interface SpringConfig {
  stiffness?: number;
  damping?: number;
  mass?: number;
  velocity?: number;
  precision?: number;
}

export const SPRING_PRESETS = {
  snappy: { stiffness: 420, damping: 28, mass: 1 },
  bouncy: { stiffness: 320, damping: 18, mass: 1 },
  gentle: { stiffness: 180, damping: 24, mass: 1 },
  stiff: { stiffness: 560, damping: 36, mass: 1 }
} as const;

export type SpringPresetName = keyof typeof SPRING_PRESETS;

/**
 * Integrates a damped harmonic oscillator at 60fps and returns normalized progress samples (0 -> 1)
 * plus total duration in milliseconds, ready to feed directly into WAAPI keyframes.
 */
export function solveSpring(config: SpringConfig = {}): { values: number[]; duration: number } {
  const k = config.stiffness ?? 360;
  const c = config.damping ?? 24;
  const m = Math.max(0.1, config.mass ?? 1);
  const precision = config.precision ?? 0.002;
  const dt = 1 / 60;
  const maxSteps = 240; // 4s safety cap

  let x = 0;
  let v = config.velocity ?? 0;
  const values: number[] = [0];

  for (let i = 1; i <= maxSteps; i++) {
    // Semi-implicit Euler sub-stepped twice for stability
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

  return { values, duration: Math.max(120, Math.round((values.length - 1) * dt * 1000)) };
}

/** Runs a WAAPI transform animation driven by true spring physics. */
export function animateSpringTransform(
  el: HTMLElement,
  from: { x?: number; y?: number; scale?: number; sx?: number; sy?: number },
  to: { x?: number; y?: number; scale?: number; sx?: number; sy?: number } = {},
  config: SpringConfig = SPRING_PRESETS.snappy
): Animation | null {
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

  const frames: Keyframe[] = values.map((p) => {
    const x = fx + (tx - fx) * p;
    const y = fy + (ty - fy) * p;
    const sx = fsx + (tsx - fsx) * p;
    const sy = fsy + (tsy - fsy) * p;
    return { transform: `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(${sx.toFixed(4)}, ${sy.toFixed(4)})` };
  });

  return el.animate(frames, { duration, easing: "linear", fill: "none" });
}

/** Attaches springy tactile press feedback to [data-dui-spring-press] elements. */
export function bindSpringPress(root: ParentNode = document): () => void {
  if (prefersReducedMotion()) return () => {};
  const cleanups: Array<() => void> = [];

  root.querySelectorAll<HTMLElement>("[data-dui-spring-press]").forEach((el) => {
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
