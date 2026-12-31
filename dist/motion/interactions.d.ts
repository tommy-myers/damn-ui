export type ButtonMorphState = "idle" | "loading" | "success" | "error";
/** Binds bouncy ARIA switch toggles ([role="switch"].dui-switch) with spring thumb feedback. */
export declare function bindSwitches(root?: ParentNode): () => void;
/** Morphs a button cleanly between idle -> loading -> success -> error states. */
export declare function setButtonState(btn: HTMLButtonElement, state: ButtonMorphState, label?: string): void;
/** Binds [data-dui-copy] buttons for one-click copy-to-clipboard with checkmark morph. */
export declare function bindCopyButtons(root?: ParentNode): () => void;
/** Updates a .dui-progress bar smoothly (0 to 100). */
export declare function setProgress(el: HTMLElement, percent: number): void;
/**
 * Dependency-free drag-to-reorder cards with live FLIP sibling gliding and spring settle on drop.
 * Also supports keyboard ArrowUp/ArrowDown reordering when focused.
 */
export declare function bindSortable(container: HTMLElement, onReorder?: (items: HTMLElement[]) => void): () => void;
/**
 * Progressive enhancement for .dui-menu (mobile drop menu) & .dui-dropdown.
 * Native popover and <details> work with zero JS; this adds focus trapping,
 * body scroll lock, aria-expanded sync, Esc/outside-click close, and link-click close.
 */
export declare function bindMenus(root?: ParentNode): () => void;
/**
 * Sliding indicator for .dui-segmented controls.
 * Animates only transform (translate3d + scaleX) for zero layout thrash.
 */
export declare function bindSegmented(root?: ParentNode): () => void;
/**
 * Highlights the current section in [data-dui-sidenav] and .dui-toc anchor lists.
 * Plain anchor links without JS. Uses IntersectionObserver; no scroll listeners.
 */
export declare function bindSidenav(root?: ParentNode): () => void;
