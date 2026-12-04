"use client";

import { useMemo } from "react";
import { BatchSpriteRenderer } from "./SpriteRenderer";
import { projectRenderTo2D } from "./coords2d";
import { useGraphicsStore } from "@/components/world3d/engine/useGraphicsStore";
import { getBiomeAtWorld, heightAtRender } from "@/components/world3d/terrain/BiomeManager";
import { METERS_PER_RENDER_UNIT } from "@/lib/world-coordinates";

export interface Vegetation2DProps {
  cityPosition?: [number, number, number];
  worldOffsetX?: number;
  worldOffsetZ?: number;
}

type VegKind = "pine" | "oak" | "bush" | "rock" | "flower";

const VEG_SPRITE_MAP: Record<VegKind, { spriteId: string; baseSize: number }> = {
  pine: { spriteId: "env_tree_pine", baseSize: 3.4 },
  oak: { spriteId: "env_tree_oak", baseSize: 3.4 },
  bush: { spriteId: "env_bush", baseSize: 1.9 },
  rock: { spriteId: "env_rock", baseSize: 1.9 },
  flower: { spriteId: "env_flower", baseSize: 1.4 },
};

const VEG_KINDS: VegKind[] = ["pine", "oak", "bush", "rock", "flower"];
const WORLD_HALF = 120;
const CITY_EXCLUSION_RADIUS = 28;

function seededRandom(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function hashSeed(x: number, z: number): number {
  let h = (Math.floor(x) * 374761393 + Math.floor(z) * 668265263) | 0;
  h = ((h ^ (h >> 13)) * 1274126177) | 0;
  return ((h ^ (h >> 16)) >>> 0) || 42;
}

type VegInstance = {
  id: string;
  position: [number, number, number];
  size: [number, number];
};

export function Vegetation2D({
  cityPosition,
  worldOffsetX = 0,
  worldOffsetZ = 0,
}: Vegetation2DProps) {
  const density = useGraphicsStore((s) => s.settings.vegetationDensity);

  const batches = useMemo(() => {
    const grouped: Record<VegKind, VegInstance[]> = {
      pine: [],
      oak: [],
      bush: [],
      rock: [],
      flower: [],
    };

    const seed = hashSeed(worldOffsetX, worldOffsetZ);
    const rand = seededRandom(seed);
    const step = 4 / Math.max(0.1, density);
    const cx = cityPosition?.[0] ?? 0;
    const cz = cityPosition?.[2] ?? 0;

    let idx = 0;
    for (let x = -WORLD_HALF; x < WORLD_HALF; x += step) {
      for (let z = -WORLD_HALF; z < WORLD_HALF; z += step) {
        const jitterX = x + (rand() - 0.5) * step * 1.5;
        const jitterZ = z + (rand() - 0.5) * step * 1.5;

        const distToCity = Math.hypot(jitterX - cx, jitterZ - cz);
        if (distToCity < CITY_EXCLUSION_RADIUS) continue;

        const worldX = worldOffsetX + jitterX * METERS_PER_RENDER_UNIT;
        const worldZ = worldOffsetZ + jitterZ * METERS_PER_RENDER_UNIT;

        const biome = getBiomeAtWorld(worldX, worldZ);
        if (biome.type === "RIVER" || biome.type === "LAKE") continue;

        const roll = rand();
        if (roll > biome.vegetationDensity * density) continue;

        const height = heightAtRender(jitterX, jitterZ, worldOffsetX, worldOffsetZ);
        if (height < -0.3) continue;

        const typeRoll = rand();
        let kind: VegKind;

        if (biome.type === "FOREST") {
          kind = typeRoll < 0.4 ? "pine" : typeRoll < 0.7 ? "oak" : typeRoll < 0.85 ? "bush" : "flower";
        } else if (biome.type === "MOUNTAIN") {
          kind = typeRoll < 0.6 ? "rock" : typeRoll < 0.85 ? "pine" : "bush";
        } else if (biome.type === "DESERT") {
          kind = typeRoll < 0.7 ? "rock" : "bush";
        } else if (biome.type === "COAST") {
          kind = typeRoll < 0.4 ? "rock" : typeRoll < 0.7 ? "bush" : "flower";
        } else {
          kind = typeRoll < 0.2 ? "oak" : typeRoll < 0.35 ? "pine" : typeRoll < 0.55 ? "bush" : typeRoll < 0.75 ? "flower" : "rock";
        }

        const scale = 0.6 + rand() * 0.8;
        const dim = VEG_SPRITE_MAP[kind].baseSize * scale;

        grouped[kind].push({
          id: `v-${idx++}`,
          position: projectRenderTo2D(jitterX, jitterZ, "ENVIRONMENT"),
          size: [dim, dim],
        });
      }
    }

    return grouped;
  }, [density, cityPosition, worldOffsetX, worldOffsetZ]);

  return (
    <group>
      {VEG_KINDS.map((kind) => {
        const instances = batches[kind];
        if (instances.length === 0) return null;
        return (
          <BatchSpriteRenderer
            key={kind}
            spriteId={VEG_SPRITE_MAP[kind].spriteId}
            instances={instances}
            layer="ENVIRONMENT"
          />
        );
      })}
    </group>
  );
}
