const FILTER_ID = "dui-liquid-glass";

/**
 * Injects a lightweight hidden SVG <filter id="dui-liquid-glass"> using feTurbulence + feDisplacementMap
 * for Apple-style liquid-glass edge refraction, with graceful CSS backdrop-filter fallback.
 */
export function ensureGlassFilter(): void {
  if (typeof document === "undefined" || document.getElementById(FILTER_ID)) return;

  const svgNS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(svgNS, "svg");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");
  svg.style.cssText = "position:absolute;width:0;height:0;overflow:hidden;pointer-events:none;";

  svg.innerHTML = `
    <defs>
      <filter id="${FILTER_ID}" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency="0.014 0.018" numOctaves="2" seed="7" result="noise" />
        <feGaussianBlur in="noise" stdDeviation="1.6" result="softNoise" />
        <feDisplacementMap in="SourceGraphic" in2="softNoise" scale="14" xChannelSelector="R" yChannelSelector="G" />
      </filter>
    </defs>
  `;

  document.body.appendChild(svg);
}
