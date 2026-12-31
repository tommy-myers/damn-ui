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
