export interface UsTile {
    abbr: string;
    name: string;
    x: number;
    y: number;
}
/** 12x8 US cartogram tile coordinates (50 states + DC + PR). */
export declare const US_TILES: readonly UsTile[];
export interface TileDatum {
    level: 0 | 1 | 2 | 3 | 4 | 5;
    label?: string;
    href?: string;
}
export interface RenderTileMapOptions {
    legend?: readonly string[];
    onSelect?: (tile: UsTile, datum: TileDatum | undefined) => void;
}
/**
 * Renders the US tile cartogram into a container element with zero map libraries.
 */
export declare function renderTileMap(container: HTMLElement, data?: Record<string, TileDatum | number>, options?: RenderTileMapOptions): void;
