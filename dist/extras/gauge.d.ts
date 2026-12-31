export declare const DEFAULT_GAUGE_TICKS: readonly [0, 5, 10, 25, 50, 100, 250, 500, 1000];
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
export declare function gaugeFraction(value: number, ticks?: readonly number[]): number;
/**
 * Updates a static .dui-gauge SVG element to display a new numeric value.
 * Works statically without JS; call this only when updating dynamically.
 */
export declare function setGaugeValue(el: HTMLElement, value: number, options?: GaugeOptions): void;
/**
 * Binds any [data-dui-gauge-set] buttons inside a container to update its .dui-gauge.
 */
export declare function bindGauges(root?: ParentNode): () => void;
