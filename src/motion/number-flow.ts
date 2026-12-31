import { prefersReducedMotion } from "./easing";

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
export class NumberFlow {
  private el: HTMLElement;
  private fmt: Intl.NumberFormat;
  private prefix: string;
  private suffix: string;
  private currentValue: number;

  constructor(el: HTMLElement, initialValue: number, options: NumberFlowOptions = {}) {
    this.el = el;
    const decimals = options.decimals ?? Number(el.dataset.duiDecimals ?? (String(initialValue).includes(".") ? 1 : 0));
    this.prefix = options.prefix ?? el.dataset.duiPrefix ?? "";
    this.suffix = options.suffix ?? el.dataset.duiSuffix ?? "";
    this.fmt = new Intl.NumberFormat(options.locale, {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    });
    this.currentValue = initialValue;
    this.el.classList.add("dui-nf");
    this.render(initialValue, true);
  }

  public get value(): number {
    return this.currentValue;
  }

  public update(nextValue: number): void {
    this.currentValue = nextValue;
    this.render(nextValue, false);
  }

  private render(val: number, instant: boolean): void {
    const formatted = `${this.prefix}${this.fmt.format(val)}${this.suffix}`;
    this.el.setAttribute("aria-label", formatted);

    if (prefersReducedMotion()) {
      this.el.textContent = formatted;
      return;
    }

    const chars = Array.from(formatted);
    const existing = Array.from(this.el.children) as HTMLElement[];

    // Rebuild structure cleanly if character layout length or symbol positions changed
    const sameShape =
      existing.length === chars.length &&
      chars.every((ch, i) => {
        const isDigit = ch >= "0" && ch <= "9";
        return isDigit ? existing[i].classList.contains("dui-nf-slot") : existing[i].classList.contains("dui-nf-symbol");
      });

    if (!sameShape) {
      this.el.innerHTML = "";
      for (const ch of chars) {
        if (ch >= "0" && ch <= "9") {
          const slot = document.createElement("span");
          slot.className = "dui-nf-slot";
          slot.setAttribute("aria-hidden", "true");

          const reel = document.createElement("span");
          reel.className = "dui-nf-reel";
          for (let d = 0; d <= 9; d++) {
            const cell = document.createElement("span");
            cell.className = "dui-nf-digit";
            cell.textContent = String(d);
            reel.appendChild(cell);
          }

          const digit = Number(ch);
          reel.style.transform = instant ? `translate3d(0, -${digit * 10}%, 0)` : "translate3d(0, 0%, 0)";
          slot.appendChild(reel);
          this.el.appendChild(slot);

          if (!instant) {
            requestAnimationFrame(() => {
              reel.style.transform = `translate3d(0, -${digit * 10}%, 0)`;
            });
          }
        } else {
          const sym = document.createElement("span");
          sym.className = "dui-nf-symbol";
          sym.setAttribute("aria-hidden", "true");
          sym.textContent = ch;
          this.el.appendChild(sym);
        }
      }
      return;
    }

    chars.forEach((ch, i) => {
      const node = existing[i];
      if (ch >= "0" && ch <= "9") {
        const reel = node.firstElementChild as HTMLElement | null;
        if (reel) {
          reel.style.transform = `translate3d(0, -${Number(ch) * 10}%, 0)`;
        }
      } else {
        node.textContent = ch;
      }
    });
  }
}

export function createNumberFlow(el: HTMLElement, initialValue?: number, options: NumberFlowOptions = {}): NumberFlow {
  const val = initialValue ?? Number(el.dataset.duiNumberFlow ?? el.textContent?.replace(/[^0-9.-]/g, "") ?? 0);
  return new NumberFlow(el, Number.isFinite(val) ? val : 0, options);
}

export function bindNumberFlows(root: ParentNode = document): Map<HTMLElement, NumberFlow> {
  const instances = new Map<HTMLElement, NumberFlow>();
  root.querySelectorAll<HTMLElement>("[data-dui-number-flow]").forEach((el) => {
    instances.set(el, createNumberFlow(el));
  });
  return instances;
}
