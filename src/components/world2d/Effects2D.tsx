"use client";

import { useMemo } from "react";
import { SpriteRenderer } from "./SpriteRenderer";
import { projectRenderTo2D } from "./coords2d";
import {
  WORLD_GATEHOUSE_PLOT_INDEX,
  WORLD_WATCHTOWER_PLOT_INDEXES,
  worldPlotPosition,
  type WorldBuildingView,
} from "@/lib/world-buildings";
import { worldToRender } from "@/lib/world-coordinates";
import type { RemoteBaseInfo } from "@/components/world3d/interaction/RemoteCastlesSystem";

export type EffectSpriteKind =
  | "effect_attack"
  | "effect_impact"
  | "effect_projectile"
  | "effect_magic"
  | "effect_construction";

export interface WorldEffectItem {
  id: string;
  spriteId: EffectSpriteKind;
  renderX: number;
  renderZ: number;
  size?: [number, number];
  rotation?: number;
  opacity?: number;
}

export interface Effects2DProps {
  buildings: WorldBuildingView[];
  castleUpgradeCompletesAt?: string | null;
  hospitalActive?: boolean;
  researchActive?: boolean;
  marchActive?: boolean;
  nearbyBases?: RemoteBaseInfo[];
  playerCoordinateX: number;
  playerCoordinateZ: number;
  wallRadius?: number;
  extraEffects?: WorldEffectItem[];
}

function getBuildingRenderPos(
  plotIndex: number,
  wallRadius = 23,
): [number, number] {
  if (plotIndex === WORLD_GATEHOUSE_PLOT_INDEX) {
    return [-wallRadius, 0];
  }
  const towerIdx = WORLD_WATCHTOWER_PLOT_INDEXES.indexOf(
    plotIndex as (typeof WORLD_WATCHTOWER_PLOT_INDEXES)[number],
  );
  if (towerIdx >= 0) {
    const angle = (towerIdx * Math.PI) / 2 + Math.PI / 8;
    return [Math.cos(angle) * wallRadius, Math.sin(angle) * wallRadius];
  }
  return worldPlotPosition(plotIndex);
}

export function Effects2D({
  buildings,
  castleUpgradeCompletesAt,
  hospitalActive = false,
  researchActive = false,
  marchActive = false,
  nearbyBases = [],
  playerCoordinateX,
  playerCoordinateZ,
  wallRadius = 23,
  extraEffects = [],
}: Effects2DProps) {
  const effects = useMemo<WorldEffectItem[]>(() => {
    const list: WorldEffectItem[] = [...extraEffects];

    if (castleUpgradeCompletesAt) {
      list.push({
        id: "fx-castle-construct",
        spriteId: "effect_construction",
        renderX: 0,
        renderZ: 0,
        size: [6.5, 6.5],
      });
    }

    for (const b of buildings) {
      if (b.status === "CONSTRUCTING" || b.status === "UPGRADING") {
        const [rx, rz] = getBuildingRenderPos(b.plotIndex, wallRadius);
        list.push({
          id: `fx-construct-${b.id}`,
          spriteId: "effect_construction",
          renderX: rx,
          renderZ: rz,
          size: [4.5, 4.5],
        });
      }
    }

    if (hospitalActive) {
      const hosp = buildings.find((b) => b.type === "HOSPITAL");
      const [rx, rz] = hosp ? getBuildingRenderPos(hosp.plotIndex, wallRadius) : [0, 0];
      list.push({
        id: "fx-hospital-magic",
        spriteId: "effect_magic",
        renderX: rx,
        renderZ: rz,
        size: [4.5, 4.5],
        opacity: 0.9,
      });
    }

    if (researchActive) {
      const acad = buildings.find((b) => b.type === "MILITARY_ACADEMY");
      const [rx, rz] = acad ? getBuildingRenderPos(acad.plotIndex, wallRadius) : [0, 2];
      list.push({
        id: "fx-research-magic",
        spriteId: "effect_magic",
        renderX: rx,
        renderZ: rz,
        size: [4.2, 4.2],
        opacity: 0.85,
      });
    }

    if (marchActive) {
      list.push({
        id: "fx-march-attack",
        spriteId: "effect_attack",
        renderX: 3,
        renderZ: 14,
        size: [4.0, 4.0],
        opacity: 0.85,
      });
    }

    for (const base of nearbyBases) {
      if (!base.activeAttack) continue;
      const { x: relX, z: relZ } = worldToRender(
        base.coordinateX,
        base.coordinateZ,
        playerCoordinateX,
        playerCoordinateZ,
      );
      const angle = Math.atan2(-relZ, relX);
      list.push({
        id: `fx-attack-${base.userId}`,
        spriteId: "effect_impact",
        renderX: relX,
        renderZ: relZ,
        size: [5.5, 5.5],
      });
      list.push({
        id: `fx-proj-${base.userId}`,
        spriteId: "effect_projectile",
        renderX: relX * 0.5,
        renderZ: relZ * 0.5,
        size: [3.2, 3.2],
        rotation: angle,
      });
    }

    return list;
  }, [
    extraEffects,
    castleUpgradeCompletesAt,
    buildings,
    wallRadius,
    hospitalActive,
    researchActive,
    marchActive,
    nearbyBases,
    playerCoordinateX,
    playerCoordinateZ,
  ]);

  if (effects.length === 0) return null;

  return (
    <group>
      {effects.map((fx) => (
        <SpriteRenderer
          key={fx.id}
          spriteId={fx.spriteId}
          position={projectRenderTo2D(fx.renderX, fx.renderZ, "EFFECTS")}
          size={fx.size ?? [4.5, 4.5]}
          rotation={fx.rotation ?? 0}
          opacity={fx.opacity ?? 1}
          layer="EFFECTS"
        />
      ))}
    </group>
  );
}
