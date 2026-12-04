"use client";

import { useMemo } from "react";
import { SpriteRenderer } from "./SpriteRenderer";
import { projectRenderTo2D } from "./coords2d";
import { LAYERS } from "./LayerManager";
import {
  ROGUE_CAMPS,
  RESOURCE_NODES,
  type ResourceNodeKind,
  type WorldMapObject,
} from "@/lib/world-map-objects";
import type { WorldMapObjectState } from "@/lib/world";
import { VIEW_RADIUS_UNITS, worldToRender } from "@/lib/world-coordinates";

export interface WorldMap2DProps {
  selectedId: string | null;
  objectStates: WorldMapObjectState[];
  currentUserId: string;
  mapObjects?: WorldMapObject[];
  playerCoordinateX?: number;
  playerCoordinateZ?: number;
  maxRenderDistance?: number;
  onSelect: (object: WorldMapObject) => void;
}

const RESOURCE_SPRITE_MAP: Record<ResourceNodeKind, string> = {
  FOREST: "terrain_forest",
  IRON_MINE: "terrain_iron_mine",
  STONE_DEPOSIT: "terrain_stone_deposit",
  FOOD_LAND: "terrain_food_land",
  RARE_RESOURCE: "terrain_rare_resource",
};

function getMonsterSprite(
  camp: Extract<WorldMapObject, { kind: "ROGUE_CAMP" }>,
): { spriteId: string; size: [number, number] } {
  if (camp.id.toLowerCase().includes("boss")) {
    return { spriteId: "monster_boss_idle", size: [8.5, 8.5] };
  }
  switch (camp.tier) {
    case "LEVEL_1":
      return { spriteId: "monster_goblin_level_1_idle", size: [5.0, 5.0] };
    case "LEVEL_2":
      return { spriteId: "monster_wolf_level_2_idle", size: [5.0, 5.0] };
    case "LEVEL_3":
      return { spriteId: "monster_bandit_level_3_idle", size: [5.5, 5.5] };
    case "ELITE":
      return { spriteId: "monster_elite_level_5_idle", size: [6.8, 6.8] };
  }
}

export function WorldMap2D({
  selectedId,
  objectStates,
  currentUserId,
  mapObjects,
  playerCoordinateX = 0,
  playerCoordinateZ = 0,
  maxRenderDistance = VIEW_RADIUS_UNITS,
  onSelect,
}: WorldMap2DProps) {
  const allObjects = useMemo(
    () => mapObjects ?? [...RESOURCE_NODES, ...ROGUE_CAMPS],
    [mapObjects],
  );

  const stateById = useMemo(
    () => new Map(objectStates.map((s) => [s.id, s])),
    [objectStates],
  );

  const visibleObjects = useMemo(() => {
    return allObjects
      .map((object) => {
        const { x: relX, z: relZ } = worldToRender(
          object.x,
          object.z,
          playerCoordinateX,
          playerCoordinateZ,
        );
        return { object, relX, relZ, dist: Math.hypot(relX, relZ) };
      })
      .filter((item) => item.dist <= maxRenderDistance);
  }, [allObjects, playerCoordinateX, playerCoordinateZ, maxRenderDistance]);

  return (
    <group>
      {visibleObjects.map(({ object, relX, relZ }) => {
        const state = stateById.get(object.id);
        if (!state) return null;

        const isSelected = selectedId === object.id;

        if (object.kind === "RESOURCE" && state.kind === "RESOURCE") {
          const owned = state.ownerUserId === currentUserId;
          const ringColor =
            state.status === "DEPLETED"
              ? "#64748b"
              : isSelected
                ? "#facc15"
                : owned
                  ? "#34d399"
                  : state.ownerUserId
                    ? "#fb923c"
                    : "#7dd3fc";

          return (
            <group key={object.id}>
              <SpriteRenderer
                spriteId={RESOURCE_SPRITE_MAP[object.resource]}
                position={projectRenderTo2D(relX, relZ, "RESOURCE_NODES", -relZ * 0.0001)}
                size={[5.5, 5.5]}
                layer="RESOURCE_NODES"
                opacity={state.status === "DEPLETED" ? 0.55 : 1}
                onClick={(e) => {
                  e.stopPropagation();
                  onSelect(object);
                }}
              />
              <mesh
                position={projectRenderTo2D(relX, relZ, "RESOURCE_NODES", -0.02)}
                renderOrder={LAYERS.RESOURCE_NODES}
              >
                <ringGeometry args={[2.8, 3.3, 24]} />
                <meshBasicMaterial color={ringColor} transparent opacity={isSelected ? 0.95 : 0.65} />
              </mesh>
            </group>
          );
        }

        if (object.kind === "ROGUE_CAMP" && state.kind === "ROGUE_CAMP") {
          const { spriteId, size } = getMonsterSprite(object);
          const ringColor = isSelected
            ? "#facc15"
            : state.status === "COOLDOWN"
              ? "#64748b"
              : "#fb7185";

          return (
            <group key={object.id}>
              <SpriteRenderer
                spriteId={spriteId}
                position={projectRenderTo2D(relX, relZ, "MONSTERS", -relZ * 0.0001)}
                size={size}
                layer="MONSTERS"
                opacity={state.status === "COOLDOWN" ? 0.55 : 1}
                onClick={(e) => {
                  e.stopPropagation();
                  onSelect(object);
                }}
              />
              <mesh
                position={projectRenderTo2D(relX, relZ, "MONSTERS", -0.02)}
                renderOrder={LAYERS.MONSTERS}
              >
                <ringGeometry args={[2.7, 3.2, 24]} />
                <meshBasicMaterial color={ringColor} transparent opacity={isSelected ? 0.95 : 0.75} />
              </mesh>
            </group>
          );
        }

        return null;
      })}
    </group>
  );
}
