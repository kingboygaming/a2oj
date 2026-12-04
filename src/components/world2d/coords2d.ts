/**
 * A2 Kingdom — 2D Coordinate Projection Helpers
 *
 * Thin projection layer on top of canonical `world-coordinates.ts`.
 * Maps 3D render coordinates (R_x, R_z) to 2D scene coordinates (x, y, z)
 * where North (-Z in 3D) is Up (+Y in 2D) and East (+X) is Right (+X).
 */

import { worldToRender } from "@/lib/world-coordinates";
import { LAYERS, type LayerName } from "./LayerManager";

/**
 * Project canonical 3D render coordinates (R_x, R_z) to 2D scene [x, y, z].
 * `layer` controls Z-ordering (higher layer = closer to camera).
 */
export function projectRenderTo2D(
  renderX: number,
  renderZ: number,
  layer: LayerName | number = "TERRAIN",
  ySortOffset = 0,
): [number, number, number] {
  const layerID = typeof layer === "number" ? layer : LAYERS[layer];
  // Small Z offset per layer (0.1 per layerID) keeps all sprites well within camera near/far [0.1, 2000]
  // while camera sits at z = 100.
  const z = layerID * 0.05 + ySortOffset;
  return [renderX, -renderZ, z];
}

/**
 * Convert world coordinates (metres) directly to 2D scene [x, y, z]
 * relative to the player's anchor base (metres).
 */
export function worldTo2D(
  worldX: number,
  worldZ: number,
  anchorWorldX: number,
  anchorWorldZ: number,
  layer: LayerName | number = "TERRAIN",
  ySortOffset = 0,
): [number, number, number] {
  const { x, z } = worldToRender(worldX, worldZ, anchorWorldX, anchorWorldZ);
  return projectRenderTo2D(x, z, layer, ySortOffset);
}
