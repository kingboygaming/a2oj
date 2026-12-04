"use client";

import { useMemo, useState } from "react";
import { SpriteRenderer } from "./SpriteRenderer";
import { projectRenderTo2D } from "./coords2d";
import { LAYERS } from "./LayerManager";
import {
  WORLD_FORTIFICATION_PLOT_INDEXES,
  WORLD_GATEHOUSE_PLOT_INDEX,
  WORLD_PLOT_LIMIT,
  WORLD_WATCHTOWER_PLOT_INDEXES,
  isFortificationBuildingType,
  worldPlotPosition,
  type WorldBuildingType,
  type WorldBuildingView,
} from "@/lib/world-buildings";

export interface Castle2DProps {
  position: [number, number, number];
  castleLevel: number;
  wallLevel?: number;
  buildings: WorldBuildingView[];
  cityView: boolean;
  selectedPlotIndex: number | null;
  placementType: WorldBuildingType | null;
  placementDisabled?: boolean;
  onPlacePlot?: (plotIndex: number, type: WorldBuildingType) => void;
  onSelectCastle: () => void;
  onSelectBuilding: (plotIndex: number) => void;
}

const BUILDING_SPRITE_MAP: Record<WorldBuildingType, { spriteId: string; size: [number, number] }> = {
  BARRACKS: { spriteId: "building_barracks_level_1_idle", size: [5.5, 5.5] },
  ARCHERY_RANGE: { spriteId: "building_archery_range_level_1_idle", size: [5.5, 5.5] },
  STABLE: { spriteId: "building_stable_level_1_idle", size: [5.5, 5.5] },
  LUMBER_MILL: { spriteId: "building_lumber_mill_level_1_idle", size: [5.5, 5.5] },
  MILITARY_ACADEMY: { spriteId: "building_military_academy_level_1_idle", size: [7.5, 7.5] },
  SIEGE_WORKSHOP: { spriteId: "building_siege_workshop_level_1_idle", size: [7.5, 7.5] },
  HOSPITAL: { spriteId: "building_hospital_level_1_idle", size: [5.5, 5.5] },
  SCOUT_CAMP: { spriteId: "building_scout_camp_level_1_idle", size: [5.5, 5.5] },
  WATCHTOWER: { spriteId: "building_watchtower_level_1_idle", size: [5.0, 5.0] },
  GATEHOUSE: { spriteId: "building_gatehouse_level_1_idle", size: [6.0, 6.0] },
  IRON_MINE: { spriteId: "building_iron_mine_level_1_idle", size: [5.5, 5.5] },
  STONE_QUARRY: { spriteId: "building_stone_quarry_level_1_idle", size: [5.5, 5.5] },
  FARM: { spriteId: "building_farm_level_1_idle", size: [5.5, 5.5] },
  WAREHOUSE: { spriteId: "building_warehouse_level_1_idle", size: [5.5, 5.5] },
};

