export interface SpringConfig {
    stiffness?: number;
    damping?: number;
    mass?: number;
    velocity?: number;
    precision?: number;
}
export declare const SPRING_PRESETS: {
    readonly snappy: {
        readonly stiffness: 420;
        readonly damping: 28;
        readonly mass: 1;
    };
    readonly bouncy: {
        readonly stiffness: 320;
        readonly damping: 18;
        readonly mass: 1;
    };
    readonly gentle: {
        readonly stiffness: 180;
        readonly damping: 24;
        readonly mass: 1;
    };
    readonly stiff: {
        readonly stiffness: 560;
        readonly damping: 36;
        readonly mass: 1;
    };
};
export type SpringPresetName = keyof typeof SPRING_PRESETS;
/**
 * Integrates a damped harmonic oscillator at 60fps and returns normalized progress samples (0 -> 1)
 * plus total duration in milliseconds, ready to feed directly into WAAPI keyframes.
 */
export declare function solveSpring(config?: SpringConfig): {
    values: number[];
    duration: number;
};
/** Runs a WAAPI transform animation driven by true spring physics. */
export declare function animateSpringTransform(el: HTMLElement, from: {
    x?: number;
    y?: number;
    scale?: number;
    sx?: number;
    sy?: number;
}, to?: {
    x?: number;
    y?: number;
    scale?: number;
    sx?: number;
    sy?: number;
}, config?: SpringConfig): Animation | null;
/** Attaches springy tactile press feedback to [data-dui-spring-press] elements. */
export declare function bindSpringPress(root?: ParentNode): () => void;
