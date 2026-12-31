import { EASING, prefersReducedMotion } from "./easing";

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
export function splitText(el: HTMLElement, options: SplitTextOptions = {}): void {
  const original = el.dataset.duiSplitSource ?? el.textContent ?? "";
  el.dataset.duiSplitSource = original;
  el.setAttribute("aria-label", original.trim());

  if (prefersReducedMotion() || typeof el.animate !== "function") {
    el.textContent = original;
    return;
  }

  const mode = options.mode ?? (el.dataset.duiSplit === "words" ? "words" : "chars");
  const staggerMs = options.staggerMs ?? (mode === "words" ? 65 : 26);
  const durationMs = options.durationMs ?? 560;
  const blurPx = options.blurPx ?? 8;

  el.innerHTML = "";
  let animIndex = 0;

  const animateUnit = (span: HTMLElement) => {
    span.animate(
      [
        { opacity: 0, transform: "translate3d(0, 0.42em, 0)", filter: `blur(${blurPx}px)` },
        { opacity: 1, transform: "translate3d(0, 0, 0)", filter: "blur(0px)" }
      ],
      {
        duration: durationMs,
        delay: animIndex * staggerMs,
        easing: EASING.outExpo,
        fill: "both"
      }
    );
    animIndex += 1;
  };

  const tokens = original.split(/(\s+)/);
  for (const token of tokens) {
    if (!token) continue;
    if (/^\s+$/.test(token)) {
      el.appendChild(document.createTextNode(token));
      continue;
    }

    if (mode === "words") {
      const span = document.createElement("span");
      span.className = "dui-split-unit";
      span.setAttribute("aria-hidden", "true");
      span.textContent = token;
      el.appendChild(span);
      animateUnit(span);
    } else {
      const wordWrap = document.createElement("span");
      wordWrap.style.display = "inline-block";
      wordWrap.style.whiteSpace = "nowrap";
      wordWrap.setAttribute("aria-hidden", "true");
      for (const ch of Array.from(token)) {
        const span = document.createElement("span");
        span.className = "dui-split-unit";
        span.textContent = ch;
        wordWrap.appendChild(span);
        animateUnit(span);
      }
      el.appendChild(wordWrap);
    }
  }
}

export function observeSplitText(root: ParentNode = document): () => void {
  const els = Array.from(root.querySelectorAll<HTMLElement>("[data-dui-split]"));
  if (!els.length) return () => {};

  if (prefersReducedMotion() || typeof IntersectionObserver === "undefined") {
    els.forEach((el) => splitText(el));
    return () => {};
  }

  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting && entry.target instanceof HTMLElement) {
          splitText(entry.target);
          io.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.15 }
  );

  els.forEach((el) => io.observe(el));
  return () => io.disconnect();
}
