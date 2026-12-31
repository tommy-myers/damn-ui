export { bindComments, type CommentHandlers } from "./comments";
export { US_TILES, renderTileMap, type UsTile, type TileDatum, type RenderTileMapOptions } from "./tilemap";
export { DEFAULT_GAUGE_TICKS, gaugeFraction, setGaugeValue, bindGauges, type GaugeOptions } from "./gauge";
export declare function initExtras(root?: ParentNode): () => void;
