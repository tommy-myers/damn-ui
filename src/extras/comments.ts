export interface CommentHandlers {
  onSubmit?: (text: string, form: HTMLFormElement, container: HTMLElement) => void | Promise<void>;
  onReport?: (entryId: string, button: HTMLElement, container: HTMLElement) => void;
  onLoadMore?: (button: HTMLButtonElement, container: HTMLElement) => void | Promise<void>;
}

/**
 * Optional progressive enhancement for .dui-comments threads.
 * Makes no backend assumptions: provide handlers to wire to your API, or omit for local preview behavior.
 */
export function bindComments(root: ParentNode = document, handlers: CommentHandlers = {}): () => void {
  const cleanups: Array<() => void> = [];

  root.querySelectorAll<HTMLElement>("[data-dui-comments], .dui-comments").forEach((wrap) => {
    if (wrap.dataset.duiCommentsBound) return;
    wrap.dataset.duiCommentsBound = "1";

    const form = wrap.querySelector<HTMLFormElement>(".dui-comment-form");
    const list = wrap.querySelector<HTMLElement>(".dui-comment-list");
    const status = wrap.querySelector<HTMLElement>(".dui-comment-status");

    const onSubmit = async (e: SubmitEvent) => {
      e.preventDefault();
      if (!form) return;
      const textarea = form.querySelector<HTMLTextAreaElement>("textarea");
      const text = (textarea?.value || "").trim();
      if (!text) {
        if (status) status.textContent = "Enter a comment first.";
        textarea?.focus();
        return;
      }

      if (handlers.onSubmit) {
        await handlers.onSubmit(text, form, wrap);
      } else if (list) {
        const li = document.createElement("li");
        li.className = "dui-comment-entry";
        li.dataset.commentId = "local-" + Date.now();

        const meta = document.createElement("div");
        meta.className = "dui-comment-meta";
        const author = document.createElement("span");
        author.className = "dui-comment-author";
        author.textContent = "You";
        const time = document.createElement("time");
        time.className = "dui-comment-time";
        time.textContent = "Just now";
        meta.append(author, time);

        const body = document.createElement("p");
        body.className = "dui-comment-body";
        body.textContent = text;

        li.append(meta, body);
        list.prepend(li);
        if (textarea) textarea.value = "";
        if (status) status.textContent = "Comment posted.";
      }

      wrap.dispatchEvent(new CustomEvent("dui:comment-submit", { bubbles: true, detail: { text } }));
    };

    const onClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const reportBtn = target?.closest<HTMLElement>(".dui-comment-report");
      if (reportBtn && wrap.contains(reportBtn)) {
        const entry = reportBtn.closest<HTMLElement>(".dui-comment-entry");
        const id = entry?.dataset.commentId || "";
        if (handlers.onReport) {
          handlers.onReport(id, reportBtn, wrap);
        } else {
          reportBtn.textContent = "Reported";
          reportBtn.setAttribute("disabled", "");
        }
        wrap.dispatchEvent(new CustomEvent("dui:comment-report", { bubbles: true, detail: { id } }));
        return;
      }

      const moreBtn = target?.closest<HTMLButtonElement>(".dui-comments-more");
      if (moreBtn && wrap.contains(moreBtn)) {
        if (handlers.onLoadMore) {
          handlers.onLoadMore(moreBtn, wrap);
        } else {
          moreBtn.textContent = "No older comments";
          moreBtn.disabled = true;
        }
        wrap.dispatchEvent(new CustomEvent("dui:comments-more", { bubbles: true }));
      }
    };

    form?.addEventListener("submit", onSubmit);
    wrap.addEventListener("click", onClick);

    cleanups.push(() => {
      form?.removeEventListener("submit", onSubmit);
      wrap.removeEventListener("click", onClick);
      delete wrap.dataset.duiCommentsBound;
    });
  });

  return () => cleanups.forEach((fn) => fn());
}
