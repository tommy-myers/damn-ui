export interface NumberFlowOptions {
    decimals?: number;
    prefix?: string;
    suffix?: string;
    locale?: string;
}
/**
 * NumberFlow-style per-digit rolling counter with aligned non-digit symbols.
 * Only animates transform on digit reels (60fps compositor-friendly).
 */
export declare class NumberFlow {
    private el;
    private fmt;
    private prefix;
    private suffix;
    private currentValue;
    constructor(el: HTMLElement, initialValue: number, options?: NumberFlowOptions);
    get value(): number;
    update(nextValue: number): void;
    private render;
}
export declare function createNumberFlow(el: HTMLElement, initialValue?: number, options?: NumberFlowOptions): NumberFlow;
export declare function bindNumberFlows(root?: ParentNode): Map<HTMLElement, NumberFlow>;
