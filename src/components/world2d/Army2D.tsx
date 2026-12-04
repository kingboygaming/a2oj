"use client";

import { useMemo } from "react";
import { BatchSpriteRenderer } from "./SpriteRenderer";
import { projectRenderTo2D } from "./coords2d";
import { useGraphicsStore } from "@/components/world3d/engine/useGraphicsStore";
import { getFormationForTroop } from "@/components/world3d/army/FormationManager";

export interface Army2DProps {
  position: [number, number, number];
  army: {
    infantry: number;
    archers: number;
    cavalry: number;
  };
  marchActive?: boolean;
}

function displayCount(actual: number, maxNPCs: number): number {
  if (actual <= 0) return 0;
  const ratio = Math.min(1, maxNPCs / 200);
  return Math.max(1, Math.min(actual, Math.ceil(actual * ratio * 0.1)));
}

function buildInstances(
  type: "infantry" | "archers" | "cavalry",
  count: number,
  basePosition: [number, number, number],
  offset: [number, number],
  size: [number, number],
) {
  if (count <= 0) return [];
  const [bx, , bz] = basePosition;
  const [ox, oz] = offset;
  const formation = getFormationForTroop(type, count);
  return formation.map((slot, i) => ({
    id: `${type}-${i}`,
    position: projectRenderTo2D(
      bx + ox + slot.x,
      bz + oz + slot.z,
      "TROOPS",
      -(bz + oz + slot.z) * 0.0001,
    ),
    size,
  }));
}

export function Army2D({ position, army }: Army2DProps) {
  const maxNPCs = useGraphicsStore((s) => s.settings.maxNPCs);

  const infantryCount = displayCount(army.infantry, maxNPCs);
  const archerCount = displayCount(army.archers, maxNPCs);
  const cavalryCount = displayCount(army.cavalry, maxNPCs);

  const infantryInstances = useMemo(
    () => buildInstances("infantry", infantryCount, position, [3, 14], [2.4, 2.4]),
    [infantryCount, position],
  );
  const archerInstances = useMemo(
    () => buildInstances("archers", archerCount, position, [8, 12], [2.4, 2.4]),
    [archerCount, position],
  );
  const cavalryInstances = useMemo(
    () => buildInstances("cavalry", cavalryCount, position, [-5, 14], [2.8, 2.8]),
    [cavalryCount, position],
  );

  if (infantryCount === 0 && archerCount === 0 && cavalryCount === 0) {
    return null;
  }

  return (
    <group>
      {infantryInstances.length > 0 && (
        <BatchSpriteRenderer
          spriteId="troop_infantry_idle"
          instances={infantryInstances}
          layer="TROOPS"
        />
      )}
      {archerInstances.length > 0 && (
        <BatchSpriteRenderer
          spriteId="troop_archer_idle"
          instances={archerInstances}
          layer="TROOPS"
        />
      )}
      {cavalryInstances.length > 0 && (
        <BatchSpriteRenderer
          spriteId="troop_cavalry_idle"
          instances={cavalryInstances}
          layer="TROOPS"
        />
      )}
    </group>
  );
}