export function Castle2D({
  position,
  castleLevel,
  buildings,
  cityView,
  selectedPlotIndex,
  placementType,
  placementDisabled = false,
  onPlacePlot,
  onSelectCastle,
  onSelectBuilding,
}: Castle2DProps) {
  const [cx, , cz] = position;
  const [hoveredPlot, setHoveredPlot] = useState<number | null>(null);

  const plotCount = Math.min(
    WORLD_PLOT_LIMIT,
    Math.max(24, ...buildings.map((b) => b.plotIndex + 12)),
  );

  const plots = useMemo<Array<[number, number]>>(
    () => Array.from({ length: plotCount }, (_, index) => worldPlotPosition(index)),
    [plotCount],
  );

  const wallRadius = useMemo(
    () => Math.max(23, ...plots.map(([x, z]) => Math.hypot(x, z) + 7)),
    [plots],
  );

  const layout = useMemo(() => {
    const walls: Array<{ pos: [number, number, number]; rot: number; len: number }> = [];
    for (let index = 0; index < 8; index++) {
      if (index === 4) continue; // West gate opening
      const angle = (index * Math.PI) / 4;
      const x = cx + Math.cos(angle) * wallRadius;
      const z = cz + Math.sin(angle) * wallRadius;
      const len = 2 * wallRadius * Math.sin(Math.PI / 8);
      walls.push({
        pos: projectRenderTo2D(x, z, "WALLS"),
        rot: Math.PI / 2 - angle,
        len,
      });
    }

    const towers = WORLD_WATCHTOWER_PLOT_INDEXES.map((plotIndex, index) => {
      const angle = (index * Math.PI) / 2 + Math.PI / 8;
      const x = cx + Math.cos(angle) * wallRadius;
      const z = cz + Math.sin(angle) * wallRadius;
      return { plotIndex, rx: x, rz: z };
    });

    const gateAngle = Math.PI;
    const gateX = cx + Math.cos(gateAngle) * wallRadius;
    const gateZ = cz + Math.sin(gateAngle) * wallRadius;

    return {
      walls,
      towers,
      gate: { plotIndex: WORLD_GATEHOUSE_PLOT_INDEX, rx: gateX, rz: gateZ },
    };
  }, [cx, cz, wallRadius]);

  const plotBuildings = useMemo(
    () => new Map(buildings.map((b) => [b.plotIndex, b])),
    [buildings],
  );

  const isFortPlacement = placementType !== null && isFortificationBuildingType(placementType);
  const castleSize = Math.min(13, 9.5 + castleLevel * 0.25);

  const renderBuildingSprite = (
    building: WorldBuildingView,
    rx: number,
    rz: number,
    layer: "BUILDINGS" | "WALLS" = "BUILDINGS",
  ) => {
    const spec = BUILDING_SPRITE_MAP[building.type];
    const isConstructing = building.status === "CONSTRUCTING" || building.status === "UPGRADING";
    const isSelected = selectedPlotIndex === building.plotIndex;
    const isHovered = hoveredPlot === building.plotIndex;

    return (
      <group key={`b-${building.id}`}>
        <SpriteRenderer
          spriteId={spec.spriteId}
          position={projectRenderTo2D(rx, rz, layer, -rz * 0.0001)}
          size={spec.size}
          layer={layer}
          opacity={isConstructing ? 0.78 : 1}
          onClick={(e) => {
            e.stopPropagation();
            onSelectBuilding(building.plotIndex);
          }}
          onPointerOver={(e) => {
            e.stopPropagation();
            setHoveredPlot(building.plotIndex);
          }}
          onPointerOut={() => {
            setHoveredPlot((prev) => (prev === building.plotIndex ? null : prev));
          }}
        />
        {(isSelected || isHovered) && (
          <mesh
            position={projectRenderTo2D(rx, rz, "UI_OVERLAY")}
            renderOrder={LAYERS.UI_OVERLAY}
          >
            <ringGeometry args={[2.8, 3.3, 24]} />
            <meshBasicMaterial
              color={isSelected ? "#facc15" : "#38bdf8"}
              transparent
              opacity={0.85}
            />
          </mesh>
        )}
      </group>
    );
  };

  return (
    <group>
      {/* Player Castle at center */}
      <SpriteRenderer
        spriteId="building_castle_level_1_idle"
        position={projectRenderTo2D(cx, cz, "BUILDINGS")}
        size={[castleSize, castleSize]}
        layer="BUILDINGS"
        onClick={(e) => {
          e.stopPropagation();
          onSelectCastle();
        }}
      />

      {/* Perimeter Wall Segments */}
      {layout.walls.map((wall, idx) => (
        <SpriteRenderer
          key={`wall-${idx}`}
          spriteId="building_wall_segment"
          position={wall.pos}
          size={[wall.len * 0.96, 3.6]}
          rotation={wall.rot}
          layer="WALLS"
          cullOutsideViewport={false}
        />
      ))}

      {/* Fortification Slots: Gatehouse (9000) & Watchtowers (9001..9004) */}
      {[layout.gate, ...layout.towers].map((fort) => {
        const built = plotBuildings.get(fort.plotIndex);
        if (built) {
          return renderBuildingSprite(built, fort.rx, fort.rz, "WALLS");
        }

        const expectedType: WorldBuildingType =
          fort.plotIndex === WORLD_GATEHOUSE_PLOT_INDEX ? "GATEHOUSE" : "WATCHTOWER";
        const canPlace =
          !placementDisabled && isFortPlacement && placementType === expectedType;

        if (!canPlace && !cityView) return null;

        const isSelected = selectedPlotIndex === fort.plotIndex;
        const isHovered = hoveredPlot === fort.plotIndex;

        return (
          <mesh
            key={`fort-slot-${fort.plotIndex}`}
            position={projectRenderTo2D(fort.rx, fort.rz, "WALLS")}
            renderOrder={LAYERS.WALLS}
            onClick={(e) => {
              e.stopPropagation();
              if (canPlace && placementType && onPlacePlot) {
                onPlacePlot(fort.plotIndex, placementType);
              } else {
                onSelectBuilding(fort.plotIndex);
              }
            }}
            onPointerOver={(e) => {
              e.stopPropagation();
              setHoveredPlot(fort.plotIndex);
            }}
            onPointerOut={() => {
              setHoveredPlot((prev) => (prev === fort.plotIndex ? null : prev));
            }}
          >
            <ringGeometry args={[1.4, 2.2, 16]} />
            <meshBasicMaterial
              color={
                canPlace
                  ? isHovered
                    ? "#4ade80"
                    : "#22c55e"
                  : isSelected
                    ? "#facc15"
                    : "#94a3b8"
              }
              transparent
              opacity={canPlace ? 0.85 : 0.4}
            />
          </mesh>
        );
      })}

      {/* Regular City Plots */}
      {plots.map(([px, pz], plotIndex) => {
        if (WORLD_FORTIFICATION_PLOT_INDEXES.has(plotIndex)) return null;
        const rx = cx + px;
        const rz = cz + pz;
        const built = plotBuildings.get(plotIndex);
        if (built) {
          return renderBuildingSprite(built, rx, rz, "BUILDINGS");
        }

        const canPlace = !placementDisabled && placementType !== null && !isFortPlacement;
        if (!canPlace && !cityView) return null;

        const isSelected = selectedPlotIndex === plotIndex;
        const isHovered = hoveredPlot === plotIndex;

        return (
          <mesh
            key={`plot-${plotIndex}`}
            position={projectRenderTo2D(rx, rz, "BUILDINGS")}
            renderOrder={LAYERS.BUILDINGS}
            onClick={(e) => {
              e.stopPropagation();
              if (canPlace && placementType && onPlacePlot) {
                onPlacePlot(plotIndex, placementType);
              } else {
                onSelectBuilding(plotIndex);
              }
            }}
            onPointerOver={(e) => {
              e.stopPropagation();
              setHoveredPlot(plotIndex);
            }}
            onPointerOut={() => {
              setHoveredPlot((prev) => (prev === plotIndex ? null : prev));
            }}
          >
            <planeGeometry args={[3.8, 3.8]} />
            <meshBasicMaterial
              color={
                canPlace
                  ? isHovered
                    ? "#4ade80"
                    : "#22c55e"
                  : isSelected
                    ? "#facc15"
                    : "#cbd5e1"
              }
              transparent
              opacity={canPlace ? 0.55 : isHovered ? 0.4 : 0.22}
            />
          </mesh>
        );
      })}
    </group>
  );
}
