/** Custom cubic-bezier easing presets matching Signal UI CSS tokens. */
export const EASING = {
  outExpo: "cubic-bezier(0.16, 1, 0.3, 1)",
  outQuint: "cubic-bezier(0.22, 1, 0.36, 1)",
  inOutQuart: "cubic-bezier(0.76, 0, 0.24, 1)",
  springSoft: "cubic-bezier(0.34, 1.4, 0.64, 1)",
  springSnappy: "cubic-bezier(0.25, 1.6, 0.5, 1)",
  sharp: "cubic-bezier(0.4, 0, 0.2, 1)"
} as const;

export type EasingName = keyof typeof EASING;

/** Returns true when the user prefers reduced motion. */
export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
