export const DEFAULT_GAUGE_TICKS = [0, 5, 10, 25, 50, 100, 250, 500, 1000] as const;

export interface GaugeOptions {
  ticks?: readonly number[];
  startAngle?: number;
  sweep?: number;
  unit?: string;
  decimals?: number;
}

/**
 * Computes piecewise linear fraction (0..1) across non-uniform ticks (log-like feel).
 */
export function gaugeFraction(value: number, ticks: readonly number[] = DEFAULT_GAUGE_TICKS): number {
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

/**
 * Updates a static .dui-gauge SVG element to display a new numeric value.
 * Works statically without JS; call this only when updating dynamically.
 */
export function setGaugeValue(el: HTMLElement, value: number, options: GaugeOptions = {}): void {
  const ticks = options.ticks ?? DEFAULT_GAUGE_TICKS;
  const startAngle = options.startAngle ?? 135;
  const sweep = options.sweep ?? 270;
  const frac = gaugeFraction(value, ticks);

  const fill = el.querySelector<SVGPathElement>(".dui-gauge-fill");
  if (fill) {
    const len = Number(fill.dataset.len || fill.getAttribute("stroke-dasharray") || 584.3);
    fill.setAttribute("stroke-dashoffset", (len * (1 - frac)).toFixed(1));
  }

  const needle = el.querySelector<SVGGElement>(".dui-gauge-needle");
  if (needle) {
    const deg = startAngle + sweep * frac;
    needle.style.transform = "rotate(" + deg.toFixed(1) + "deg)";
  }

  const readout = el.querySelector<SVGTextElement>(".dui-gauge-value");
  if (readout) {
    const decimals = options.decimals ?? (value < 10 && value % 1 !== 0 ? 1 : 0);
    readout.textContent = value.toFixed(decimals);
  }

  if (options.unit) {
    const unitEl = el.querySelector<SVGTextElement>(".dui-gauge-unit");
    if (unitEl) unitEl.textContent = options.unit;
  }

  el.setAttribute("aria-valuenow", String(value));
}

/**
 * Binds any [data-dui-gauge-set] buttons inside a container to update its .dui-gauge.
 */
export function bindGauges(root: ParentNode = document): () => void {
  const cleanups: Array<() => void> = [];

  root.querySelectorAll<HTMLElement>("[data-dui-gauge-controls]").forEach((wrap) => {
    if (wrap.dataset.duiGaugeBound) return;
    wrap.dataset.duiGaugeBound = "1";

    const onClick = (e: MouseEvent) => {
      const btn = (e.target as HTMLElement | null)?.closest<HTMLElement>("[data-dui-gauge-set]");
      if (!btn || !wrap.contains(btn)) return;
      const val = Number(btn.dataset.duiGaugeSet);
      const targetId = btn.dataset.duiGaugeTarget;
      const gauge = targetId
        ? document.getElementById(targetId)
        : wrap.querySelector<HTMLElement>(".dui-gauge");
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
