/** Custom cubic-bezier easing presets matching Signal UI CSS tokens. */
export declare const EASING: {
    readonly outExpo: "cubic-bezier(0.16, 1, 0.3, 1)";
    readonly outQuint: "cubic-bezier(0.22, 1, 0.36, 1)";
    readonly inOutQuart: "cubic-bezier(0.76, 0, 0.24, 1)";
    readonly springSoft: "cubic-bezier(0.34, 1.4, 0.64, 1)";
    readonly springSnappy: "cubic-bezier(0.25, 1.6, 0.5, 1)";
    readonly sharp: "cubic-bezier(0.4, 0, 0.2, 1)";
};
export type EasingName = keyof typeof EASING;
/** Returns true when the user prefers reduced motion. */
export declare function prefersReducedMotion(): boolean;
