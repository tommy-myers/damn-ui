export interface UsTile {
  abbr: string;
  name: string;
  x: number;
  y: number;
}

/** 12x8 US cartogram tile coordinates (50 states + DC + PR). */
export const US_TILES: readonly UsTile[] = [
  { abbr: "AK", name: "Alaska", x: 0, y: 0 },
  { abbr: "ME", name: "Maine", x: 11, y: 0 },
  { abbr: "WI", name: "Wisconsin", x: 6, y: 1 },
  { abbr: "VT", name: "Vermont", x: 10, y: 1 },
  { abbr: "NH", name: "New Hampshire", x: 11, y: 1 },
  { abbr: "WA", name: "Washington", x: 0, y: 2 },
  { abbr: "ID", name: "Idaho", x: 1, y: 2 },
  { abbr: "MT", name: "Montana", x: 2, y: 2 },
  { abbr: "ND", name: "North Dakota", x: 3, y: 2 },
  { abbr: "MN", name: "Minnesota", x: 4, y: 2 },
  { abbr: "IL", name: "Illinois", x: 5, y: 2 },
  { abbr: "MI", name: "Michigan", x: 6, y: 2 },
  { abbr: "NY", name: "New York", x: 8, y: 2 },
  { abbr: "MA", name: "Massachusetts", x: 9, y: 2 },
  { abbr: "OR", name: "Oregon", x: 0, y: 3 },
  { abbr: "NV", name: "Nevada", x: 1, y: 3 },
  { abbr: "WY", name: "Wyoming", x: 2, y: 3 },
  { abbr: "SD", name: "South Dakota", x: 3, y: 3 },
  { abbr: "IA", name: "Iowa", x: 4, y: 3 },
  { abbr: "IN", name: "Indiana", x: 5, y: 3 },
  { abbr: "OH", name: "Ohio", x: 6, y: 3 },
  { abbr: "PA", name: "Pennsylvania", x: 7, y: 3 },
  { abbr: "NJ", name: "New Jersey", x: 8, y: 3 },
  { abbr: "CT", name: "Connecticut", x: 9, y: 3 },
  { abbr: "RI", name: "Rhode Island", x: 10, y: 3 },
  { abbr: "CA", name: "California", x: 0, y: 4 },
  { abbr: "UT", name: "Utah", x: 1, y: 4 },
  { abbr: "CO", name: "Colorado", x: 2, y: 4 },
  { abbr: "NE", name: "Nebraska", x: 3, y: 4 },
  { abbr: "MO", name: "Missouri", x: 4, y: 4 },
  { abbr: "KY", name: "Kentucky", x: 5, y: 4 },
  { abbr: "WV", name: "West Virginia", x: 6, y: 4 },
  { abbr: "VA", name: "Virginia", x: 7, y: 4 },
  { abbr: "MD", name: "Maryland", x: 8, y: 4 },
  { abbr: "DE", name: "Delaware", x: 9, y: 4 },
  { abbr: "AZ", name: "Arizona", x: 1, y: 5 },
  { abbr: "NM", name: "New Mexico", x: 2, y: 5 },
  { abbr: "KS", name: "Kansas", x: 3, y: 5 },
  { abbr: "AR", name: "Arkansas", x: 4, y: 5 },
  { abbr: "TN", name: "Tennessee", x: 5, y: 5 },
  { abbr: "NC", name: "North Carolina", x: 7, y: 5 },
  { abbr: "DC", name: "Washington, DC", x: 8, y: 5 },
  { abbr: "OK", name: "Oklahoma", x: 3, y: 6 },
  { abbr: "LA", name: "Louisiana", x: 4, y: 6 },
  { abbr: "MS", name: "Mississippi", x: 5, y: 6 },
  { abbr: "AL", name: "Alabama", x: 6, y: 6 },
  { abbr: "GA", name: "Georgia", x: 7, y: 6 },
  { abbr: "SC", name: "South Carolina", x: 8, y: 6 },
  { abbr: "HI", name: "Hawaii", x: 0, y: 7 },
  { abbr: "TX", name: "Texas", x: 3, y: 7 },
  { abbr: "FL", name: "Florida", x: 7, y: 7 },
  { abbr: "PR", name: "Puerto Rico", x: 9, y: 7 }
];

export interface TileDatum {
  level: 0 | 1 | 2 | 3 | 4 | 5;
  label?: string;
  href?: string;
}

export interface RenderTileMapOptions {
  legend?: readonly string[];
  onSelect?: (tile: UsTile, datum: TileDatum | undefined) => void;
}

const DEFAULT_LEGEND = ["Quiet", "Low", "Normal", "Elevated", "High", "Surge"];

/**
 * Renders the US tile cartogram into a container element with zero map libraries.
 */
export function renderTileMap(
  container: HTMLElement,
  data: Record<string, TileDatum | number> = {},
  options: RenderTileMapOptions = {}
): void {
  container.classList.add("dui-tilemap");
  container.replaceChildren();

  const grid = document.createElement("div");
  grid.className = "dui-tilemap-grid";
  grid.setAttribute("role", "group");
  grid.setAttribute("aria-label", "US regional activity tile map");

  for (const tile of US_TILES) {
    const raw = data[tile.abbr];
    const datum: TileDatum =
      typeof raw === "number"
        ? { level: Math.max(0, Math.min(5, Math.round(raw))) as TileDatum["level"] }
        : raw || { level: 0 };

    const el = document.createElement(datum.href ? "a" : "button");
    el.className = "dui-tile";
    el.style.setProperty("--x", String(tile.x));
    el.style.setProperty("--y", String(tile.y));
    el.dataset.state = tile.abbr;
    el.dataset.level = String(datum.level);
    el.textContent = tile.abbr;
    const title = datum.label ? tile.name + ": " + datum.label : tile.name + " (Level " + datum.level + ")";
    el.setAttribute("aria-label", title);
    el.title = title;

    if (el instanceof HTMLAnchorElement && datum.href) {
      el.href = datum.href;
    } else if (el instanceof HTMLButtonElement) {
      el.type = "button";
    }

    el.addEventListener("click", () => {
      options.onSelect?.(tile, datum);
      container.dispatchEvent(new CustomEvent("dui:tile-select", { bubbles: true, detail: { tile, datum } }));
    });

    grid.appendChild(el);
  }

  container.appendChild(grid);

  const labels = options.legend ?? DEFAULT_LEGEND;
  if (labels.length > 0) {
    const legend = document.createElement("div");
    legend.className = "dui-tilemap-legend";
    labels.forEach((lbl, idx) => {
      const span = document.createElement("span");
      span.className = "dui-tilemap-swatch";
      const sw = document.createElement("i");
      sw.dataset.level = String(idx);
      sw.setAttribute("aria-hidden", "true");
      span.append(sw, document.createTextNode(lbl));
      legend.appendChild(span);
    });
    container.appendChild(legend);
  }
}
