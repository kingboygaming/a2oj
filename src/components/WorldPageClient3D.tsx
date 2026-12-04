"use client";

import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import dynamic from "next/dynamic";
import { WorldAlliancePanel } from "@/components/WorldAlliancePanel";
import { useGraphicsStore } from "@/components/world3d/engine/useGraphicsStore";
import { useCameraStore } from "@/components/world3d/engine/useCameraStore";
import { useViewStore } from "@/components/world3d/engine/useViewStore";
import { useHeaderHeight } from "@/components/world3d/engine/useHeaderHeight";
import { useWorldRealtime } from "@/components/world3d/realtime/useWorldRealtime";
import type { GraphicsQuality } from "@/components/world3d/engine/GraphicsSettings";
import type { WorldScoutReport, WorldSnapshot } from "@/lib/world";
import type { WorldEntityPayload } from "@/lib/world-realtime";
import { mergeWorldEntities, mergeWorldSnapshot } from "@/lib/world-merge";
import { Minimap } from "@/components/Minimap";
import { FPSCounter } from "@/components/FPSCounter";
import { WorldObjectPanel } from "@/components/world3d/interaction/WorldObjectPanel";
import type { RemoteBaseInfo } from "@/components/world3d/interaction/RemoteCastlesSystem";
import { TroopDispatchStatus, ActiveMarchesHud } from "@/components/world3d/army/TroopDispatchStatus";
import type { WorldMapObject } from "@/lib/world-map-objects";
import { worldToRender } from "@/lib/world-coordinates";
import { useClickOutside } from "@/hooks/useClickOutside";
import { CityBuildingPanel } from "@/components/world3d/city/CityBuildingPanel";
import { WorldResearchPanel } from "@/components/world3d/city/WorldResearchPanel";
import {
  WORLD_BUILDING_DEFINITIONS,
  WORLD_TRAINING_BUILDINGS,
  isFortificationBuildingType,
  worldScoutCampLevel,
  worldViewRadiusMeters,
  type WorldBuildingType,
} from "@/lib/world-buildings";
import {
  WORLD_WALL_MAX_LEVEL,
  formatWorldDuration,
  worldWallUpgradeCost,
  worldWallUpgradeSeconds,
} from "@/lib/world-progression";
import {
  SCOUT_MISSION_FOOD_COST,
  SCOUT_MISSION_MAX_TROOPS,
  SCOUT_MISSION_WOOD_COST,
  explorationStatusLabel,
  isRegionOnFrontier,
  regionDistanceMeters,
  regionKey,
  worldToRegion,
} from "@/lib/world-exploration";
import {
  WORLD_RESEARCH_DEFINITIONS,
  type WorldResearchKey,
} from "@/lib/world-research";

/* Lazy-load the heavy 3D engine — no SSR */
const WorldEngine = dynamic(
  () => import("@/components/world3d/engine/WorldEngine").then((m) => ({ default: m.WorldEngine })),
  { ssr: false }
);
const WorldScene = dynamic(
  () => import("@/components/world3d/WorldScene").then((m) => ({ default: m.WorldScene })),
  { ssr: false }
);
const WorldScene2D = dynamic(
  () => import("@/components/world2d/WorldScene2D").then((m) => ({ default: m.WorldScene2D })),
  { ssr: false }
);
const WorldContent2D = dynamic(
  () => import("@/components/world2d/WorldContent2D").then((m) => ({ default: m.WorldContent2D })),
  { ssr: false }
);

export interface ActiveScoutMission {
  targetUserId: string;
  targetName: string;
  targetX: number;
  targetZ: number;
  distanceMeters: number;
  startedAt: number;
  completesAt: number;
  totalDurationSeconds: number;
  report: WorldScoutReport;
}

type ActionRequest =
  | { type: "join"; eventId: string }
  | { type: "contribute"; eventId: string }
  | { type: "claim"; eventId: string }
  | { type: "train"; troopType: "INFANTRY" | "ARCHERS" | "CAVALRY"; count: number }
  | { type: "heal"; troopType: "INFANTRY" | "ARCHERS" | "CAVALRY"; count: number }
  | { type: "dispatch"; eventId: string; infantry: number; archers: number; cavalry: number }
  | { type: "attackBase"; targetUserId: string; infantry: number; archers: number; cavalry: number }
  | { type: "scoutBase"; targetUserId: string }
  | {
      type: "scoutRegion";
      targetRegionX: number;
      targetRegionZ: number;
      infantry: number;
      archers: number;
      cavalry: number;
    };

type WorldMapActionRequest =
  | { type: "GATHER"; targetId: string }
  | { type: "DISPATCH"; targetId: string; infantry: number; archers: number; cavalry: number };

function utcLabel(value: string) {
  return `${value.slice(0, 16).replace("T", " ")} UTC`;
}

function formatElapsed(seconds: number) {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  return hours > 0 ? `${hours} giờ ${minutes} phút` : `${minutes} phút`;
}

