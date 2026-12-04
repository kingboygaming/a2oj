"use client";

import { useMemo } from "react";
import { SpriteRenderer } from "./SpriteRenderer";
import { projectRenderTo2D } from "./coords2d";
import { LAYERS } from "./LayerManager";
import { VIEW_RADIUS_UNITS, worldToRender } from "@/lib/world-coordinates";
import type { RemoteBaseInfo } from "@/components/world3d/interaction/RemoteCastlesSystem";

export interface RemoteCastles2DProps {
  playerCoordinateX: number;
  playerCoordinateZ: number;
  nearbyBases: RemoteBaseInfo[];
  selectedBaseUserId: string | null;
  onSelectBase: (base: RemoteBaseInfo) => void;
  maxRenderDistance?: number;
}

export function RemoteCastles2D({
  playerCoordinateX,
  playerCoordinateZ,
  nearbyBases,
  selectedBaseUserId,
  onSelectBase,
  maxRenderDistance = VIEW_RADIUS_UNITS,
}: RemoteCastles2DProps) {
  const visibleBases = useMemo(() => {
    const now = Date.now();
    return nearbyBases
      .map((base) => {
        const { x: relX, z: relZ } = worldToRender(
          base.coordinateX,
          base.coordinateZ,
          playerCoordinateX,
          playerCoordinateZ,
        );
        const shielded =
          Boolean(base.pvpShieldUntil) && new Date(base.pvpShieldUntil!).getTime() > now;
        return {
          base,
          relX,
          relZ,
          dist: Math.hypot(relX, relZ),
          shielded,
        };
      })
      .filter((item) => item.dist <= maxRenderDistance);
  }, [nearbyBases, playerCoordinateX, playerCoordinateZ, maxRenderDistance]);

  if (visibleBases.length === 0) return null;

  return (
    <group>
      {visibleBases.map(({ base, relX, relZ, shielded }) => {
        const isSelected = selectedBaseUserId === base.userId;
        const size = Math.min(12, 8.5 + base.castleLevel * 0.2);
        const ringColor = isSelected
          ? "#facc15"
          : base.activeAttack
            ? "#ef4444"
            : shielded
              ? "#38bdf8"
              : "#94a3b8";

        return (
          <group key={base.userId}>
            <SpriteRenderer
              spriteId="building_castle_level_1_idle"
              position={projectRenderTo2D(relX, relZ, "BUILDINGS", -relZ * 0.0001)}
              size={[size, size]}
              layer="BUILDINGS"
              onClick={(e) => {
                e.stopPropagation();
                onSelectBase(base);
              }}
            />
            <mesh
              position={projectRenderTo2D(relX, relZ, "UI_OVERLAY")}
              renderOrder={LAYERS.UI_OVERLAY}
            >
              <ringGeometry args={[5.2, 5.8, 28]} />
              <meshBasicMaterial color={ringColor} transparent opacity={isSelected ? 0.95 : 0.7} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}
