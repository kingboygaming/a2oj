"use client";

import { useMemo } from "react";
import { BatchSpriteRenderer } from "./SpriteRenderer";
import { projectRenderTo2D } from "./coords2d";
import { getBiomeAtWorld, type BiomeType } from "@/components/world3d/terrain/BiomeManager";
import { METERS_PER_RENDER_UNIT, TERRAIN_SIZE_UNITS } from "@/lib/world-coordinates";

export interface Terrain2DProps {
  /** Player's WorldBase.coordinateX (metres). Anchors the procedural terrain. */
  worldOffsetX?: number;
  /** Player's WorldBase.coordinateZ (metres). */
  worldOffsetZ?: number;
}

const TILE_SIZE = 16;

const BIOME_TO_SPRITE: Record<BiomeType, string> = {
  GRASSLAND: "terrain_grassland",
  FOREST: "terrain_grassland",
  MOUNTAIN: "terrain_mountain",
  DESERT: "terrain_desert",
  RIVER: "terrain_river",
  LAKE: "terrain_lake",
  COAST: "terrain_coast",
};

const TERRAIN_SPRITE_IDS = [
  "terrain_grassland",
  "terrain_mountain",
  "terrain_desert",
  "terrain_river",
  "terrain_lake",
  "terrain_coast",
] as const;

type TerrainInstance = {
  id: string;
  position: [number, number, number];
  size: [number, number];
};

export function Terrain2D({ worldOffsetX = 0, worldOffsetZ = 0 }: Terrain2DProps) {
  const batches = useMemo(() => {
    const grouped: Record<string, TerrainInstance[]> = {};
    for (const id of TERRAIN_SPRITE_IDS) {
      grouped[id] = [];
    }

    const half = TERRAIN_SIZE_UNITS / 2;
    const count = Math.floor(TERRAIN_SIZE_UNITS / TILE_SIZE);

    for (let ix = 0; ix < count; ix++) {
      const rx = -half + (ix + 0.5) * TILE_SIZE;
      for (let iz = 0; iz < count; iz++) {
        const rz = -half + (iz + 0.5) * TILE_SIZE;
        const worldX = worldOffsetX + rx * METERS_PER_RENDER_UNIT;
        const worldZ = worldOffsetZ + rz * METERS_PER_RENDER_UNIT;
        const biome = getBiomeAtWorld(worldX, worldZ);
        const spriteId = BIOME_TO_SPRITE[biome.type] ?? "terrain_grassland";

        grouped[spriteId].push({
          id: `t-${ix}-${iz}`,
          position: projectRenderTo2D(rx, rz, "TERRAIN"),
          size: [TILE_SIZE, TILE_SIZE],
        });
      }
    }

    return grouped;
  }, [worldOffsetX, worldOffsetZ]);

  return (
    <group>
      {TERRAIN_SPRITE_IDS.map((spriteId) => {
        const instances = batches[spriteId];
        if (!instances || instances.length === 0) return null;
        return (
          <BatchSpriteRenderer
            key={spriteId}
            spriteId={spriteId}
            instances={instances}
            layer="TERRAIN"
          />
        );
      })}
    </group>
  );
}
