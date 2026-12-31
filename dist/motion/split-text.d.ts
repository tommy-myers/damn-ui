export interface SplitTextOptions {
    mode?: "chars" | "words";
    staggerMs?: number;
    durationMs?: number;
    blurPx?: number;
}
/**
 * Splits a heading into characters or words and animates them in with blur + rise + stagger via WAAPI.
 * Wraps character runs inside nowrap word spans so words never break mid-word on wrap.
 * Preserves full screen-reader accessibility via aria-label.
 */
export declare function splitText(el: HTMLElement, options?: SplitTextOptions): void;
export declare function observeSplitText(root?: ParentNode): () => void;
