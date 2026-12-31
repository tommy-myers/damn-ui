import { bindComments } from "./comments";
import { bindGauges } from "./gauge";

export { bindComments, type CommentHandlers } from "./comments";
export { US_TILES, renderTileMap, type UsTile, type TileDatum, type RenderTileMapOptions } from "./tilemap";
export { DEFAULT_GAUGE_TICKS, gaugeFraction, setGaugeValue, bindGauges, type GaugeOptions } from "./gauge";

export function initExtras(root: ParentNode = document): () => void {
  const stopComments = bindComments(root);
  const stopGauges = bindGauges(root);
  return () => {
    stopComments();
    stopGauges();
  };
}
