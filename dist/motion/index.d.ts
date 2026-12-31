export { EASING, prefersReducedMotion, type EasingName } from "./easing";
export { SPRING_PRESETS, solveSpring, animateSpringTransform, bindSpringPress, type SpringConfig, type SpringPresetName } from "./spring";
export { captureLayout, playFlip, flipLayout, type LayoutSnapshot } from "./flip";
export { NumberFlow, createNumberFlow, bindNumberFlows, type NumberFlowOptions } from "./number-flow";
export { splitText, observeSplitText, type SplitTextOptions } from "./split-text";
export { ensureGlassFilter } from "./glass";
export { bindSwitches, setButtonState, bindCopyButtons, setProgress, bindSortable, bindMenus, bindSidenav, bindSegmented, bindUptimeBars, bindConsent, bindChips, type ConsentOptions, type ButtonMorphState } from "./interactions";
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
export declare function setTheme(theme: ThemePreset, target?: HTMLElement): void;
export declare function setDensity(mode: DensityMode, target?: HTMLElement): void;
export declare function stagger(root?: ParentNode, stepMs?: number): void;
export declare function reveal(root?: ParentNode, options?: RevealOptions): () => void;
export declare function countUp(el: HTMLElement, targetValue?: number, options?: CountUpOptions): void;
export declare function observeCounters(root?: ParentNode): () => void;
export declare function transitionSection(el: HTMLElement): void;
export declare function attachMagnetic(root?: ParentNode, options?: MagneticOptions): () => void;
export declare function attachGlow(root?: ParentNode): () => void;
export declare function scrambleText(el: HTMLElement, finalText?: string, options?: ScrambleOptions): void;
export declare function typewriter(el: HTMLElement, finalText?: string, options?: TypewriterOptions): () => void;
export declare function showToast(message: string, options?: ToastOptions): HTMLElement;
export declare function bindTabs(root?: ParentNode): () => void;
export declare function bindModals(root?: ParentNode): () => void;
export declare function init(root?: ParentNode): () => void;
