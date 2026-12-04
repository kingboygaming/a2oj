"use client";

import { useMemo } from "react";
import { projectRenderTo2D } from "./coords2d";
import { LAYERS } from "./LayerManager";
import {
  EXPLORATION_REGION_METERS,
  isRegionOnFrontier,
  regionCenter,
  regionDistanceMeters,
  regionKey,
} from "@/lib/world-exploration";
import { METERS_PER_RENDER_UNIT, worldToRender } from "@/lib/world-coordinates";
import type { WorldExplorationRegionView, WorldScoutMissionView } from "@/lib/world";

export interface FogOfWar2DProps {
  anchorWorldX: number;
  anchorWorldZ: number;
  viewRadiusMeters: number;
  explorationRegions: WorldExplorationRegionView[];
  scoutMissions?: WorldScoutMissionView[];
}

const CELL_UNITS = EXPLORATION_REGION_METERS / METERS_PER_RENDER_UNIT;

export function FogOfWar2D({
  anchorWorldX,
  anchorWorldZ,
  viewRadiusMeters,
  explorationRegions,
  scoutMissions = [],
}: FogOfWar2DProps) {
  const tiles = useMemo(() => {
    const revealed = new Set(
      explorationRegions.map((region) => regionKey(region.regionX, region.regionZ)),
    );
    const candidates = new Map<string, { regionX: number; regionZ: number }>();

    for (const region of explorationRegions) {
      for (let dx = -1; dx <= 1; dx += 1) {
        for (let dz = -1; dz <= 1; dz += 1) {
          if (dx === 0 && dz === 0) continue;
          const regionX = region.regionX + dx;
          const regionZ = region.regionZ + dz;
          const key = regionKey(regionX, regionZ);
          if (revealed.has(key)) continue;
          candidates.set(key, { regionX, regionZ });
        }
      }
    }

    return [...candidates.values()]
      .filter((region) => isRegionOnFrontier(region.regionX, region.regionZ, revealed))
      .filter(
        (region) =>
          regionDistanceMeters(anchorWorldX, anchorWorldZ, region.regionX, region.regionZ) <=
          viewRadiusMeters,
      )
      .map((region) => {
        const center = regionCenter(region.regionX, region.regionZ);
        const render = worldToRender(center.x, center.z, anchorWorldX, anchorWorldZ);
        return {
          key: regionKey(region.regionX, region.regionZ),
          position: projectRenderTo2D(render.x, render.z, "FOG_OF_WAR"),
        };
      });
  }, [anchorWorldX, anchorWorldZ, viewRadiusMeters, explorationRegions]);

  const activeMissions = useMemo(
    () =>
      scoutMissions
        .filter((m) => m.status !== "COMPLETED" && m.status !== "FAILED")
        .map((m) => {
          const center = regionCenter(m.targetRegionX, m.targetRegionZ);
          const render = worldToRender(center.x, center.z, anchorWorldX, anchorWorldZ);
          return {
            id: m.id,
            position: projectRenderTo2D(render.x, render.z, "UI_OVERLAY"),
          };
        }),
    [scoutMissions, anchorWorldX, anchorWorldZ],
  );

  if (tiles.length === 0 && activeMissions.length === 0) return null;

  return (
    <group>
      {tiles.map((tile) => (
        <mesh
          key={tile.key}
          position={tile.position}
          renderOrder={LAYERS.FOG_OF_WAR}
        >
          <planeGeometry args={[CELL_UNITS * 0.98, CELL_UNITS * 0.98]} />
          <meshBasicMaterial color="#0b1224" transparent opacity={0.52} depthWrite={false} />
        </mesh>
      ))}
      {activeMissions.map((mission) => (
        <mesh
          key={mission.id}
          position={mission.position}
          renderOrder={LAYERS.UI_OVERLAY}
        >
          <ringGeometry args={[3.2, 4.2, 32]} />
          <meshBasicMaterial color="#38bdf8" transparent opacity={0.85} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
}
