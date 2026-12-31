import { type SpringConfig } from "./spring";
export type LayoutSnapshot = Map<HTMLElement, DOMRect>;
/** Captures bounding rects of elements before a DOM layout change (First). */
export declare function captureLayout(elements: Iterable<HTMLElement>): LayoutSnapshot;
/** Animates elements smoothly from their captured rects to their new layout rects (Invert + Play). */
export declare function playFlip(snapshot: LayoutSnapshot, config?: SpringConfig, options?: {
    scale?: boolean;
}): void;
/** Captures layout, runs a synchronous DOM mutation (reorder/filter/expand), and spring-glides items. */
export declare function flipLayout(elements: Iterable<HTMLElement>, mutate: () => void, config?: SpringConfig, options?: {
    scale?: boolean;
}): void;
