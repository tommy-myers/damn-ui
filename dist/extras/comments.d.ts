export interface CommentHandlers {
    onSubmit?: (text: string, form: HTMLFormElement, container: HTMLElement) => void | Promise<void>;
    onReport?: (entryId: string, button: HTMLElement, container: HTMLElement) => void;
    onLoadMore?: (button: HTMLButtonElement, container: HTMLElement) => void | Promise<void>;
}
/**
 * Optional progressive enhancement for .dui-comments threads.
 * Makes no backend assumptions: provide handlers to wire to your API, or omit for local preview behavior.
 */
export declare function bindComments(root?: ParentNode, handlers?: CommentHandlers): () => void;