export function WorldPageClient3D({ initialSnapshot }: { initialSnapshot: WorldSnapshot }) {
  const [snapshot, setSnapshot] = useState(initialSnapshot);
  const [trainingCount, setTrainingCount] = useState(10);
  const [marchArmy, setMarchArmy] = useState({ infantry: 0, archers: 0, cavalry: 0 });
  const [attackArmy, setAttackArmy] = useState({ infantry: 0, archers: 0, cavalry: 0 });
  const [busy, setBusy] = useState("");
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [showPanel, setShowPanel] = useState(true);
  const [showGifts, setShowGifts] = useState(false);
  const [activeTab, setActiveTab] = useState<"base" | "army" | "hospital" | "research" | "events" | "alliance" | "build" | "intel">("base");
  const [healSelectedTroop, setHealSelectedTroop] = useState<"INFANTRY" | "ARCHERS" | "CAVALRY">("INFANTRY");
  const [healCount, setHealCount] = useState<number>(10);
  const [selectedWorldObject, setSelectedWorldObject] = useState<WorldMapObject | null>(null);
  const [selectedRemoteBase, setSelectedRemoteBase] = useState<WorldSnapshot["nearbyBases"][number] | null>(null);
  const [selectedPlotIndex, setSelectedPlotIndex] = useState<number | null>(null);
  const [placementType, setPlacementType] = useState<WorldBuildingType | null>(null);
  const [scoutRegionForm, setScoutRegionForm] = useState({
    regionX: 0,
    regionZ: 0,
    infantry: 10,
    archers: 5,
    cavalry: 0,
  });
  const [giftCode, setGiftCode] = useState("");
  const [redeeming, setRedeeming] = useState(false);
  const [rewardToast, setRewardToast] = useState<string | null>(null);
  const [scoutReports, setScoutReports] = useState<Record<string, WorldScoutReport>>(() => {
    if (typeof window === "undefined") return {};
    try {
      const saved = localStorage.getItem(`world_scout_reports_${initialSnapshot.userId}`);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const [activeScout, setActiveScout] = useState<ActiveScoutMission | null>(() => {
    if (typeof window === "undefined") return null;
    try {
      const saved = localStorage.getItem(`world_active_scout_${initialSnapshot.userId}`);
      if (!saved) return null;
      const parsed = JSON.parse(saved);
      if (parsed.completesAt && Date.now() < parsed.completesAt) {
        return parsed;
      }
      return null;
    } catch {
      return null;
    }
  });

  const quality = useGraphicsStore((s) => s.quality);
  const setQuality = useGraphicsStore((s) => s.setQuality);
  const hydrateQuality = useGraphicsStore((s) => s.hydrateQuality);
  const { viewMode, setViewMode, focusOn } = useCameraStore();
  const setViewRadiusMeters = useViewStore((s) => s.setViewRadiusMeters);
  const [renderMode, setRenderMode] = useState<"3d" | "2d">("3d");
  // Keep the game flush with the real header height (not a hardcoded 64px).
  useHeaderHeight();

  // Apply the persisted graphics preset and optional 2D renderer preference after hydration.
  useEffect(() => {
    hydrateQuality();
    try {
      const params = new URLSearchParams(window.location.search);
      const queryRenderer = params.get("renderer");
      if (queryRenderer === "2d" || queryRenderer === "3d") {
        setRenderMode(queryRenderer);
        return;
      }
      const saved = localStorage.getItem("a2k-renderer");
      if (saved === "2d" || saved === "3d") {
        setRenderMode(saved);
      }
    } catch {
      // Ignore storage/URL read errors
    }
  }, [hydrateQuality]);

  // UI click outside & keyboard controls
  const togglePanelBtnRef = useRef<HTMLButtonElement | null>(null);
  const sidePanelRef = useClickOutside<HTMLDivElement>({
    enabled: showPanel,
    onClose: () => setShowPanel(false),
    ignoreRefs: [togglePanelBtnRef],
  });
  const remoteBasePanelRef = useClickOutside<HTMLDivElement>({
    enabled: Boolean(selectedRemoteBase),
    onClose: () => setSelectedRemoteBase(null),
  });
  const worldObjectPanelRef = useClickOutside<HTMLDivElement>({
    enabled: Boolean(selectedWorldObject),
    onClose: () => setSelectedWorldObject(null),
  });

  // De-duplicate concurrent snapshot fetches: polling, actions and the manual
  // refresh button all share the same in-flight request.
  const refreshInFlight = useRef<Promise<void> | null>(null);
  const lastSyncedServerTimeRef = useRef(Date.now());
  const seenRewardsRef = useRef<Set<string>>(
    new Set((initialSnapshot.base.buildingRewards ?? []).map((reward) => reward.id)),
  );
  const [nowMs, setNowMs] = useState(() => Date.now());

  // Surface completion rewards pushed by the server since the last snapshot.
  useEffect(() => {
    const rewards = snapshot.base.buildingRewards ?? [];
    const fresh = rewards.filter((reward) => !seenRewardsRef.current.has(reward.id));
    for (const reward of rewards) seenRewardsRef.current.add(reward.id);
    if (fresh.length === 0) return;
    const summary = fresh
      .map(
        (reward) =>
          `${WORLD_BUILDING_DEFINITIONS[reward.buildingType]?.name ?? reward.buildingType} cấp ${reward.level}`,
      )
      .join(", ");
    setRewardToast(`🎁 Hoàn tất: ${summary}`);
    const timer = setTimeout(() => setRewardToast(null), 8_000);
    return () => clearTimeout(timer);
  }, [snapshot.base.buildingRewards]);

  useEffect(() => {
    const timer = setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Process completed scout mission
  useEffect(() => {
    if (!activeScout) return;
    if (nowMs >= activeScout.completesAt) {
      setScoutReports((prev) => {
        const next = {
          ...prev,
          [activeScout.targetUserId]: activeScout.report,
        };
        try {
          localStorage.setItem(`world_scout_reports_${snapshot.userId}`, JSON.stringify(next));
        } catch {}
        return next;
      });
      setMessage(`🎉 Đoàn trinh sát đã trở về an toàn! Báo cáo tình báo từ căn cứ "${activeScout.targetName}" đã sẵn sàng.`);
      setIsError(false);
      setActiveScout(null);
      try {
        localStorage.removeItem(`world_active_scout_${snapshot.userId}`);
      } catch {}
    }
  }, [nowMs, activeScout, snapshot.userId]);

  const elapsedHours = Math.max(0, nowMs - lastSyncedServerTimeRef.current) / 3_600_000;
  const displayWood = Math.min(
    snapshot.base.capacity,
    Math.floor(snapshot.base.wood + elapsedHours * snapshot.base.woodPerHour),
  );
  const displayStone = Math.min(
    snapshot.base.capacity,
    Math.floor(snapshot.base.stone + elapsedHours * snapshot.base.stonePerHour),
  );
  const displayFood = Math.min(
    snapshot.base.capacity,
    Math.floor(snapshot.base.food + elapsedHours * snapshot.base.foodPerHour),
  );

  const scoutCampLevel = useMemo(
    () => worldScoutCampLevel(snapshot.buildings),
    [snapshot.buildings],
  );
  const viewRadiusMeters = useMemo(
    () =>
      worldViewRadiusMeters(scoutCampLevel) +
      (snapshot.base.defense?.watchtowerLevel ?? 0) * 2_000,
    [scoutCampLevel, snapshot.base.defense?.watchtowerLevel],
  );

  useEffect(() => {
    setViewRadiusMeters(viewRadiusMeters);
  }, [viewRadiusMeters, setViewRadiusMeters]);

  const refresh = useCallback(async () => {
    if (refreshInFlight.current) return refreshInFlight.current;
    const task = (async () => {
      const response = await fetch("/api/world", { cache: "no-store" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Không thể tải trạng thái thế giới.");
      lastSyncedServerTimeRef.current = Date.now();
      // A realtime merge may have applied a newer row while this request was in
      // flight; keep the newer entity versions instead of overwriting them.
      setSnapshot((current) => mergeWorldSnapshot(current, result as WorldSnapshot));
    })();
    refreshInFlight.current = task;
    try {
      await task;
    } finally {
      refreshInFlight.current = null;
    }
  }, []);

  const applyRealtimeEntities = useCallback((payload: WorldEntityPayload) => {
    setSnapshot((current) => mergeWorldEntities(current, payload));
  }, []);

  // A BASE hint means a base changed (attack, shield, resources). The entity
  // endpoint never returns the viewer's own base, so reload the full snapshot.
  const refreshFromBaseHint = useCallback(() => {
    void refresh().catch(() => {
      // The next hint or the 5 minute resync retries this.
    });
  }, [refresh]);

  // Hybrid realtime: broadcast hints + authoritative entity fetches, with a
  // 12s polling fallback that pauses while the tab is hidden.
  const realtime = useWorldRealtime({
    userId: snapshot.userId,
    coordinateX: snapshot.base.coordinateX,
    coordinateZ: snapshot.base.coordinateZ,
    viewRadiusMeters,
    onEntities: applyRealtimeEntities,
    onBaseHint: refreshFromBaseHint,
    onSyncBase: refresh,
  });

  // Auto-refresh when any timer completes (Troop training, building construction, research, castle upgrade, march)
  useEffect(() => {
    const timestamps: number[] = [];

    // Troop training queue
    if (snapshot.base.army.trainingType && snapshot.base.army.trainingCompletesAt) {
      timestamps.push(new Date(snapshot.base.army.trainingCompletesAt).getTime());
    }

    // Castle upgrade
    if (snapshot.base.castlePendingLevel !== null && snapshot.base.castleUpgradeCompletesAt) {
      timestamps.push(new Date(snapshot.base.castleUpgradeCompletesAt).getTime());
    }

    // Warehouse / Factory upgrade
    if (snapshot.base.upgradeType !== null && snapshot.base.upgradeCompletesAt) {
      timestamps.push(new Date(snapshot.base.upgradeCompletesAt).getTime());
    }

    // Research
    if (snapshot.base.activeResearch?.completesAt) {
      timestamps.push(new Date(snapshot.base.activeResearch.completesAt).getTime());
    }

    // Buildings
    for (const b of snapshot.buildings) {
      if (b.status !== "COMPLETED" && b.completesAt) {
        timestamps.push(new Date(b.completesAt).getTime());
      }
    }

    // Active march (World Event)
    const march = snapshot.events.find((event) => event.activeMarch)?.activeMarch;
    const marchTargetTime = march?.status === "RETURNING" ? march.returnsAt : march?.arrivesAt;
    if (marchTargetTime) {
      timestamps.push(new Date(marchTargetTime).getTime());
    }

    // Active map missions (quân lâu la / khai thác tài nguyên)
    for (const mission of snapshot.mapMissions) {
      if (mission.status === "IN_TRANSIT" && mission.arrivesAt) {
        timestamps.push(new Date(mission.arrivesAt).getTime());
      }
      if (mission.status === "RETURNING" && mission.returnsAt) {
        timestamps.push(new Date(mission.returnsAt).getTime());
      }
    }

    // Active base attacks (công thành / bị tấn công)
    for (const attack of snapshot.baseAttacks) {
      if (attack.status === "IN_TRANSIT" && attack.arrivesAt) {
        timestamps.push(new Date(attack.arrivesAt).getTime());
      }
    }

    // Scout missions (mở sương mù / trinh sát vùng)
    for (const mission of snapshot.exploration.missions) {
      if (mission.status !== "COMPLETED" && mission.status !== "FAILED" && mission.completesAt) {
        timestamps.push(new Date(mission.completesAt).getTime());
      }
    }

    if (timestamps.length === 0) return;

    const currentTime = Date.now();
    const nextTimestamp = Math.min(...timestamps);
    // Buffer 600ms so server clock is >= completion time
    const delay = Math.max(500, nextTimestamp - currentTime + 600);

    const timer = setTimeout(() => {
      void refresh().catch(() => {});
    }, delay);

    return () => clearTimeout(timer);
  }, [
    snapshot.base.army.trainingType,
    snapshot.base.army.trainingCompletesAt,
    snapshot.base.castlePendingLevel,
    snapshot.base.castleUpgradeCompletesAt,
    snapshot.base.upgradeType,
    snapshot.base.upgradeCompletesAt,
    snapshot.base.activeResearch?.completesAt,
    snapshot.buildings,
    snapshot.events,
    snapshot.mapMissions,
    snapshot.baseAttacks,
    snapshot.exploration.missions,
    refresh,
  ]);

  const handleLocateTarget = useCallback(
    (worldX: number, worldZ: number, targetId?: string, isBase?: boolean) => {
      if (viewMode !== "world") {
        setViewMode("world");
      }
      const playerX = snapshot.base.coordinateX ?? 0;
      const playerZ = snapshot.base.coordinateZ ?? 0;
      const { x: renderX, z: renderZ } = worldToRender(worldX, worldZ, playerX, playerZ);
      focusOn([renderX, 5, renderZ]);
      if (isBase && targetId) {
        const base = snapshot.nearbyBases.find((b) => b.userId === targetId);
        if (base) {
          setSelectedRemoteBase(base);
          setSelectedWorldObject(null);
        }
      } else if (targetId) {
        const obj = snapshot.mapObjectDefinitions.find((d) => d.id === targetId);
        if (obj) {
          setSelectedWorldObject(obj);
          setSelectedRemoteBase(null);
        }
      }
    },
    [viewMode, setViewMode, snapshot.base.coordinateX, snapshot.base.coordinateZ, snapshot.nearbyBases, snapshot.mapObjectDefinitions, focusOn],
  );

  // Keyboard shortcuts
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) return;
      if (e.key === "v" || e.key === "V") setViewMode(viewMode === "world" ? "city" : "world");
      if (e.key === "Escape") {
        setShowPanel(false);
        setShowGifts(false);
        setSelectedRemoteBase(null);
        setSelectedWorldObject(null);
      }
      if (e.key === "m" || e.key === "M") setShowPanel((p) => !p);
      if (e.key === "1") setQuality("LOW");
      if (e.key === "2") setQuality("MEDIUM");
      if (e.key === "3") setQuality("HIGH");
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [viewMode, setViewMode, setQuality]);

  async function act(key: string, action: ActionRequest) {
    setBusy(key);
    setMessage("");
    setIsError(false);
    try {
      const response = await fetch("/api/world/actions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(action),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Không thể thực hiện thao tác.");
      setMessage(result.message);
      if (result.scoutReport) {
        if (result.travelDurationSeconds && result.travelDurationSeconds > 0) {
          const mission: ActiveScoutMission = {
            targetUserId: result.scoutReport.targetUserId,
            targetName: result.scoutReport.targetName,
            targetX: result.scoutReport.targetX,
            targetZ: result.scoutReport.targetZ,
            distanceMeters: result.scoutReport.distanceMeters,
            startedAt: Date.now(),
            completesAt: Date.now() + result.travelDurationSeconds * 1000,
            totalDurationSeconds: result.travelDurationSeconds,
            report: result.scoutReport,
          };
          setActiveScout(mission);
          try {
            localStorage.setItem(`world_active_scout_${snapshot.userId}`, JSON.stringify(mission));
          } catch {}
        } else {
          setScoutReports((prev) => {
            const next = {
              ...prev,
              [result.scoutReport.targetUserId]: result.scoutReport,
            };
            try {
              localStorage.setItem(`world_scout_reports_${snapshot.userId}`, JSON.stringify(next));
            } catch {}
            return next;
          });
        }
      }
      await refresh();
    } catch (error) {
      setIsError(true);
      setMessage(error instanceof Error ? error.message : "Đã xảy ra lỗi không xác định.");
    } finally {
      setBusy("");
    }
  }

  async function buildingAction(
    type: "BUILD" | "UPGRADE" | "DEMOLISH" | "UPGRADE_CASTLE" | "UPGRADE_WALL",
    plotIndex?: number,
    buildingType?: WorldBuildingType,
  ) {
    setBusy("building");
    setMessage("");
    setIsError(false);
    try {
      const response = await fetch("/api/world/buildings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type,
          ...(plotIndex === undefined ? {} : { plotIndex }),
          ...(buildingType ? { buildingType } : {}),
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Không thể xây dựng công trình.");
      setMessage(result.message);
      setPlacementType(null);
      await refresh();
    } catch (error) {
      setIsError(true);
      setMessage(error instanceof Error ? error.message : "Không thể xây dựng công trình.");
    } finally {
      setBusy("");
    }
  }

  async function researchAction(researchKey: WorldResearchKey) {
    setBusy("research");
    setMessage("");
    setIsError(false);
    try {
      const response = await fetch("/api/world/research", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ researchKey }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Không thể bắt đầu nghiên cứu.");
      setMessage(result.message);
      await refresh();
    } catch (error) {
      setIsError(true);
      setMessage(error instanceof Error ? error.message : "Không thể bắt đầu nghiên cứu.");
    } finally {
      setBusy("");
    }
  }

  async function redeemGiftCode() {
    const code = giftCode.trim();
    if (!code) return;
    setRedeeming(true);
    setMessage("");
    setIsError(false);
    try {
      const response = await fetch("/api/world/redeem", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Không thể nhập mã quà tặng.");
      setMessage(result.message);
      setGiftCode("");
      await refresh();
    } catch (error) {
      setIsError(true);
      setMessage(error instanceof Error ? error.message : "Không thể nhập mã quà tặng.");
    } finally {
      setRedeeming(false);
    }
  }

  async function worldMapAction(action: WorldMapActionRequest) {
    const response = await fetch("/api/world/map/actions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(action),
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error ?? "Không thể thực hiện thao tác bản đồ.");
    if (typeof result.message !== "string") throw new Error("Máy chủ trả về kết quả thao tác không hợp lệ.");
    await refresh();
    return result.message;
  }

  const selectedWorldObjectState = selectedWorldObject
    ? snapshot.mapObjects.find((entry) => entry.id === selectedWorldObject.id) ?? null
    : null;
  const selectedWorldObjectMission = selectedWorldObject
    ? snapshot.mapMissions.find((entry) => entry.targetId === selectedWorldObject.id) ?? null
    : null;
  const castleBuilding = selectedPlotIndex === null
    ? null
    : snapshot.buildings.find((building) => building.plotIndex === selectedPlotIndex) ?? null;
  const activeMarch = snapshot.events.find((event) => event.activeMarch)?.activeMarch ?? null;
  // Same formula as the server's map combat power, including the research tier.
  const totalArmyPower = Math.floor(
    (
      snapshot.base.army.infantry * 10 +
      snapshot.base.army.archers * 15 +
      snapshot.base.army.cavalry * 20
    ) * (1 + snapshot.base.militaryTier * 0.25),
  );

  const worldSceneProps = {
    baseData: {
      factoryLevel: snapshot.base.factoryLevel,
      warehouseLevel: snapshot.base.warehouseLevel,
      castleLevel: snapshot.base.castleLevel,
      wallLevel: snapshot.base.wall.level,
      playerName: snapshot.base.playerName,
      coordinateX: snapshot.base.coordinateX,
      coordinateZ: snapshot.base.coordinateZ,
      buildings: snapshot.buildings,
      castleUpgradeCompletesAt: snapshot.base.castleUpgradeCompletesAt,
      training: {
        trainingType: snapshot.base.army.trainingType,
        trainingCount: snapshot.base.army.trainingCount,
        trainingCompletesAt: snapshot.base.army.trainingCompletesAt,
      },
      activeScout: activeScout ? { completesAt: activeScout.completesAt, targetName: activeScout.targetName } : null,
      activeResearch: snapshot.base.activeResearch
        ? {
            key: snapshot.base.activeResearch.key,
            name: WORLD_RESEARCH_DEFINITIONS[snapshot.base.activeResearch.key]?.name,
            completesAt: snapshot.base.activeResearch.completesAt,
          }
        : null,
      hospital: snapshot.base.hospital
        ? {
            healingType: snapshot.base.hospital.healingType,
            healingCount: snapshot.base.hospital.healingCount,
            healingCompletesAt: snapshot.base.hospital.healingCompletesAt,
          }
        : null,
      onActivityComplete: () => {
        void refresh().catch(() => {});
      },
      army: {
        infantry: snapshot.base.army.infantry,
        archers: snapshot.base.army.archers,
        cavalry: snapshot.base.army.cavalry,
        marchActive: snapshot.base.army.marchActive,
      },
    },
    selectedWorldObjectId: selectedWorldObject?.id ?? null,
    mapObjectStates: snapshot.mapObjects,
    mapObjects: snapshot.mapObjectDefinitions,
    nearbyBases: snapshot.nearbyBases,
    explorationRegions: snapshot.exploration.regions,
    scoutMissions: snapshot.exploration.missions,
    selectedBaseUserId: selectedRemoteBase?.userId ?? null,
    currentUserId: snapshot.userId,
    selectedPlotIndex,
    placementType,
    placementDisabled: Boolean(busy),
    onPlacePlot: (plotIndex: number, type: WorldBuildingType) => {
      if (busy) return;
      void buildingAction("BUILD", plotIndex, type);
    },
    onSelectWorldObject: (object: WorldMapObject) => {
      setSelectedWorldObject(object);
      setSelectedRemoteBase(null);
      setShowPanel(false);
    },
    onSelectBase: (base: RemoteBaseInfo) => {
      setSelectedRemoteBase(base);
      setSelectedWorldObject(null);
      setShowPanel(false);
    },
    onSelectCastle: () => {
      setSelectedPlotIndex(null);
      setSelectedRemoteBase(null);
      setPlacementType(null);
      setActiveTab("base");
      setShowPanel(true);
    },
    onSelectBuilding: (plotIndex: number) => {
      setSelectedWorldObject(null);
      setSelectedRemoteBase(null);
      setSelectedPlotIndex(plotIndex);
      setPlacementType(null);
      setActiveTab("build");
      setShowPanel(true);
    },
  };

  return (
    <div className="world-fullscreen world-viewport relative w-full overflow-hidden">
      {/* ── World Viewport (3D default, 2D optional) ── */}
      <div className="absolute inset-0">
        {renderMode === "2d" ? (
          <WorldScene2D>
            <WorldContent2D {...worldSceneProps} />
          </WorldScene2D>
        ) : (
          <WorldEngine className="h-full w-full">
            <WorldScene {...worldSceneProps} />
          </WorldEngine>
        )}
      </div>

      {viewMode === "world" && selectedWorldObject && (
        <div ref={worldObjectPanelRef} className="absolute left-3 top-28 z-20">
          {selectedWorldObjectState && (
            <WorldObjectPanel
              key={selectedWorldObject.id}
              object={selectedWorldObject}
              state={selectedWorldObjectState}
              army={snapshot.base.army}
              militaryTier={snapshot.base.militaryTier}
              isOwner={
                selectedWorldObjectState.kind === "RESOURCE" &&
                selectedWorldObjectState.ownerUserId === snapshot.userId
              }
              mission={selectedWorldObjectMission}
              onDispatch={(troops) =>
                worldMapAction({ type: "DISPATCH", targetId: selectedWorldObject.id, ...troops })
              }
              onGather={() =>
                worldMapAction({ type: "GATHER", targetId: selectedWorldObject.id })
              }
              onClose={() => setSelectedWorldObject(null)}
            />
          )}
        </div>
      )}

      {/* ── Remote Player Castle Panel ── */}
      {viewMode === "world" && selectedRemoteBase && (
        <div ref={remoteBasePanelRef} className="absolute left-3 top-28 z-20 w-80 rounded-2xl border border-orange-500/30 bg-black/80 p-4 text-white shadow-2xl backdrop-blur-md">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest text-orange-400">Căn cứ đối thủ</p>
              <h3 className="text-base font-bold text-white">{selectedRemoteBase.displayName || selectedRemoteBase.username}</h3>
              <p className="text-xs text-white/50">
                📍 Tọa độ ({selectedRemoteBase.coordinateX}, {selectedRemoteBase.coordinateZ}) · {(selectedRemoteBase.distanceMeters / 1000).toFixed(1)} km
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSelectedRemoteBase(null)}
              className="rounded-lg p-1 text-white/40 hover:bg-white/10 hover:text-white"
            >
              ✕
            </button>
          </div>

          {selectedRemoteBase.pvpShieldUntil && new Date(selectedRemoteBase.pvpShieldUntil) > new Date() ? (
            <div className="mt-3 rounded-lg border border-sky-400/30 bg-sky-500/10 p-2.5 text-xs text-sky-200">
              🛡️ Căn cứ đang được khiên bảo vệ đến {utcLabel(selectedRemoteBase.pvpShieldUntil)}
            </div>
          ) : (
            <div className="mt-3 space-y-2.5">
              <p className="text-xs font-bold text-amber-300">Cử quân tấn công căn cứ:</p>
              <div className="space-y-1.5">
                {([
                  { key: "infantry" as const, label: "🛡️ Bộ binh", available: snapshot.base.army.infantry },
                  { key: "archers" as const, label: "🏹 Cung thủ", available: snapshot.base.army.archers },
                  { key: "cavalry" as const, label: "🐎 Kỵ binh", available: snapshot.base.army.cavalry },
                ]).map((troop) => (
                  <div key={troop.key} className="flex items-center justify-between text-xs">
                    <span className="text-white/70">{troop.label} (có {troop.available})</span>
                    <input
                      type="number"
                      min={0}
                      max={troop.available}
                      value={attackArmy[troop.key]}
                      onChange={(e) =>
                        setAttackArmy((prev) => ({
                          ...prev,
                          [troop.key]: Math.max(0, Math.min(troop.available, Number(e.target.value) || 0)),
                        }))
                      }
                      className="w-16 rounded border border-white/20 bg-white/10 px-2 py-0.5 text-right font-mono text-xs text-white"
                    />
                  </div>
                ))}
              </div>

              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  disabled={
                    Boolean(busy) ||
                    (attackArmy.infantry + attackArmy.archers + attackArmy.cavalry) === 0 ||
                    snapshot.base.army.marchActive
                  }
                  onClick={() =>
                    act("attack-base", {
                      type: "attackBase",
                      targetUserId: selectedRemoteBase.userId,
                      ...attackArmy,
                    })
                  }
                  className="flex-1 rounded-xl bg-gradient-to-r from-rose-600 to-orange-500 py-2 text-center text-xs font-bold text-white shadow-lg transition hover:brightness-110 disabled:opacity-40"
                >
                  {busy === "attack-base" ? "Đang xuất trận..." : "⚔️ Tấn công ngay"}
                </button>
              </div>
            </div>
          )}

          {/* Scouting / Intelligence Section */}
          <div className="mt-3 border-t border-white/10 pt-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-sky-300">🔭 Do thám căn cứ</span>
              <span className="text-[10px] text-white/50">Trại trinh sát: Cấp {scoutCampLevel}/3</span>
            </div>

            {scoutCampLevel === 0 ? (
              <p className="mt-1.5 rounded-lg border border-amber-500/20 bg-amber-500/10 p-2 text-[11px] text-amber-200/90">
                ⚠️ Cần xây dựng <strong>Trại trinh sát</strong> trong thành phố để do thám căn cứ đối phương.
              </p>
            ) : (
              <div className="mt-2 space-y-2">
                {activeScout?.targetUserId === selectedRemoteBase.userId ? (() => {
                  const remSec = Math.max(0, Math.ceil((activeScout.completesAt - nowMs) / 1000));
                  const progress = Math.min(100, Math.max(0, Math.round(((activeScout.totalDurationSeconds - remSec) / activeScout.totalDurationSeconds) * 100)));
                  return (
                    <div className="rounded-xl border border-sky-400/40 bg-sky-950/60 p-2.5 text-xs text-sky-200 space-y-1.5">
                      <div className="flex items-center justify-between font-bold text-sky-300">
                        <span className="flex items-center gap-1.5 animate-pulse">
                          <span>🔭</span> Đang tiếp cận & thám thính...
                        </span>
                        <span className="font-mono text-amber-300 bg-black/50 px-2 py-0.5 rounded border border-sky-400/30">
                          {remSec}s
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-black/60">
                        <div
                          className="h-full bg-gradient-to-r from-sky-500 via-teal-400 to-amber-300 transition-all duration-300 ease-out"
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                      <div className="flex justify-between text-[10px] text-sky-300/70">
                        <span>Khoảng cách {(activeScout.distanceMeters / 1000).toFixed(1)} km</span>
                        <span>{progress}%</span>
                      </div>
                    </div>
                  );
                })() : (
                  <button
                    type="button"
                    disabled={Boolean(busy) || Boolean(activeScout) || displayWood < 30 || displayFood < 20}
                    onClick={() =>
                      act("scout-base", {
                        type: "scoutBase",
                        targetUserId: selectedRemoteBase.userId,
                      })
                    }
                    className="w-full rounded-xl border border-sky-400/40 bg-sky-500/20 py-1.5 text-center text-xs font-bold text-sky-200 transition hover:bg-sky-500/30 disabled:opacity-40"
                  >
                    {busy === "scout-base"
                      ? "Đang cử trinh sát..."
                      : activeScout
                        ? "Đang có đoàn trinh sát hoạt động..."
                        : "🔭 Phái trinh sát do thám (30 🪵, 20 🌾)"}
                  </button>
                )}
              </div>
            )}

            {/* Latest Scout Report */}
            {scoutReports[selectedRemoteBase.userId] && (() => {
              const rep = scoutReports[selectedRemoteBase.userId];
              return (
                <div className="mt-2.5 rounded-xl border border-sky-400/30 bg-sky-950/50 p-2.5 text-xs text-sky-100 space-y-2">
                  <div className="flex items-center justify-between border-b border-sky-400/20 pb-1 text-[10px] text-sky-300/80">
                    <span className="font-bold">📜 Tình báo (Cấp {rep.scoutLevel}/3)</span>
                    <span>{new Date(rep.scoutedAt).toLocaleTimeString("vi-VN")}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-1 text-[11px]">
                    <div>🪵 Gỗ: <span className="font-mono font-bold text-white">~{rep.approximateWood}</span></div>
                    <div>🪨 Đá: <span className="font-mono font-bold text-white">~{rep.approximateStone}</span></div>
                    {rep.food !== undefined && (
                      <div>🌾 Lương thực: <span className="font-mono font-bold text-white">{rep.food}</span></div>
                    )}
                    {rep.warehouseLevel !== undefined && (
                      <div>📦 Kho cấp: <span className="font-mono font-bold text-white">{rep.warehouseLevel}</span></div>
                    )}
                  </div>
                  <div className="rounded border border-white/5 bg-black/40 p-1.5 text-[11px]">
                    <p className="text-[10px] font-bold uppercase text-sky-300/70">Lực lượng phòng thủ:</p>
                    {rep.scoutLevel === 1 ? (
                      <p className="mt-0.5 font-bold text-amber-300">{rep.estimatedTotalTroops}</p>
                    ) : (
                      <div className="mt-0.5 flex justify-between text-white font-mono text-[11px]">
                        <span>🛡️ {rep.exactInfantry} bộ</span>
                        <span>🏹 {rep.exactArchers} cung</span>
                        <span>🐎 {rep.exactCavalry} kỵ</span>
                      </div>
                    )}
                  </div>
                  {rep.scoutLevel >= 3 && (
                    <div className="space-y-1 rounded border border-white/5 bg-black/40 p-1.5 text-[10px] text-sky-200/90">
                      <p className="font-bold text-amber-300">🎖️ Công nghệ: {rep.militaryTierName} (Bậc {rep.militaryTier})</p>
                      <p>Quân đội: {rep.marchActive ? "⚔️ Đang đem quân xuất trận" : "🛡️ Toàn quân đồn trú tại thành"}</p>
                      {rep.buildings && rep.buildings.length > 0 && (
                        <p className="text-white/60">
                          Công trình ({rep.buildings.length}): {rep.buildings.map((b: { name: string; level: number }) => `${b.name} (${b.level})`).join(", ")}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              );
            })()}
          </div>
        </div>
      )}

      {/* ── Top bar overlay ── */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-start justify-between gap-2 p-3">
        {/* Resource bar — left */}
        <div className="pointer-events-auto flex flex-col gap-1.5">
          {/* Wood */}
          <div className="flex items-center gap-2 rounded-xl border border-amber-500/25 bg-black/65 px-3 py-1.5 backdrop-blur-md">
            <img src="/assets/prototype/ui_icon_wood.png" alt="Gỗ" className="h-6 w-6 object-contain" />
            <div>
              <p className="text-xs font-bold leading-none text-white">{displayWood.toLocaleString("vi-VN")}</p>
              <p className="mt-0.5 text-[10px] leading-none text-amber-300/60">+{snapshot.base.woodPerHour}/h</p>
            </div>
          </div>
          {/* Stone */}
          <div className="flex items-center gap-2 rounded-xl border border-slate-400/25 bg-black/65 px-3 py-1.5 backdrop-blur-md">
            <img src="/assets/prototype/ui_icon_stone.png" alt="Đá" className="h-6 w-6 object-contain" />
            <div>
              <p className="text-xs font-bold leading-none text-white">{displayStone.toLocaleString("vi-VN")}</p>
              <p className="mt-0.5 text-[10px] leading-none text-slate-400/60">+{snapshot.base.stonePerHour}/h</p>
            </div>
          </div>
          <div className="flex items-center gap-2 rounded-xl border border-lime-500/25 bg-black/65 px-3 py-1.5 backdrop-blur-md">
            <img src="/assets/prototype/ui_icon_food.png" alt="Lương thực" className="h-6 w-6 object-contain" />
            <div>
              <p className="text-xs font-bold leading-none text-white">
                {displayFood.toLocaleString("vi-VN")} / {snapshot.base.capacity.toLocaleString("vi-VN")}
              </p>
              <p className="mt-0.5 text-[10px] leading-none text-lime-300/60">+{snapshot.base.foodPerHour}/h · lương thực</p>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-xl border border-cyan-500/20 bg-black/65 px-3 py-1.5 text-[10px] font-bold text-white/75 backdrop-blur-md">
            <span className="inline-flex items-center gap-1">
              <img src="/assets/prototype/ui_icon_iron.png" alt="Sắt" className="h-4 w-4 object-contain" />
              {snapshot.base.iron.toLocaleString("vi-VN")} sắt
            </span>
            <span className="inline-flex items-center gap-1">
              <img src="/assets/prototype/ui_icon_rare.png" alt="Hiếm" className="h-4 w-4 object-contain" />
              {snapshot.base.rare.toLocaleString("vi-VN")} hiếm
            </span>
          </div>
          {/* Total army power */}
          <div className="flex items-center gap-2 rounded-xl border border-teal-500/20 bg-black/65 px-3 py-1.5 font-bold text-white backdrop-blur-md">
            <span className="text-base">⚔️</span>
            <span className="text-[11px] text-white/75">Tổng lực chiến</span>
            <span className="font-mono text-sm text-teal-200">
              {totalArmyPower.toLocaleString("vi-VN")}
            </span>
          </div>

          {/* Active Shield Indicator */}
          {snapshot.base.pvpShieldUntil && new Date(snapshot.base.pvpShieldUntil).getTime() > nowMs && (() => {
            const shieldRemSec = Math.max(0, Math.ceil((new Date(snapshot.base.pvpShieldUntil).getTime() - nowMs) / 1000));
            const hours = Math.floor(shieldRemSec / 3600);
            const mins = Math.floor((shieldRemSec % 3600) / 60);
            return (
              <div className="flex items-center gap-2 rounded-xl border border-sky-400/40 bg-sky-950/80 px-3 py-1.5 text-[11px] font-bold text-sky-200 backdrop-blur-md shadow-md">
                <span>🛡️ Khiên bảo hộ:</span>
                <span className="font-mono text-white">{hours}h {mins}m</span>
              </div>
            );
          })()}

          {/* Active Scout Mission HUD Floating Badge */}
          {activeScout && (() => {
            const remSec = Math.max(0, Math.ceil((activeScout.completesAt - nowMs) / 1000));
            const progress = Math.min(100, Math.max(0, Math.round(((activeScout.totalDurationSeconds - remSec) / activeScout.totalDurationSeconds) * 100)));
            return (
              <div
                onClick={() => {
                  setActiveTab("intel");
                  setShowPanel(true);
                }}
                className="cursor-pointer flex items-center gap-2.5 rounded-xl border border-sky-400/40 bg-black/80 px-3 py-1.5 text-xs text-white backdrop-blur-md shadow-lg shadow-sky-950/40 hover:border-sky-400 transition"
              >
                <span className="animate-spin text-base">🔭</span>
                <div>
                  <div className="flex items-center justify-between gap-3 text-[10px]">
                    <span className="font-bold text-sky-300">Do thám {activeScout.targetName}</span>
                    <span className="font-mono font-bold text-amber-300">{remSec}s</span>
                  </div>
                  <div className="mt-1 h-1.5 w-28 overflow-hidden rounded-full bg-white/20">
                    <div
                      className="h-full bg-sky-400 transition-all duration-300"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })()}

          {/* Active Marches & Operations Floating HUD */}
          <ActiveMarchesHud
            userId={snapshot.userId}
            mapMissions={snapshot.mapMissions}
            baseAttacks={snapshot.baseAttacks}
            mapObjectDefinitions={snapshot.mapObjectDefinitions}
            nowMs={nowMs}
            onOpenMarches={() => {
              setActiveTab("army");
              setShowPanel(true);
            }}
          />
        </div>

        {/* Controls — right */}
        <div className="pointer-events-auto flex flex-col items-end gap-1.5">
          <div className="flex gap-1.5">
            {/* Gift codes — floating, outside the control panel */}
            <button
              type="button"
              onClick={() => setShowGifts((open) => !open)}
              className={`relative rounded-xl border px-3 py-1.5 text-xs font-bold backdrop-blur-md transition active:scale-95 ${
                showGifts
                  ? "border-emerald-300 bg-emerald-600 text-white"
                  : "border-emerald-400/40 bg-emerald-950/80 text-emerald-100 hover:bg-emerald-900/80"
              }`}
            >
              🎁 Quà
              {snapshot.redeemHistory.length > 0 && (
                <span className="absolute -right-1 -top-1 rounded-full bg-emerald-400 px-1.5 text-[9px] font-black text-emerald-950">
                  {snapshot.redeemHistory.length}
                </span>
              )}
            </button>

            {/* View toggle */}
            <button
              type="button"
              onClick={() => setViewMode(viewMode === "world" ? "city" : "world")}
              className="rounded-xl border border-white/15 bg-black/65 px-3 py-1.5 text-xs font-bold text-white backdrop-blur-md transition hover:bg-black/80 active:scale-95"
            >
              {viewMode === "world" ? "🏰 Thành phố" : "🗺️ Thế giới"}
            </button>

            {/* Renderer mode toggle (3D default / 2D) */}
            <button
              type="button"
              onClick={() => {
                const next = renderMode === "3d" ? "2d" : "3d";
                setRenderMode(next);
                try {
                  localStorage.setItem("a2k-renderer", next);
                } catch {}
              }}
              title="Chuyển chế độ hiển thị 3D / 2D"
              className="rounded-xl border border-white/15 bg-black/65 px-2.5 py-1.5 text-xs font-bold text-white backdrop-blur-md transition hover:bg-black/80 active:scale-95"
            >
              {renderMode === "2d" ? "🖼️ 2D" : "🧊 3D"}
            </button>

            {/* Graphics quality */}
            <select
              value={quality}
              onChange={(e) => setQuality(e.target.value as GraphicsQuality)}
              className="rounded-xl border border-white/15 bg-black/65 px-2 py-1.5 text-xs font-bold text-white backdrop-blur-md"
            >
              <option value="LOW">⚡ Low</option>
              <option value="MEDIUM">✨ Med</option>
              <option value="HIGH">🌟 High</option>
            </select>

            {/* Refresh */}
            <button
              type="button"
              onClick={() => void refresh().catch((error: unknown) => {
                setIsError(true);
                setMessage(error instanceof Error ? error.message : "Không thể làm mới.");
              })}
              className="rounded-xl border border-white/15 bg-black/65 px-2.5 py-1.5 text-xs font-bold text-white backdrop-blur-md transition hover:bg-black/80 active:scale-95"
            >
              🔄
            </button>
          </div>

          {/* Toggle panel */}
          <button
            ref={togglePanelBtnRef}
            type="button"
            onClick={() => setShowPanel(!showPanel)}
            className="rounded-xl border border-white/15 bg-black/65 px-3 py-1.5 text-xs font-bold text-white backdrop-blur-md transition hover:bg-black/80 active:scale-95"
          >
            {showPanel ? "✕ Đóng" : "☰ Bảng điều khiển"}
          </button>
        </div>
      </div>

      {/* ── Completion reward toast (pushed by the server) ── */}
      {rewardToast && (
        <div className="pointer-events-none absolute left-1/2 top-20 z-30 -translate-x-1/2 rounded-xl border border-emerald-400/40 bg-emerald-950/90 px-4 py-2 text-center text-xs font-bold text-emerald-100 shadow-xl backdrop-blur-md">
          {rewardToast}
        </div>
      )}

      {/* ── Side panel overlay ── */}
      {showPanel && (
        <div ref={sidePanelRef} className="absolute right-0 top-12 bottom-0 z-10 w-full max-w-sm overflow-y-auto border-l border-white/10 bg-black/70 p-4 backdrop-blur-md sm:max-w-md">
          {/* Message */}
          {message && (
            <p className={`mb-3 rounded-lg border p-2.5 text-xs ${isError ? "border-rose-400/40 bg-rose-400/10 text-rose-300" : "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"}`}>
              {message}
            </p>
          )}

          {/* Offline report */}
          {(snapshot.offline.elapsedSeconds > 60 || snapshot.offline.cappedOfflineTime) && (
            <div className="mb-3 rounded-lg border border-teal-400/20 bg-teal-400/5 p-2.5 text-xs text-teal-200">
              ⏱ Offline {formatElapsed(snapshot.offline.elapsedSeconds)}: +{snapshot.offline.producedWood} gỗ, +{snapshot.offline.producedStone} đá, +{snapshot.offline.producedFood} lương thực
              {snapshot.offline.cappedOfflineTime && " (giới hạn 48h)"}
            </div>
          )}

          {/* Tabs */}
          <div className="mb-3 flex flex-wrap gap-1">
            {(["base", "army", "hospital", "research", "events", "alliance", "build", "intel"] as const).map((tab) => {
              const remTrainSec = snapshot.base.army.trainingType && snapshot.base.army.trainingCompletesAt
                ? Math.max(0, Math.ceil((new Date(snapshot.base.army.trainingCompletesAt).getTime() - nowMs) / 1000))
                : 0;
              const remHealSec = snapshot.base.hospital?.healingType && snapshot.base.hospital?.healingCompletesAt
                ? Math.max(0, Math.ceil((new Date(snapshot.base.hospital.healingCompletesAt).getTime() - nowMs) / 1000))
                : 0;
              const totalWounded = snapshot.base.hospital?.totalWounded ?? 0;
              const remResearchSec = snapshot.base.activeResearch?.completesAt
                ? Math.max(0, Math.ceil((new Date(snapshot.base.activeResearch.completesAt).getTime() - nowMs) / 1000))
                : 0;
              const remCastleSec = snapshot.base.castlePendingLevel && snapshot.base.castleUpgradeCompletesAt
                ? Math.max(0, Math.ceil((new Date(snapshot.base.castleUpgradeCompletesAt).getTime() - nowMs) / 1000))
                : 0;
              const inProgressBuildingsCount = snapshot.buildings.filter((b) => b.status !== "COMPLETED").length;
              const remScoutSec = activeScout ? Math.max(0, Math.ceil((activeScout.completesAt - nowMs) / 1000)) : 0;
              const activeRegionScouts = snapshot.exploration.missions.filter(
                (mission) => mission.status !== "COMPLETED" && mission.status !== "FAILED",
              ).length;
              const activeMarchesCount =
                snapshot.mapMissions.filter(
                  (m) =>
                    m.status === "IN_TRANSIT" ||
                    m.status === "RESOLVING" ||
                    m.status === "RETURNING" ||
                    m.status === "GARRISONED" ||
                    m.status === "OCCUPYING",
                ).length +
                snapshot.baseAttacks.filter(
                  (a) => a.status === "IN_TRANSIT" || a.status === "RESOLVING",
                ).length;
              const hasIncomingAttack = snapshot.baseAttacks.some(
                (a) =>
                  a.defenderUserId === snapshot.userId &&
                  (a.status === "IN_TRANSIT" || a.status === "RESOLVING"),
              );

              let label = "";
              if (tab === "base") {
                label = remCastleSec > 0 ? `🏰 Căn cứ (${remCastleSec}s)` : "🏰 Căn cứ";
              } else if (tab === "army") {
                label = hasIncomingAttack
                  ? "🚨 Quân (BỊ ĐÁNH!)"
                  : remTrainSec > 0
                  ? `⚔️ Quân (${remTrainSec}s)`
                  : activeMarchesCount > 0
                  ? `⚔️ Quân (${activeMarchesCount})`
                  : "⚔️ Quân";
              } else if (tab === "hospital") {
                label = remHealSec > 0 ? `🩹 Viện (${remHealSec}s)` : totalWounded > 0 ? `🩹 Viện (${totalWounded})` : "🩹 Viện";
              } else if (tab === "research") {
                label = remResearchSec > 0 ? `🔬 Nghiên cứu (${remResearchSec}s)` : "🔬 Nghiên cứu";
              } else if (tab === "events") {
                label = "📅 Sự kiện";
              } else if (tab === "alliance") {
                label = "🤝 Liên minh";
              } else if (tab === "build") {
                label = inProgressBuildingsCount > 0 ? `🏗️ Xây (${inProgressBuildingsCount})` : "🏗️ Xây";
              } else {
                label = remScoutSec > 0
                  ? `🔭 Tình báo (${remScoutSec}s)`
                  : activeRegionScouts > 0
                    ? `🔭 Tình báo (${activeRegionScouts})`
                    : `🔭 Tình báo (${Object.keys(scoutReports).length})`;
              }

              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  className={`min-w-0 flex-1 rounded-md px-1.5 py-1.5 text-[10px] font-bold transition sm:text-xs ${
                    activeTab === tab
                      ? "bg-[var(--teal)] text-white shadow-sm"
                      : "bg-white/5 text-white/60 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          {/* ── Tab: Base ── */}
          {activeTab === "base" && (
            <div className="space-y-3">
              {/* Coordinates */}
              <div className="rounded-lg bg-white/5 p-3">
                <p className="text-xs font-bold text-teal-400">📍 Tọa độ</p>
                <p className="mt-1 font-mono text-xs text-white/80">
                  X: {(snapshot.base.coordinateX / 1_000).toFixed(1)} km · Z: {(snapshot.base.coordinateZ / 1_000).toFixed(1)} km
                </p>
              </div>

              <div className="rounded-xl border border-amber-200/10 bg-gradient-to-br from-amber-300/10 to-transparent p-4">
                <p className="text-[10px] font-black uppercase tracking-[0.18em] text-amber-200/70">Thành chính</p>
                <p className="mt-1 text-lg font-bold text-white">{snapshot.base.playerName}</p>
                <p className="mt-1 text-xs text-white/55">
                  Cấp {snapshot.base.castleLevel} · {snapshot.buildings.length} công trình · ô đất không giới hạn ·
                  sức chứa {snapshot.base.capacity.toLocaleString("vi-VN")}
                </p>
                <p className="mt-1 text-xs text-white/55">
                  Chiến lực {(
                    snapshot.base.army.infantry * 10 +
                    snapshot.base.army.archers * 15 +
                    snapshot.base.army.cavalry * 20
                  ).toLocaleString("vi-VN")}
                </p>
                <p className="mt-2 text-[10px] leading-4 text-white/40">
                  Các công trình sản xuất chỉ xuất hiện sau khi bạn tự xây dựng. Dữ liệu tài nguyên hiện có không bị đặt lại.
                </p>
                {snapshot.base.castlePendingLevel && snapshot.base.castleUpgradeCompletesAt ? (() => {
                  const targetMs = new Date(snapshot.base.castleUpgradeCompletesAt).getTime();
                  const remSec = Math.max(0, Math.ceil((targetMs - nowMs) / 1000));
                  const min = Math.floor(remSec / 60);
                  const sec = remSec % 60;
                  return (
                    <div className="mt-3 rounded-xl border border-amber-400/30 bg-amber-950/40 p-3 text-xs text-amber-200 space-y-1.5 shadow-md">
                      <div className="flex items-center justify-between font-bold">
                        <span className="flex items-center gap-1.5 text-amber-300">
                          <span className="animate-pulse">🏰</span> Đang nâng cấp lên cấp {snapshot.base.castlePendingLevel}
                        </span>
                        <span className="font-mono text-amber-100 bg-black/50 px-2 py-0.5 rounded border border-amber-400/30 font-bold">
                          {remSec > 0 ? `${min}:${sec.toString().padStart(2, "0")}` : "Đang hoàn tất…"}
                        </span>
                      </div>
                      <p className="text-[10px] text-amber-300/70">
                        Dự kiến hoàn tất lúc {new Date(targetMs).toLocaleTimeString("vi-VN")}
                      </p>
                    </div>
                  );
                })() : (() => {
                  const upgrade = snapshot.base.castleUpgrade;
                  const maxed = snapshot.base.castleLevel >= 20;
                  const blocked = upgrade.requirements.some((requirement) => !requirement.met);
                  const missingResources =
                    snapshot.base.wood < upgrade.woodCost || snapshot.base.stone < upgrade.stoneCost;
                  return (
                    <div className="mt-3 space-y-2">
                      {upgrade.requirements.length > 0 && (
                        <div className="rounded-lg border border-white/10 bg-black/30 p-2 text-[10px]">
                          <p className="font-bold uppercase tracking-wide text-amber-200/70">Điều kiện nâng cấp</p>
                          {upgrade.requirements.map((requirement) => (
                            <p
                              key={requirement.key}
                              className={requirement.met ? "mt-0.5 text-emerald-300" : "mt-0.5 text-rose-300"}
                            >
                              {requirement.met ? "✓" : "✗"} {requirement.label}
                              <span className="text-white/40"> · {requirement.detail}</span>
                            </p>
                          ))}
                        </div>
                      )}
                      <button
                        type="button"
                        disabled={Boolean(busy) || maxed || blocked || missingResources}
                        onClick={() => void buildingAction("UPGRADE_CASTLE")}
                        className="w-full rounded-lg border border-amber-200/25 bg-amber-200/10 px-3 py-2 text-xs font-bold text-amber-100 hover:bg-amber-200/15 disabled:opacity-40"
                      >
                        {maxed
                          ? "Lâu đài đạt cấp tối đa"
                          : blocked
                            ? "Chưa đủ điều kiện nâng cấp"
                            : `Nâng cấp lâu đài → cấp ${upgrade.nextLevel} · ${upgrade.woodCost} gỗ + ${upgrade.stoneCost} đá · ${formatWorldDuration(upgrade.durationSeconds)}`}
                      </button>
                    </div>
                  );
                })()}

                {/* Wall / defence card */}
                <div className="mt-3 rounded-xl border border-stone-400/25 bg-stone-500/10 p-3 text-xs text-stone-100">
                  <div className="flex items-center justify-between font-bold text-stone-200">
                    <span>🧱 Tường thành</span>
                    <span className="rounded bg-stone-400/20 px-2 py-0.5 text-[10px]">
                      Cấp {snapshot.base.wall.level}/{WORLD_WALL_MAX_LEVEL}
                    </span>
                  </div>
                  <div className="mt-1 grid grid-cols-2 gap-1 text-[10px] text-stone-300/80">
                    <span>HP: {snapshot.base.wall.hitPoints.toLocaleString("vi-VN")}</span>
                    <span>Phòng thủ: +{snapshot.base.defense.bonusPercent}%</span>
                    <span>Giảm cướp: {snapshot.base.defense.lootReductionPercent}%</span>
                    <span>Tháp canh: cấp {snapshot.base.defense.watchtowerLevel}</span>
                  </div>
                  {snapshot.base.wall.pendingLevel !== null && snapshot.base.wall.upgradeCompletesAt ? (
                    <p className="mt-2 rounded border border-stone-400/30 bg-black/40 p-1.5 text-[10px] text-stone-200">
                      Đang nâng lên cấp {snapshot.base.wall.pendingLevel} · còn{" "}
                      {formatWorldDuration(
                        Math.max(
                          0,
                          Math.ceil(
                            (new Date(snapshot.base.wall.upgradeCompletesAt).getTime() - nowMs) / 1000,
                          ),
                        ),
                      )}
                    </p>
                  ) : (() => {
                    const nextWall = snapshot.base.wall.level + 1;
                    const cost = worldWallUpgradeCost(nextWall);
                    const seconds = worldWallUpgradeSeconds(nextWall);
                    const maxed = snapshot.base.wall.level >= WORLD_WALL_MAX_LEVEL;
                    return (
                      <button
                        type="button"
                        disabled={
                          Boolean(busy) ||
                          maxed ||
                          displayWood < cost.wood ||
                          displayStone < cost.stone
                        }
                        onClick={() => void buildingAction("UPGRADE_WALL")}
                        className="mt-2 w-full rounded-lg border border-stone-300/25 bg-stone-300/10 px-3 py-1.5 text-[11px] font-bold text-stone-100 hover:bg-stone-300/15 disabled:opacity-40"
                      >
                        {maxed
                          ? "Tường thành đạt cấp tối đa"
                          : `Nâng tường → cấp ${nextWall} · ${cost.wood} gỗ + ${cost.stone} đá · ${formatWorldDuration(seconds)}`}
                      </button>
                    );
                  })()}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setViewMode("city");
                    setActiveTab("build");
                    setShowPanel(true);
                  }}
                  className="mt-3 w-full rounded-lg border border-amber-200/25 bg-amber-200/10 px-3 py-2 text-xs font-bold text-amber-100 hover:bg-amber-200/15"
                >
                  🏰 Vào thành phố · xây dựng
                </button>
              </div>
            </div>
          )}

          {activeTab === "build" && (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-black uppercase tracking-[0.16em] text-amber-200/80">Quy hoạch thành phố</p>
                  <p className="mt-1 text-[10px] text-white/45">Chọn ô đất trong cảnh 3D để xây hoặc quản lý công trình.</p>
                  <p className="mt-1 text-[10px] text-emerald-300/70">
                    {snapshot.buildings.length} công trình · ô đất & hàng đợi không giới hạn · chi phí tăng dần
                    theo số công trình đã có
                  </p>
                </div>
                {viewMode !== "city" && (
                  <button
                    type="button"
                    onClick={() => setViewMode("city")}
                    className="shrink-0 rounded-lg bg-amber-600 px-2.5 py-1.5 text-[10px] font-bold text-white"
                  >
                    Mở City View
                  </button>
                )}
              </div>
              <CityBuildingPanel
                plotIndex={selectedPlotIndex}
                building={castleBuilding}
                castleLevel={snapshot.base.castleLevel}
                wood={displayWood}
                stone={displayStone}
                busy={Boolean(busy)}
                nowMs={nowMs}
                placedCount={snapshot.buildings.length}
                onChoose={(type) => setPlacementType(type)}
                onAction={(type, plotIndex, buildingType) => {
                  if (type === "BUILD" && !buildingType) return;
                  void buildingAction(type, plotIndex, buildingType);
                }}
                onOpenHospital={() => setActiveTab("hospital")}
              />
              {placementType && (
                <div className="rounded-xl border border-emerald-300/25 bg-emerald-300/5 p-3 text-xs text-emerald-100">
                  <p className="font-bold">
                    Đang chọn: {WORLD_BUILDING_DEFINITIONS[placementType].name} ·{" "}
                    {WORLD_BUILDING_DEFINITIONS[placementType].woodCost}🪵{" "}
                    {WORLD_BUILDING_DEFINITIONS[placementType].stoneCost}🪨
                  </p>
                  <p className="mt-1 text-emerald-200/75">
                    {placementType && isFortificationBuildingType(placementType) ? (
                      <>
                        Chỉ đặt được tại vị trí riêng trên tường:{" "}
                        {placementType === "GATEHOUSE"
                          ? "cổng chính của thành"
                          : "một trong bốn tháp tường thành"}
                        . Di chuột vào marker rồi bấm để xây.
                      </>
                    ) : (
                      <>
                        Di chuột trong thành: ghost tự snap vào ô gần nhất; bấm để đặt xuống.{" "}
                        Ô <strong className="text-rose-300">đỏ</strong> đã có công trình thì không đặt được.
                        Chi phí tăng 10% cho mỗi công trình đã có.
                      </>
                    )}
                  </p>
                  <button
                    type="button"
                    onClick={() => setPlacementType(null)}
                    className="mt-2 rounded-lg border border-white/15 px-3 py-1.5 text-white/70 hover:bg-white/10"
                  >
                    Hủy chọn công trình
                  </button>
                </div>
              )}
            </div>
          )}

          {activeTab === "research" && (
            <WorldResearchPanel
              research={snapshot.research}
              activeResearch={snapshot.base.activeResearch}
              militaryTier={snapshot.base.militaryTier}
              researchSpeedLevel={snapshot.base.researchSpeedLevel}
              castleLevel={snapshot.base.castleLevel}
              resources={{
                wood: displayWood,
                stone: displayStone,
                iron: snapshot.base.iron,
                food: displayFood,
                rare: snapshot.base.rare,
              }}
              busy={busy === "research"}
              nowMs={nowMs}
              onStart={(key) => void researchAction(key)}
            />
          )}

          {/* ── Tab: Army ── */}
          {activeTab === "army" && (
            <div className="space-y-4">
              {/* ── Status of troop dispatches: rogue camps, base attacks, resource gathering ── */}
              <TroopDispatchStatus
                userId={snapshot.userId}
                playerCoordinateX={snapshot.base.coordinateX}
                playerCoordinateZ={snapshot.base.coordinateZ}
                mapMissions={snapshot.mapMissions}
                baseAttacks={snapshot.baseAttacks}
                mapObjectDefinitions={snapshot.mapObjectDefinitions}
                nowMs={nowMs}
                onLocate={handleLocateTarget}
              />

              <div className="border-t border-white/10 pt-3 space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold text-teal-400">Huấn luyện binh sĩ</p>
                  <input
                    type="number"
                    min={1}
                    max={100}
                    value={trainingCount}
                    onChange={(e) => setTrainingCount(Math.min(100, Math.max(1, Number(e.target.value) || 1)))}
                    className="w-16 rounded-md border border-white/10 bg-white/5 px-2 py-1 text-xs text-white"
                  />
                </div>
              {([
                { type: "INFANTRY" as const, label: "🛡️ Bộ binh", count: snapshot.base.army.infantry, cost: "10 gỗ · 5 đá" },
                { type: "ARCHERS" as const, label: "🏹 Cung thủ", count: snapshot.base.army.archers, cost: "15 gỗ · 5 đá" },
                { type: "CAVALRY" as const, label: "🐎 Kỵ binh", count: snapshot.base.army.cavalry, cost: "20 gỗ · 10 đá" },
              ]).map((troop) => {
                const requiredType = WORLD_TRAINING_BUILDINGS[troop.type];
                const requiredName = WORLD_BUILDING_DEFINITIONS[requiredType].name;
                const hasBuilding = snapshot.buildings.some(
                  (building) => building.type === requiredType && (building.level > 0 || building.status === "COMPLETED"),
                );
                return (
                  <div key={troop.type} className="flex items-center justify-between rounded-lg border border-white/10 bg-white/5 p-3">
                    <div>
                      <p className="text-sm font-bold text-white">{troop.label}</p>
                      <p className="text-xs text-white/50">{troop.count.toLocaleString("vi-VN")} quân · {troop.cost}/lính</p>
                      <p className="mt-1 text-[10px] text-white/40">{hasBuilding ? requiredName : `Cần xây ${requiredName}`}</p>
                    </div>
                    <button
                      type="button"
                      disabled={Boolean(busy) || Boolean(snapshot.base.army.trainingType) || !hasBuilding}
                      onClick={() => void act(`train-${troop.type}`, { type: "train", troopType: troop.type, count: trainingCount })}
                      className="rounded-md border border-teal-500 px-2.5 py-1 text-xs font-bold text-teal-400 disabled:opacity-40"
                    >
                      {busy === `train-${troop.type}` ? "…" : `+${trainingCount}`}
                    </button>
                  </div>
                );
              })}
              {snapshot.base.army.trainingType && snapshot.base.army.trainingCompletesAt && (() => {
                const targetMs = new Date(snapshot.base.army.trainingCompletesAt).getTime();
                const remSec = Math.max(0, Math.ceil((targetMs - nowMs) / 1000));
                const min = Math.floor(remSec / 60);
                const sec = remSec % 60;
                const countdownStr = remSec > 0 ? `${min}:${sec.toString().padStart(2, "0")}` : "Đang hoàn tất…";

                const type = snapshot.base.army.trainingType;
                const secPerUnit = type === "INFANTRY" ? 5 : type === "ARCHERS" ? 7 : 10;
                const totalSec = Math.max(1, snapshot.base.army.trainingCount * secPerUnit);
                const percent = Math.min(100, Math.max(0, Math.round(((totalSec - remSec) / totalSec) * 100)));
                const troopLabel = type === "INFANTRY" ? "bộ binh" : type === "ARCHERS" ? "cung thủ" : "kỵ binh";

                return (
                  <div className="rounded-xl border border-teal-500/40 bg-gradient-to-br from-teal-950/60 to-black/60 p-3 text-xs text-teal-100 space-y-2 shadow-lg">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="animate-pulse text-base">⏳</span>
                        <div>
                          <p className="font-bold text-white text-sm">
                            Đang huấn luyện {snapshot.base.army.trainingCount} {troopLabel}
                          </p>
                          <p className="text-[10px] text-teal-300/70">
                            Xong lúc {new Date(targetMs).toLocaleTimeString("vi-VN")} (còn {remSec > 60 ? `${min}p ${sec}s` : `${remSec}s`})
                          </p>
                        </div>
                      </div>
                      <span className="font-mono text-sm font-bold text-teal-200 bg-teal-900/60 px-2.5 py-1 rounded-lg border border-teal-400/30">
                        {countdownStr}
                      </span>
                    </div>

                    {/* Progress Bar */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-[10px] text-teal-300/80 font-bold">
                        <span>Tiến độ hoàn thành</span>
                        <span>{percent}%</span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-black/60">
                        <div
                          className="h-full bg-gradient-to-r from-teal-500 to-emerald-400 transition-all duration-300 ease-out"
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })()}
              {activeMarch && (
                <p className="rounded-md bg-rose-400/10 px-2.5 py-1.5 text-xs text-rose-300">
                  ⚔️ {activeMarch.status === "RETURNING" ? "Quân đang trở về" : "Quân đang hành quân"} · {activeMarch.eventTitle}
                </p>
              )}
              </div>
            </div>
          )}

          {/* ── Tab: Hospital (Quân y viện) ── */}
          {activeTab === "hospital" && (() => {
            const hospital = snapshot.base.hospital;
            const hasHospital = hospital && hospital.level > 0;
            const remHealSec = hospital?.healingType && hospital?.healingCompletesAt
              ? Math.max(0, Math.ceil((new Date(hospital.healingCompletesAt).getTime() - nowMs) / 1000))
              : 0;

            if (!hasHospital) {
              return (
                <div className="space-y-4 rounded-xl border border-amber-500/20 bg-amber-950/20 p-4 text-amber-100">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">🩹</span>
                    <div>
                      <h4 className="font-bold text-sm text-white">Chưa xây Quân y viện</h4>
                      <p className="text-xs text-amber-200/60">Quân y viện tiếp nhận thương binh sau chiến đấu và cứu chữa họ.</p>
                    </div>
                  </div>
                  <div className="rounded-lg border border-amber-400/20 bg-black/40 p-3 text-xs leading-relaxed text-amber-200/80">
                    💡 Hiện tại căn cứ chưa có Quân y viện (Sức chứa: 0). Mọi binh sĩ bị thương khi ra trận sẽ không có nơi điều trị và tử trận! Hãy sang tab <strong>Xây dựng</strong> để xây Quân y viện.
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab("build")}
                    className="w-full rounded-lg bg-amber-600 py-2 text-center text-xs font-bold text-white shadow-md hover:bg-amber-500"
                  >
                    🏗️ Đến mục Xây dựng
                  </button>
                </div>
              );
            }

            const capacityPercent = hospital.capacity > 0
              ? Math.min(100, Math.round((hospital.totalWounded / hospital.capacity) * 100))
              : 0;
            const isFull = hospital.totalWounded >= hospital.capacity && hospital.capacity > 0;

            const troopConfig = [
              { type: "INFANTRY" as const, label: "🛡️ Bộ binh bị thương", count: hospital.woundedInfantry, woodPer: 3, stonePer: 2, secPer: 2 },
              { type: "ARCHERS" as const, label: "🏹 Cung thủ bị thương", count: hospital.woundedArchers, woodPer: 5, stonePer: 2, secPer: 3 },
              { type: "CAVALRY" as const, label: "🐎 Kỵ binh bị thương", count: hospital.woundedCavalry, woodPer: 6, stonePer: 3, secPer: 4 },
            ];

            const selectedTroopData = troopConfig.find((t) => t.type === healSelectedTroop) || troopConfig[0];
            const maxHealable = Math.max(0, selectedTroopData.count);
            const effectiveHealCount = Math.min(maxHealable, Math.max(1, healCount));
            const totalWoodCost = selectedTroopData.woodPer * effectiveHealCount;
            const totalStoneCost = selectedTroopData.stonePer * effectiveHealCount;
            const totalEstSec = selectedTroopData.secPer * effectiveHealCount;

            return (
              <div className="space-y-3">
                {/* Capacity Card */}
                <div className={`rounded-xl border p-3.5 space-y-2 backdrop-blur-md ${
                  isFull ? "border-rose-500/40 bg-rose-950/20 text-rose-200" : "border-emerald-500/30 bg-emerald-950/20 text-emerald-100"
                }`}>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-wider text-emerald-400">Quân y viện (Cấp {hospital.level})</p>
                      <h4 className="text-sm font-bold text-white">Sức chứa thương binh</h4>
                    </div>
                    <span className="font-mono text-sm font-black text-amber-300">
                      {hospital.totalWounded} / {hospital.capacity}
                    </span>
                  </div>

                  <div className="h-2 w-full overflow-hidden rounded-full bg-black/60 border border-white/10">
                    <div
                      className={`h-full transition-all duration-300 ${
                        isFull ? "bg-rose-500" : capacityPercent > 70 ? "bg-amber-400" : "bg-emerald-400"
                      }`}
                      style={{ width: `${capacityPercent}%` }}
                    />
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-white/60">
                    <span>Còn trống: <strong className="text-white">{hospital.availableSpace}</strong> chỗ</span>
                    <span>{capacityPercent}% sức chứa</span>
                  </div>

                  {isFull && (
                    <p className="text-[10px] text-rose-300 bg-rose-900/30 p-2 rounded border border-rose-500/30">
                      ⚠️ Quân y viện đã đầy sức chứa! Thương binh mới ngoài sức chứa sẽ tử trận nếu không được nâng cấp viện hoặc điều trị kịp thời.
                    </p>
                  )}
                </div>

                {/* Healing in progress countdown */}
                {hospital.healingType && hospital.healingCompletesAt && (() => {
                  const targetMs = new Date(hospital.healingCompletesAt).getTime();
                  const remSec = Math.max(0, Math.ceil((targetMs - nowMs) / 1000));
                  const min = Math.floor(remSec / 60);
                  const sec = remSec % 60;
                  const label =
                    hospital.healingType === "INFANTRY"
                      ? "Bộ binh"
                      : hospital.healingType === "ARCHERS"
                        ? "Cung thủ"
                        : "Kỵ binh";
                  return (
                    <div className="rounded-xl border border-teal-500/40 bg-gradient-to-br from-teal-950/60 to-black/60 p-3 text-xs text-teal-100 space-y-2 shadow-lg">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="animate-pulse text-base">🩹</span>
                          <div>
                            <p className="font-bold text-white text-sm">Đang điều trị thương binh</p>
                            <p className="text-[10px] text-teal-300/80">+{hospital.healingCount} {label} đang hồi phục</p>
                          </div>
                        </div>
                        <span className="font-mono text-xs font-bold text-amber-300 bg-black/50 px-2 py-0.5 rounded border border-amber-400/30">
                          {remSec > 0 ? `${min}:${sec.toString().padStart(2, "0")}` : "Hoàn thành!"}
                        </span>
                      </div>
                      <p className="text-[10px] text-white/50">
                        Quân sau khi hồi phục sẽ tự động trở về quân số sẵn sàng mà không cần thao tác thêm.
                      </p>
                    </div>
                  );
                })()}

                {/* Wounded Troops List */}
                <div className="space-y-2">
                  <p className="text-xs font-bold text-teal-400">Danh sách thương binh cần điều trị</p>
                  {troopConfig.map((troop) => {
                    const isSelected = healSelectedTroop === troop.type;
                    return (
                      <div
                        key={troop.type}
                        onClick={() => {
                          setHealSelectedTroop(troop.type);
                          if (troop.count > 0) {
                            setHealCount(troop.count);
                          }
                        }}
                        className={`cursor-pointer rounded-lg border p-3 transition ${
                          isSelected
                            ? "border-amber-400/60 bg-amber-950/30 text-white"
                            : "border-white/10 bg-white/5 text-white/80 hover:bg-white/10"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm font-bold text-white">{troop.label}</p>
                            <p className="text-[11px] text-white/50">
                              Chi phí: {troop.woodPer} gỗ · {troop.stonePer} đá / lính · {troop.secPer}s
                            </p>
                          </div>
                          <div className="text-right">
                            <span className={`font-mono text-base font-black ${troop.count > 0 ? "text-amber-300" : "text-white/30"}`}>
                              {troop.count}
                            </span>
                            <p className="text-[9px] text-white/40">thương binh</p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Treatment dispatch controller */}
                {hospital.totalWounded > 0 ? (
                  <div className="rounded-xl border border-amber-200/10 bg-white/5 p-3.5 space-y-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-amber-200">Điều trị: {selectedTroopData.label}</span>
                      <div className="flex items-center gap-1.5">
                        <input
                          type="number"
                          min={1}
                          max={maxHealable || 1}
                          value={effectiveHealCount}
                          disabled={maxHealable === 0 || Boolean(hospital.healingType)}
                          onChange={(e) => setHealCount(Math.min(maxHealable, Math.max(1, Number(e.target.value) || 1)))}
                          className="w-16 rounded border border-white/20 bg-black/40 px-2 py-0.5 text-right font-mono text-xs text-white"
                        />
                        <button
                          type="button"
                          disabled={maxHealable === 0 || Boolean(hospital.healingType)}
                          onClick={() => setHealCount(maxHealable)}
                          className="rounded bg-white/10 px-2 py-0.5 text-[10px] font-bold text-amber-300 hover:bg-white/20 disabled:opacity-40"
                        >
                          Tất cả
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-white/60 bg-black/30 p-2 rounded">
                      <span>Chi phí: <strong className="text-amber-300">{totalWoodCost}🪵 {totalStoneCost}🪨</strong></span>
                      <span>Dự kiến: <strong className="text-sky-300">{totalEstSec}s</strong></span>
                    </div>

                    <button
                      type="button"
                      disabled={
                        Boolean(busy) ||
                        Boolean(hospital.healingType) ||
                        maxHealable === 0 ||
                        displayWood < totalWoodCost ||
                        displayStone < totalStoneCost
                      }
                      onClick={() =>
                        void act("heal", {
                          type: "heal",
                          troopType: healSelectedTroop,
                          count: effectiveHealCount,
                        })
                      }
                      className="w-full rounded-xl bg-gradient-to-r from-teal-600 to-emerald-600 py-2.5 text-center text-xs font-bold text-white shadow-lg transition hover:brightness-110 disabled:opacity-40"
                    >
                      {busy === "heal"
                        ? "Đang bắt đầu..."
                        : hospital.healingType
                          ? "Đang có đợt điều trị"
                          : maxHealable === 0
                            ? "Không có thương binh loại này"
                            : displayWood < totalWoodCost || displayStone < totalStoneCost
                              ? "Không đủ tài nguyên điều trị"
                              : `🩹 Bắt đầu điều trị (${effectiveHealCount} lính)`}
                    </button>
                  </div>
                ) : (
                  <div className="rounded-xl border border-white/10 bg-white/5 p-4 text-center text-xs text-white/60 space-y-1">
                    <span className="text-2xl">✨</span>
                    <p className="font-bold text-white">Không có thương binh</p>
                    <p className="text-[11px] text-white/40">Quân đoàn của bạn đang khỏe mạnh và sẵn sàng chiến đấu!</p>
                  </div>
                )}
              </div>
            );
          })()}

          {/* ── Tab: Events ── */}
          {activeTab === "events" && (
            <div className="space-y-3">
              {/* Pending rewards */}
              {snapshot.pendingRewards.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-bold text-amber-400">🎁 Thưởng chưa nhận</p>
                  {snapshot.pendingRewards.map((reward) => (
                    <div key={reward.eventId} className="flex items-center justify-between rounded-lg border border-amber-500/20 bg-amber-500/5 p-2.5">
                      <div>
                        <p className="text-xs font-bold text-white">{reward.title}</p>
                        <p className="text-xs text-white/50">{reward.wood} gỗ · {reward.stone} đá</p>
                      </div>
                      <button
                        type="button"
                        disabled={Boolean(busy)}
                        onClick={() => void act(`claim-${reward.eventId}`, { type: "claim", eventId: reward.eventId })}
                        className="rounded-md bg-amber-500 px-2 py-1 text-xs font-bold text-white disabled:opacity-40"
                      >
                        Nhận
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* Events list */}
              {snapshot.events.map((event) => (
                <div key={event.id} className="rounded-lg border border-white/10 bg-white/5 p-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-xs font-bold text-teal-400">
                        {event.status === "ACTIVE" ? "🟢 Đang diễn ra" : event.status === "SCHEDULED" ? "🔵 Sắp tới" : event.status === "COMPLETED" ? "✅ Hoàn thành" : event.status}
                      </p>
                      <p className="mt-0.5 text-sm font-bold text-white">{event.title}</p>
                      <p className="mt-0.5 text-xs text-white/40">{event.participantCount}/{event.participantLimit} người</p>
                      <p className="mt-0.5 text-[10px] text-white/40">Yêu cầu Thành chính cấp {event.minFactoryLevel}+</p>
                    </div>
                    {event.status === "ACTIVE" && !event.joined && (
                      <button
                        type="button"
                        disabled={Boolean(busy) || snapshot.base.castleLevel < event.minFactoryLevel}
                        onClick={() => void act(`join-${event.id}`, { type: "join", eventId: event.id })}
                        className="shrink-0 rounded-md border border-teal-500 px-2 py-1 text-xs font-bold text-teal-400 disabled:opacity-40"
                      >
                        {snapshot.base.castleLevel < event.minFactoryLevel ? `Cần cấp ${event.minFactoryLevel}` : "Tham gia"}
                      </button>
                    )}
                    {event.status === "ACTIVE" && event.joined && event.eventType === "RESOURCE_RUSH" && (
                      <button
                        type="button"
                        disabled={Boolean(busy)}
                        onClick={() => void act(`contribute-${event.id}`, { type: "contribute", eventId: event.id })}
                        className="shrink-0 rounded-md bg-teal-600 px-2 py-1 text-xs font-bold text-white disabled:opacity-40"
                      >
                        Đóng góp
                      </button>
                    )}
                  </div>

                  {/* Boss HP bar */}
                  {event.eventType === "WORLD_BOSS" && (
                    <div className="mt-2">
                      <div className="flex justify-between text-xs text-white/50">
                        <span>🐲 Boss</span>
                        <span>{event.bossHpRemaining.toLocaleString("vi-VN")} / {event.bossHp.toLocaleString("vi-VN")}</span>
                      </div>
                      <div className="mt-1 h-2 overflow-hidden rounded-full bg-white/10">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-rose-600 to-orange-400"
                          style={{ width: `${event.bossHp > 0 ? Math.max(0, (event.bossHpRemaining / event.bossHp) * 100) : 0}%` }}
                        />
                      </div>
                    </div>
                  )}

                  {/* World Boss dispatch */}
                  {event.status === "ACTIVE" && event.joined && event.eventType === "WORLD_BOSS" && !event.activeMarch && (
                    <div className="mt-2 border-t border-white/10 pt-2">
                      <p className="text-xs font-bold text-white/70">Điều quân đánh boss</p>
                      <div className="mt-1 flex gap-1.5">
                        {([
                          ["infantry", "BB", snapshot.base.army.infantry],
                          ["archers", "CT", snapshot.base.army.archers],
                          ["cavalry", "KB", snapshot.base.army.cavalry],
                        ] as const).map(([field, label, available]) => (
                          <label key={field} className="flex-1 text-xs text-white/40">
                            {label} ({available})
                            <input
                              type="number"
                              min={0}
                              max={available}
                              value={marchArmy[field]}
                              onChange={(e) => setMarchArmy((c) => ({
                                ...c,
                                [field]: Math.max(0, Math.min(available, Number(e.target.value) || 0)),
                              }))}
                              className="mt-0.5 w-full rounded border border-white/10 bg-white/5 px-1.5 py-1 text-xs text-white"
                            />
                          </label>
                        ))}
                      </div>
                      <button
                        type="button"
                        disabled={Boolean(busy) || Object.values(marchArmy).reduce((s, c) => s + c, 0) === 0}
                        onClick={() => void act(`march-${event.id}`, { type: "dispatch", eventId: event.id, ...marchArmy })}
                        className="mt-2 w-full rounded-md bg-rose-600 px-2 py-1.5 text-xs font-bold text-white disabled:opacity-40"
                      >
                        Cử quân đi đánh
                      </button>
                    </div>
                  )}

                  {/* Leaderboard */}
                  {event.leaderboard.length > 0 && (
                    <div className="mt-2 border-t border-white/10 pt-2">
                      {event.leaderboard.slice(0, 5).map((player, idx) => (
                        <div key={`${event.id}-${idx}`} className="flex justify-between py-0.5 text-xs text-white/50">
                          <span>{idx + 1}. {player.name}</span>
                          <span className="font-bold text-white/70">{player.score.toLocaleString("vi-VN")}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* ── Tab: Alliance ── */}
          {activeTab === "alliance" && (
            <WorldAlliancePanel />
          )}

          {/* ── Tab: Intel (Tình báo & Trinh sát) ── */}
          {activeTab === "intel" && (
            <div className="space-y-3">
              {/* Scout Camp overview */}
              <div className="rounded-xl border border-sky-400/30 bg-gradient-to-br from-sky-950/60 to-black/60 p-3 text-xs text-sky-100">
                <div className="flex items-center justify-between font-bold text-sky-300">
                  <span className="flex items-center gap-1.5 text-sm">🔭 Trại trinh sát</span>
                  <span className="rounded bg-sky-400/20 px-2 py-0.5 text-[11px] text-sky-200">
                    Cấp {scoutCampLevel}/3
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-sky-200/70">
                  Bán kính quan sát hiện tại:{" "}
                  <strong className="text-white">{(viewRadiusMeters / 1_000).toFixed(0)} km</strong>
                </p>
                <div className="mt-2 space-y-1 rounded-lg border border-white/5 bg-black/40 p-2 text-[10px]">
                  <p className={scoutCampLevel >= 1 ? "text-emerald-300 font-bold" : "text-white/40"}>
                    {scoutCampLevel >= 1 ? "✓" : "○"} Cấp 1 (3km): Ước lượng quân số và tài nguyên cơ bản.
                  </p>
                  <p className={scoutCampLevel >= 2 ? "text-emerald-300 font-bold" : "text-white/40"}>
                    {scoutCampLevel >= 2 ? "✓" : "○"} Cấp 2 (6km): Thống kê chính xác từng binh chủng, kho, lương thực.
                  </p>
                  <p className={scoutCampLevel >= 3 ? "text-emerald-300 font-bold" : "text-white/40"}>
                    {scoutCampLevel >= 3 ? "✓" : "○"} Cấp 3 (10km): Báo cáo công nghệ quân sự, trạng thái xuất quân và công trình chi tiết.
                  </p>
                </div>
              </div>

              {/* Fog of war & region scouting */}
              {(() => {
                const regionSizeKm = snapshot.exploration.regionSizeMeters / 1_000;
                const revealedSet = new Set(
                  snapshot.exploration.regions.map((region) => regionKey(region.regionX, region.regionZ)),
                );
                const currentRegion = worldToRegion(
                  snapshot.base.coordinateX,
                  snapshot.base.coordinateZ,
                );
                const candidateCells = new Map<string, { regionX: number; regionZ: number }>();
                for (const region of snapshot.exploration.regions) {
                  for (let dx = -1; dx <= 1; dx += 1) {
                    for (let dz = -1; dz <= 1; dz += 1) {
                      if (dx === 0 && dz === 0) continue;
                      const regionX = region.regionX + dx;
                      const regionZ = region.regionZ + dz;
                      const key = regionKey(regionX, regionZ);
                      if (revealedSet.has(key)) continue;
                      candidateCells.set(key, { regionX, regionZ });
                    }
                  }
                }
                const frontier = [...candidateCells.values()]
                  .filter((region) =>
                    isRegionOnFrontier(region.regionX, region.regionZ, revealedSet),
                  )
                  .map((region) => ({
                    ...region,
                    distanceMeters: regionDistanceMeters(
                      snapshot.base.coordinateX,
                      snapshot.base.coordinateZ,
                      region.regionX,
                      region.regionZ,
                    ),
                  }))
                  .sort((a, b) => a.distanceMeters - b.distanceMeters);
                const activeMissions = snapshot.exploration.missions.filter(
                  (mission) => mission.status !== "COMPLETED" && mission.status !== "FAILED",
                );
                const resolvedMissions = snapshot.exploration.missions
                  .filter((mission) => mission.status === "COMPLETED" || mission.status === "FAILED")
                  .slice(0, 6);
                const scoutTotal =
                  scoutRegionForm.infantry + scoutRegionForm.archers + scoutRegionForm.cavalry;
                const targetKey = regionKey(scoutRegionForm.regionX, scoutRegionForm.regionZ);
                const targetRevealed = revealedSet.has(targetKey);
                const targetOnFrontier = isRegionOnFrontier(
                  scoutRegionForm.regionX,
                  scoutRegionForm.regionZ,
                  revealedSet,
                );
                const canDispatchScout =
                  !busy &&
                  scoutCampLevel >= 1 &&
                  scoutTotal >= 1 &&
                  scoutTotal <= SCOUT_MISSION_MAX_TROOPS &&
                  displayWood >= SCOUT_MISSION_WOOD_COST &&
                  displayFood >= SCOUT_MISSION_FOOD_COST &&
                  !targetRevealed &&
                  targetOnFrontier;

                return (
                  <div className="space-y-2">
                    <div className="rounded-xl border border-indigo-400/30 bg-gradient-to-br from-indigo-950/60 to-black/60 p-3 text-xs text-indigo-100">
                      <div className="flex items-center justify-between font-bold text-indigo-300">
                        <span className="flex items-center gap-1.5 text-sm">🌫️ Sương mù lãnh thổ</span>
                        <span className="rounded bg-indigo-400/20 px-2 py-0.5 text-[11px] text-indigo-200">
                          {snapshot.exploration.percent}%
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] text-indigo-200/70">
                        Đã mở {snapshot.exploration.revealedInView}/{snapshot.exploration.totalInView} vùng
                        trong tầm nhìn · mỗi vùng {regionSizeKm} km
                      </p>
                      <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-black/60">
                        <div
                          className="h-full bg-gradient-to-r from-indigo-400 via-sky-300 to-teal-300 transition-all duration-300"
                          style={{ width: `${snapshot.exploration.percent}%` }}
                        />
                      </div>
                      <p className="mt-1.5 text-[10px] text-indigo-200/60">
                        Vị trí hiện tại: vùng ({currentRegion.regionX}, {currentRegion.regionZ}). Chỉ có thể
                        trinh sát vùng tiếp giáp đã mở.
                      </p>
                    </div>

                    {activeMissions.length > 0 && (
                      <div className="space-y-1.5">
                        <p className="text-[11px] font-bold text-sky-200/80">
                          🧭 Đoàn trinh sát đang hoạt động ({activeMissions.length})
                        </p>
                        {activeMissions.map((mission) => {
                          const targetMs = new Date(mission.completesAt).getTime();
                          const remSec = Math.max(0, Math.ceil((targetMs - nowMs) / 1_000));
                          const total = Math.max(
                            1,
                            targetMs - new Date(mission.dispatchedAt).getTime(),
                          );
                          const progress = Math.min(
                            100,
                            Math.max(0, Math.round(((total / 1_000 - remSec) / (total / 1_000)) * 100)),
                          );
                          return (
                            <div
                              key={mission.id}
                              className="rounded-lg border border-sky-400/25 bg-black/50 p-2 text-[11px] text-sky-100"
                            >
                              <div className="flex items-center justify-between font-bold">
                                <span>
                                  Vùng ({mission.targetRegionX}, {mission.targetRegionZ})
                                </span>
                                <span className="rounded bg-sky-400/15 px-1.5 py-0.5 text-[10px] text-sky-200">
                                  {explorationStatusLabel(mission.status)}
                                </span>
                              </div>
                              <div className="mt-1 flex items-center justify-between text-[10px] text-white/55">
                                <span>
                                  🛡️ {mission.infantry} · 🏹 {mission.archers} · 🐎 {mission.cavalry}
                                </span>
                                <span className="font-mono text-amber-300">{remSec}s</span>
                              </div>
                              <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-black/60">
                                <div
                                  className="h-full bg-gradient-to-r from-sky-400 to-teal-300 transition-all duration-300"
                                  style={{ width: `${progress}%` }}
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    <div className="rounded-xl border border-white/10 bg-white/5 p-3 text-xs">
                      <p className="font-bold text-white/80">🚩 Mở rộng sương mù</p>
                      <p className="mt-0.5 text-[10px] text-white/45">
                        Chọn một vùng tiếp giáp bên dưới rồi điều quân trinh sát. Quân sẽ trở về sau khi hoàn
                        tất.
                      </p>
                      {frontier.length === 0 ? (
                        <p className="mt-2 rounded bg-black/30 p-2 text-[10px] text-white/40">
                          Không có vùng tiếp giáp nào trong dữ liệu hiện tại.
                        </p>
                      ) : (
                        <div className="mt-2 grid max-h-40 grid-cols-2 gap-1 overflow-y-auto pr-0.5">
                          {frontier.slice(0, 24).map((region) => {
                            const key = regionKey(region.regionX, region.regionZ);
                            const selected = key === targetKey;
                            return (
                              <button
                                key={key}
                                type="button"
                                onClick={() =>
                                  setScoutRegionForm((prev) => ({
                                    ...prev,
                                    regionX: region.regionX,
                                    regionZ: region.regionZ,
                                  }))
                                }
                                className={`rounded-md border px-1.5 py-1 text-left text-[10px] transition ${
                                  selected
                                    ? "border-teal-400/60 bg-teal-500/20 text-teal-100"
                                    : "border-white/10 bg-black/30 text-white/60 hover:border-sky-400/40 hover:text-white"
                                }`}
                              >
                                <span className="block font-mono font-bold">
                                  ({region.regionX}, {region.regionZ})
                                </span>
                                <span className="text-white/40">
                                  {(region.distanceMeters / 1_000).toFixed(1)} km
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      )}

                      <div className="mt-2 grid grid-cols-5 gap-1">
                        <label className="col-span-1 text-[10px] text-white/40">
                          Vùng X
                          <input
                            type="number"
                            value={scoutRegionForm.regionX}
                            onChange={(event) =>
                              setScoutRegionForm((prev) => ({
                                ...prev,
                                regionX: Number(event.target.value) || 0,
                              }))
                            }
                            className="mt-0.5 w-full rounded border border-white/15 bg-black/40 px-1 py-1 font-mono text-[11px] text-white"
                          />
                        </label>
                        <label className="col-span-1 text-[10px] text-white/40">
                          Vùng Z
                          <input
                            type="number"
                            value={scoutRegionForm.regionZ}
                            onChange={(event) =>
                              setScoutRegionForm((prev) => ({
                                ...prev,
                                regionZ: Number(event.target.value) || 0,
                              }))
                            }
                            className="mt-0.5 w-full rounded border border-white/15 bg-black/40 px-1 py-1 font-mono text-[11px] text-white"
                          />
                        </label>
                        {(["infantry", "archers", "cavalry"] as const).map((troop) => (
                          <label key={troop} className="text-[10px] text-white/40">
                            {troop === "infantry" ? "Bộ" : troop === "archers" ? "Cung" : "Kỵ"}
                            <input
                              type="number"
                              min={0}
                              max={snapshot.base.army[troop]}
                              value={scoutRegionForm[troop]}
                              onChange={(event) =>
                                setScoutRegionForm((prev) => ({
                                  ...prev,
                                  [troop]: Math.max(0, Number(event.target.value) || 0),
                                }))
                              }
                              className="mt-0.5 w-full rounded border border-white/15 bg-black/40 px-1 py-1 font-mono text-[11px] text-white"
                            />
                          </label>
                        ))}
                      </div>

                      <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-[10px]">
                        <span className={scoutTotal > 0 && scoutTotal <= SCOUT_MISSION_MAX_TROOPS ? "text-emerald-300" : "text-rose-300"}>
                          Quân: {scoutTotal}/{SCOUT_MISSION_MAX_TROOPS}
                        </span>
                        <span className={displayWood >= SCOUT_MISSION_WOOD_COST ? "text-emerald-300" : "text-rose-300"}>
                          🪵 {SCOUT_MISSION_WOOD_COST}
                        </span>
                        <span className={displayFood >= SCOUT_MISSION_FOOD_COST ? "text-emerald-300" : "text-rose-300"}>
                          🌾 {SCOUT_MISSION_FOOD_COST}
                        </span>
                        <span className={targetOnFrontier ? "text-emerald-300" : "text-amber-300"}>
                          {targetRevealed ? "Vùng đã mở" : targetOnFrontier ? "Vùng tiếp giáp" : "Chưa tiếp giáp"}
                        </span>
                      </div>

                      <button
                        type="button"
                        disabled={!canDispatchScout}
                        onClick={() =>
                          void act("scout-region", {
                            type: "scoutRegion",
                            targetRegionX: scoutRegionForm.regionX,
                            targetRegionZ: scoutRegionForm.regionZ,
                            infantry: scoutRegionForm.infantry,
                            archers: scoutRegionForm.archers,
                            cavalry: scoutRegionForm.cavalry,
                          })
                        }
                        className="mt-2 w-full rounded-lg bg-sky-600 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-sky-500 disabled:opacity-40"
                      >
                        {scoutCampLevel < 1 ? "Cần Trại trinh sát cấp 1" : "🔭 Phái đoàn trinh sát"}
                      </button>
                    </div>

                    {resolvedMissions.length > 0 && (
                      <div className="space-y-1">
                        <p className="text-[11px] font-bold text-white/60">📜 Kết quả trinh sát gần đây</p>
                        {resolvedMissions.map((mission) => (
                          <div
                            key={mission.id}
                            className="rounded-lg border border-white/10 bg-black/30 p-2 text-[10px] text-white/60"
                          >
                            <div className="flex items-center justify-between">
                              <span className="font-mono font-bold text-white/80">
                                ({mission.targetRegionX}, {mission.targetRegionZ})
                              </span>
                              <span
                                className={
                                  mission.status === "COMPLETED"
                                    ? "text-emerald-300"
                                    : "text-rose-300"
                                }
                              >
                                {explorationStatusLabel(mission.status)}
                              </span>
                            </div>
                            <p className="mt-0.5">
                              Mở thêm {mission.revealedCount} vùng · +{mission.rewardWood}🪵 +{mission.rewardStone}🪨
                              {mission.rewardFood > 0 ? ` +${mission.rewardFood}🌾` : ""}
                              {mission.rewardIron > 0 ? ` +${mission.rewardIron}⛏️` : ""}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })()}

              {/* Active Scout Mission Card */}
              {activeScout && (() => {
                const remSec = Math.max(0, Math.ceil((activeScout.completesAt - nowMs) / 1000));
                const progress = Math.min(100, Math.max(0, Math.round(((activeScout.totalDurationSeconds - remSec) / activeScout.totalDurationSeconds) * 100)));
                return (
                  <div className="rounded-xl border border-sky-400/50 bg-gradient-to-r from-sky-950/80 to-teal-950/80 p-3 text-xs text-sky-100 shadow-lg space-y-2">
                    <div className="flex items-center justify-between font-bold">
                      <span className="flex items-center gap-1.5 text-sky-300">
                        <span className="animate-spin">🔭</span> Đang trên đường thám thính...
                      </span>
                      <span className="font-mono text-amber-300 bg-black/60 px-2 py-0.5 rounded border border-sky-400/40 font-bold">
                        {remSec}s còn lại
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-white font-bold">{activeScout.targetName}</span>
                      <span className="text-white/60">Cách {(activeScout.distanceMeters / 1000).toFixed(1)} km</span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-black/60">
                      <div
                        className="h-full bg-gradient-to-r from-sky-400 via-teal-300 to-amber-300 transition-all duration-300 ease-out"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>
                );
              })()}

              {/* Saved Scout Reports List */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-white/80">
                  <span>📜 Bản tin tình báo đã lưu ({Object.keys(scoutReports).length})</span>
                  {Object.keys(scoutReports).length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setScoutReports({});
                        localStorage.removeItem(`world_scout_reports_${snapshot.userId}`);
                      }}
                      className="text-[10px] text-rose-400 hover:underline"
                    >
                      Xóa tất cả
                    </button>
                  )}
                </div>

                {Object.keys(scoutReports).length === 0 ? (
                  <div className="rounded-lg border border-white/10 bg-white/5 p-4 text-center text-xs text-white/40">
                    Chưa có bản tin tình báo nào. Hãy chọn một căn cứ trên bản đồ thế giới và bấm <strong>Do thám</strong>!
                  </div>
                ) : (
                  Object.values(scoutReports)
                    .sort((a, b) => new Date(b.scoutedAt).getTime() - new Date(a.scoutedAt).getTime())
                    .map((rep) => (
                      <div
                        key={rep.targetUserId}
                        className="rounded-xl border border-sky-400/25 bg-black/50 p-3 text-xs text-sky-100 shadow-md transition hover:border-sky-400/50 space-y-2"
                      >
                        <div className="flex items-start justify-between border-b border-white/10 pb-1.5">
                          <div>
                            <p className="font-bold text-white text-sm">{rep.targetName}</p>
                            <p className="text-[10px] text-sky-300/80">
                              Thành cấp {rep.castleLevel} · Cách {(rep.distanceMeters / 1000).toFixed(1)} km · Toạ độ ({Math.round((rep.targetX ?? 0) / 1000)}k, {Math.round((rep.targetZ ?? 0) / 1000)}k)
                            </p>
                          </div>
                          <span className="text-[10px] text-white/40">
                            {new Date(rep.scoutedAt).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" })}
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-1 text-[11px] text-white/90">
                          <div>🪵 ~{rep.approximateWood} gỗ</div>
                          <div>🪨 ~{rep.approximateStone} đá</div>
                          {rep.food !== undefined && <div>🌾 {rep.food} lương thực</div>}
                          {rep.warehouseLevel !== undefined && <div>📦 Kho cấp {rep.warehouseLevel}</div>}
                        </div>

                        <div className="rounded bg-white/5 p-1.5 text-[11px]">
                          <span className="text-[10px] uppercase font-bold text-sky-300/80">Binh lực: </span>
                          {rep.scoutLevel === 1 ? (
                            <span className="font-bold text-amber-300">{rep.estimatedTotalTroops}</span>
                          ) : (
                            <span className="font-mono text-white">
                              🛡️ {rep.exactInfantry} bộ · 🏹 {rep.exactArchers} cung · 🐎 {rep.exactCavalry} kỵ
                            </span>
                          )}
                        </div>

                        {rep.scoutLevel >= 3 && (
                          <div className="text-[10px] text-sky-200/80 space-y-0.5">
                            <p>🎖️ Công nghệ: <span className="font-bold text-amber-300">{rep.militaryTierName}</span></p>
                            <p>{rep.marchActive ? "⚔️ Quân đang hành quân ngoài" : "🛡️ Đang đồn trú toàn bộ tại thành"}</p>
                          </div>
                        )}

                        <div className="flex items-center justify-end gap-2 pt-1 border-t border-white/5">
                          <button
                            type="button"
                            onClick={() => {
                              const targetBase = snapshot.nearbyBases.find((b) => b.userId === rep.targetUserId);
                              if (targetBase) {
                                setSelectedRemoteBase(targetBase);
                                setViewMode("world");
                                const { x: relX, z: relZ } = worldToRender(
                                  targetBase.coordinateX,
                                  targetBase.coordinateZ,
                                  snapshot.base.coordinateX,
                                  snapshot.base.coordinateZ,
                                );
                                focusOn([relX, 5, relZ]);
                              }
                            }}
                            className="rounded bg-sky-500/20 px-2 py-1 text-[11px] font-bold text-sky-200 hover:bg-sky-500/30"
                          >
                            🗺️ Xem mục tiêu
                          </button>
                          <button
                            type="button"
                            disabled={Boolean(busy) || displayWood < 30 || displayFood < 20}
                            onClick={() => void act("scout-base", { type: "scoutBase", targetUserId: rep.targetUserId })}
                            className="rounded bg-teal-500/20 px-2 py-1 text-[11px] font-bold text-teal-200 hover:bg-teal-500/30 disabled:opacity-40"
                          >
                            🔭 Do thám lại
                          </button>
                        </div>
                      </div>
                    ))
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── Floating gift panel — outside the control panel ── */}
      {showGifts && (
        <div className="absolute right-3 top-24 z-30 w-80 max-w-[calc(100vw-1.5rem)] overflow-hidden rounded-xl border border-emerald-400/40 bg-[#0b1512]/95 shadow-2xl backdrop-blur-md">
          <div className="flex items-center justify-between border-b border-emerald-400/20 px-4 py-2.5">
            <p className="text-sm font-bold text-emerald-200">🎁 Mã quà tặng</p>
            <button
              type="button"
              onClick={() => setShowGifts(false)}
              className="rounded px-1.5 text-white/60 hover:bg-white/10 hover:text-white"
            >
              ✕
            </button>
          </div>
          <div className="max-h-[60vh] space-y-3 overflow-y-auto p-4 text-xs text-emerald-100">
            <div className="rounded-xl border border-emerald-300/25 bg-emerald-500/10 p-3">
              <p className="text-[11px] leading-4 text-emerald-200/70">
                Nhập mã sự kiện để nhận gỗ, đá, lương thực, sắt và A2 Coin. Mỗi mã có thể giới hạn
                tổng lượt dùng và số lượt mỗi người chơi.
              </p>
              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  void redeemGiftCode();
                }}
                className="mt-3 flex gap-1.5"
              >
                <input
                  value={giftCode}
                  onChange={(event) => setGiftCode(event.target.value.toUpperCase())}
                  placeholder="A2KINGDOM"
                  className="min-w-0 flex-1 rounded-lg border border-white/15 bg-black/40 px-2 py-1.5 font-mono text-xs text-white placeholder:text-white/30"
                />
                <button
                  type="submit"
                  disabled={redeeming || giftCode.trim().length < 4}
                  className="rounded-lg bg-emerald-600 px-3 py-1.5 text-[11px] font-bold text-white disabled:opacity-40"
                >
                  {redeeming ? "Đang nhập…" : "Nhập mã"}
                </button>
              </form>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-bold text-white/70">
                Lịch sử đã nhập ({snapshot.redeemHistory.length})
              </p>
              {snapshot.redeemHistory.length === 0 ? (
                <div className="rounded-lg border border-white/10 bg-white/5 p-4 text-center text-xs text-white/40">
                  Bạn chưa nhập mã quà tặng nào.
                </div>
              ) : (
                snapshot.redeemHistory.map((entry) => (
                  <div
                    key={entry.id}
                    className="rounded-lg border border-emerald-300/20 bg-black/40 p-2.5 text-[11px] text-emerald-100"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono font-bold text-emerald-200">{entry.codePreview}</span>
                      <span className="text-[10px] text-white/40">{utcLabel(entry.redeemedAt)}</span>
                    </div>
                    <p className="mt-0.5 text-white/60">{entry.campaign}</p>
                    <p className="mt-1 text-emerald-200/80">
                      +{entry.rewardWood}🪵 +{entry.rewardStone}🪨 +{entry.rewardFood}🌾
                      {entry.rewardIron > 0 ? ` +${entry.rewardIron}⛏️` : ""}
                      {entry.rewardA2Coin > 0 ? ` +${entry.rewardA2Coin} A2 Coin` : ""}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── Bottom info bar ── */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex items-end justify-between gap-3 p-3">
        <div className="flex items-end gap-3">
          {/* Minimap */}
          <div className="pointer-events-auto">
            <Minimap
              cityX={snapshot.base.coordinateX}
              cityZ={snapshot.base.coordinateZ}
              viewRadiusMeters={viewRadiusMeters}
              nearbyBases={snapshot.nearbyBases.map((base) => ({
                coordinateX: base.coordinateX,
                coordinateZ: base.coordinateZ,
                displayName: base.displayName || base.username,
                pvpShieldUntil: base.pvpShieldUntil,
              }))}
            />
          </div>
          <div className="pointer-events-auto flex flex-col gap-1">
            <div className="rounded-lg bg-black/50 px-3 py-1 text-xs text-white/50 backdrop-blur-sm">
              <FPSCounter /> · {quality} · {viewMode === "city" ? "City View" : "World Map"}
            </div>
            <div className="flex items-center gap-1.5 rounded-lg bg-black/50 px-3 py-1 text-[10px] text-white/40 backdrop-blur-sm">
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  realtime.status === "live"
                    ? "bg-emerald-400"
                    : realtime.status === "connecting"
                      ? "animate-pulse bg-amber-300"
                      : realtime.status === "polling"
                        ? "bg-amber-400"
                        : "bg-red-400"
                }`}
              />
              {realtime.status === "live"
                ? "Realtime"
                : realtime.status === "connecting"
                  ? "Đang kết nối"
                  : realtime.status === "polling"
                    ? "Đồng bộ 12s"
                    : "Ngoại tuyến"}
            </div>
            <div className="rounded-lg bg-black/50 px-3 py-1 text-[10px] text-white/30 backdrop-blur-sm">
              LMB: Xoay · RMB: Di chuyển · Scroll: Zoom · V: Đổi góc · M: Menu · 1/2/3: Quality
            </div>
          </div>
        </div>
        <div className="pointer-events-auto rounded-lg bg-black/50 px-3 py-1 text-[10px] text-white/30 backdrop-blur-sm text-right">
          A2 Kingdom 3D<br />
          <span className="text-white/20">v2.0 — Three.js</span>
        </div>
      </div>
    </div>
  );
}
