"use client";

import { Suspense } from "react";
import { BackgroundLayer } from "./WorldScene2D";
import { Terrain2D } from "./Terrain2D";
import { Vegetation2D } from "./Vegetation2D";
import { Castle2D } from "./Castle2D";
import { WorldMap2D } from "./WorldMap2D";
import { Army2D } from "./Army2D";
import { RemoteCastles2D } from "./RemoteCastles2D";
import { FogOfWar2D } from "./FogOfWar2D";
import { Effects2D } from "./Effects2D";
import { useCameraStore } from "@/components/world3d/engine/useCameraStore";
import { useViewStore } from "@/components/world3d/engine/useViewStore";
import { METERS_PER_RENDER_UNIT } from "@/lib/world-coordinates";
import type { WorldMapObject } from "@/lib/world-map-objects";
import type { WorldBuildingType, WorldBuildingView } from "@/lib/world-buildings";
import type {
  WorldExplorationRegionView,
  WorldMapObjectState,
  WorldScoutMissionView,
} from "@/lib/world";
import type { RemoteBaseInfo } from "@/components/world3d/interaction/RemoteCastlesSystem";

export interface WorldContent2DProps {
  baseData: {
    factoryLevel: number;
    warehouseLevel: number;
    castleLevel: number;
    wallLevel?: number;
    playerName: string;
    coordinateX: number;
    coordinateZ: number;
    buildings: WorldBuildingView[];
    castleUpgradeCompletesAt?: string | null;
    training?: {
      trainingType: string | null;
      trainingCount: number;
      trainingCompletesAt: string | null;
    } | null;
    activeScout?: { completesAt: number; targetName: string } | null;
    activeResearch?: { key: string; name?: string; completesAt: string | null } | null;
    hospital?: {
      healingType: string | null;
      healingCount: number;
      healingCompletesAt: string | null;
    } | null;
    onActivityComplete?: () => void;
    army: {
      infantry: number;
      archers: number;
      cavalry: number;
      marchActive: boolean;
    };
  };
  selectedWorldObjectId: string | null;
  mapObjectStates: WorldMapObjectState[];
  mapObjects?: WorldMapObject[];
  nearbyBases?: RemoteBaseInfo[];
  explorationRegions?: WorldExplorationRegionView[];
  scoutMissions?: WorldScoutMissionView[];
  selectedBaseUserId?: string | null;
  currentUserId: string;
  selectedPlotIndex: number | null;
  placementType: WorldBuildingType | null;
  placementDisabled?: boolean;
  onPlacePlot?: (plotIndex: number, type: WorldBuildingType) => void;
  onSelectWorldObject: (object: WorldMapObject) => void;
  onSelectBase?: (base: RemoteBaseInfo) => void;
  onSelectCastle: () => void;
  onSelectBuilding: (plotIndex: number) => void;
}

export function WorldContent2D({
  baseData,
  selectedWorldObjectId,
  mapObjectStates,
  mapObjects,
  nearbyBases = [],
  explorationRegions = [],
  scoutMissions = [],
  selectedBaseUserId = null,
  currentUserId,
  selectedPlotIndex,
  placementType,
  placementDisabled,
  onPlacePlot,
  onSelectWorldObject,
  onSelectBase = () => {},
  onSelectCastle,
  onSelectBuilding,
}: WorldContent2DProps) {
  const viewMode = useCameraStore((state) => state.viewMode);
  const viewRadiusMeters = useViewStore((state) => state.viewRadiusMeters);
  const viewRadiusUnits = viewRadiusMeters / METERS_PER_RENDER_UNIT;

  // Keep props referenced cleanly until T1.2-T1.6 sub-layers are wired in
  void baseData;
  void selectedWorldObjectId;
  void mapObjectStates;
  void mapObjects;
  void nearbyBases;
  void explorationRegions;
  void scoutMissions;
  void selectedBaseUserId;
  void currentUserId;
  void selectedPlotIndex;
  void placementType;
  void placementDisabled;
  void onPlacePlot;
  void onSelectWorldObject;
  void onSelectBase;
  void onSelectCastle;
  void onSelectBuilding;
  void viewMode;
  void viewRadiusUnits;

  const cityPosition: [number, number, number] = [0, 0, 0];

  return (
    <Suspense fallback={null}>
      <BackgroundLayer color="#2E5B3A" />
      <Terrain2D
        worldOffsetX={baseData.coordinateX}
        worldOffsetZ={baseData.coordinateZ}
      />
      <Castle2D
        position={cityPosition}
        castleLevel={baseData.castleLevel}
        wallLevel={baseData.wallLevel}
        buildings={baseData.buildings}
        cityView={viewMode === "city"}
        selectedPlotIndex={selectedPlotIndex}
        placementType={placementType}
        placementDisabled={placementDisabled}
        onPlacePlot={onPlacePlot}
        onSelectCastle={onSelectCastle}
        onSelectBuilding={onSelectBuilding}
      />
      {viewMode === "world" ? (
        <>
          <Vegetation2D
            cityPosition={cityPosition}
            worldOffsetX={baseData.coordinateX}
            worldOffsetZ={baseData.coordinateZ}
          />
          <Army2D
            position={cityPosition}
            army={{
              infantry: baseData.army.infantry,
              archers: baseData.army.archers,
              cavalry: baseData.army.cavalry,
            }}
            marchActive={baseData.army.marchActive}
          />
          <RemoteCastles2D
            playerCoordinateX={baseData.coordinateX}
            playerCoordinateZ={baseData.coordinateZ}
            nearbyBases={nearbyBases}
            selectedBaseUserId={selectedBaseUserId}
            onSelectBase={onSelectBase}
            maxRenderDistance={viewRadiusUnits}
          />
          <WorldMap2D
            selectedId={selectedWorldObjectId}
            objectStates={mapObjectStates}
            mapObjects={mapObjects}
            playerCoordinateX={baseData.coordinateX}
            playerCoordinateZ={baseData.coordinateZ}
            maxRenderDistance={viewRadiusUnits}
            currentUserId={currentUserId}
            onSelect={onSelectWorldObject}
          />
          <FogOfWar2D
            anchorWorldX={baseData.coordinateX}
            anchorWorldZ={baseData.coordinateZ}
            viewRadiusMeters={viewRadiusMeters}
            explorationRegions={explorationRegions}
            scoutMissions={scoutMissions}
          />
        </>
      ) : null}
      <Effects2D
        buildings={baseData.buildings}
        castleUpgradeCompletesAt={baseData.castleUpgradeCompletesAt}
        hospitalActive={Boolean(baseData.hospital?.healingType && baseData.hospital.healingCount > 0)}
        researchActive={Boolean(baseData.activeResearch?.completesAt)}
        marchActive={baseData.army.marchActive}
        nearbyBases={nearbyBases}
        playerCoordinateX={baseData.coordinateX}
        playerCoordinateZ={baseData.coordinateZ}
      />
    </Suspense>
  );
}
