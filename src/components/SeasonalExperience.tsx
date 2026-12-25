"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  getSeasonalPreferenceSnapshot,
  getServerSeasonalPreferenceSnapshot,
  loadSeasonalPreference,
  subscribeToSeasonalPreference,
} from "@/lib/seasonal/preferences";
import { BUILTIN_EVENTS, mergeAdminEvents } from "@/lib/seasonal/registry";
import { computeSeasonalState, selectActiveEvent } from "@/lib/seasonal/resolver";
import { isThemeId } from "@/lib/seasonal/theme-catalog";
import type {
  ResolvedSeason,
  SeasonalEventConfig,
  SeasonalPreference,
  SeasonalState,
  ThemeId,
} from "@/lib/seasonal/types";

export const SEASONAL_THEME_LABELS: Readonly<Record<ThemeId, string>> = {
  noel: "Giáng sinh",
  "new-year": "Tết Dương lịch",
  valentine: "Valentine",
  "intl-womens-day": "Quốc tế Phụ nữ",
  "april-fools": "Ngày Cá tháng Tư",
  "labor-day": "Quốc tế Lao động",
  "vn-national-day": "Quốc khánh Việt Nam",
  halloween: "Halloween",
  "tet-nguyen-dan": "Tết Nguyên Đán",
};

export interface SeasonalUpcoming {
  eventId: string;
  name: string;
  startsAt: string;
}

export type SeasonalApiStatus = "loading" | "ready" | "error";

export interface SeasonalView {
  preference: SeasonalPreference;
  state: SeasonalState;
  /** Sự kiện lịch đang hoạt động (đã gồm override admin khi API sẵn sàng). */
  autoEvent: ResolvedSeason | null;
  upcoming: SeasonalUpcoming[];
  apiStatus: SeasonalApiStatus;
}

const SERVER_VIEW: SeasonalView = {
  preference: { mode: "auto" },
  state: { themeId: null, event: null },
  autoEvent: null,
  upcoming: [],
  apiStatus: "loading",
};

const listeners = new Set<() => void>();
let currentView: SeasonalView = SERVER_VIEW;
let serverActive: ResolvedSeason | null = null;
let upcoming: SeasonalUpcoming[] = [];
let apiStatus: SeasonalApiStatus = "loading";
let fetchStarted = false;
let fetchInFlight = false;
let requestSeq = 0;

function notify(): void {
  for (const listener of listeners) listener();
}

function parseActive(value: unknown): ResolvedSeason | null {
  if (typeof value !== "object" || value === null) return null;
  const candidate = value as Record<string, unknown>;
  if (
    typeof candidate.eventId !== "string" ||
    typeof candidate.name !== "string" ||
    !isThemeId(candidate.themeId)
  ) {
    return null;
  }
  return {
    eventId: candidate.eventId,
    name: candidate.name,
    themeId: candidate.themeId,
    priority: typeof candidate.priority === "number" ? candidate.priority : 0,
    motionProfile:
      candidate.motionProfile === "snow" ||
      candidate.motionProfile === "hearts" ||
      candidate.motionProfile === "lantern"
        ? candidate.motionProfile
        : "none",
    startsAt: typeof candidate.startsAt === "string" ? candidate.startsAt : null,
    endsAt: typeof candidate.endsAt === "string" ? candidate.endsAt : null,
  };
}

function parseUpcoming(value: unknown): SeasonalUpcoming[] {
  if (!Array.isArray(value)) return [];
  const result: SeasonalUpcoming[] = [];
  for (const item of value) {
    if (typeof item !== "object" || item === null) continue;
    const row = item as Record<string, unknown>;
    if (
      typeof row.eventId === "string" &&
      typeof row.name === "string" &&
      typeof row.startsAt === "string" &&
      !Number.isNaN(new Date(row.startsAt).getTime())
    ) {
      result.push({ eventId: row.eventId, name: row.name, startsAt: row.startsAt });
    }
  }
  return result.slice(0, 10);
}

/** Tính lại state từ lịch client + preference; không reload, không router.refresh. */
export function refreshSeasonalView(): SeasonalView {
  const preference =
    typeof window === "undefined"
      ? getServerSeasonalPreferenceSnapshot()
      : getSeasonalPreferenceSnapshot();
  const now = new Date();
  // mergeAdminEvents([]) trả về danh sách built-in đã chuẩn hoá; override admin đến từ /api/seasonal.
  const events: SeasonalEventConfig[] = mergeAdminEvents([]);
  const autoEvent =
    apiStatus === "ready" ? serverActive : selectActiveEvent(BUILTIN_EVENTS, now);
  const computed = computeSeasonalState(now, events, preference);
  const state: SeasonalState =
    preference.mode === "auto" && apiStatus === "ready"
      ? { themeId: autoEvent?.themeId ?? null, event: autoEvent }
      : computed;

  const next: SeasonalView = {
    preference,
    state,
    autoEvent,
    upcoming,
    apiStatus,
  };
  const changed =
    next.preference.mode !== currentView.preference.mode ||
    next.preference.previewThemeId !== currentView.preference.previewThemeId ||
    next.state.themeId !== currentView.state.themeId ||
    next.state.event?.eventId !== currentView.state.event?.eventId ||
    next.autoEvent?.eventId !== currentView.autoEvent?.eventId ||
    next.autoEvent?.startsAt !== currentView.autoEvent?.startsAt ||
    next.apiStatus !== currentView.apiStatus ||
    next.upcoming.length !== currentView.upcoming.length ||
    next.upcoming[0]?.startsAt !== currentView.upcoming[0]?.startsAt;
  currentView = next;
  if (changed) notify();
  return next;
}

async function fetchSeasonalCalendar(force = false): Promise<void> {
  if (typeof window === "undefined") return;
  if (fetchInFlight || (fetchStarted && !force)) return;
  fetchStarted = true;
  fetchInFlight = true;
  const seq = ++requestSeq;
  apiStatus = "loading";
  refreshSeasonalView();
  try {
    const response = await fetch("/api/seasonal", {
      cache: "no-store",
      headers: { Accept: "application/json" },
    });
    if (!response.ok) throw new Error("seasonal API unavailable");
    const payload: unknown = await response.json();
    if (typeof payload !== "object" || payload === null) throw new Error("invalid payload");
    const data = payload as Record<string, unknown>;
    const active = parseActive(data.active);
    if (data.active !== null && data.active !== undefined && active === null) {
      throw new Error("invalid active season");
    }
    if (seq !== requestSeq) return;
    serverActive = active;
    upcoming = parseUpcoming(data.upcoming);
    apiStatus = "ready";
  } catch {
    // Lỗi mạng / DB: im lặng dùng lịch tích hợp sẵn, không spam console.
    if (seq !== requestSeq) return;
    serverActive = null;
    upcoming = [];
    apiStatus = "error";
  } finally {
    fetchInFlight = false;
    refreshSeasonalView();
  }
}

export function retrySeasonalFetch(): void {
  void fetchSeasonalCalendar(true);
}

function subscribeSeasonalView(callback: () => void): () => void {
  listeners.add(callback);
  if (typeof window !== "undefined") {
    loadSeasonalPreference();
    refreshSeasonalView();
    void fetchSeasonalCalendar();
  }
  return () => {
    listeners.delete(callback);
  };
}

function getSeasonalViewSnapshot(): SeasonalView {
  return currentView;
}

function getServerSeasonalViewSnapshot(): SeasonalView {
  return SERVER_VIEW;
}

export function useSeasonalView(): SeasonalView {
  return useSyncExternalStore(
    subscribeSeasonalView,
    getSeasonalViewSnapshot,
    getServerSeasonalViewSnapshot,
  );
}

/** Mốc chuyển tiếp kế tiếp (ms epoch), ưu tiên dữ liệu server rồi quét lịch tích hợp. */
function findNextBoundary(view: SeasonalView): number | null {
  const nowMs = Date.now();
  const candidates: number[] = [];
  if (view.autoEvent?.startsAt) {
    const t = new Date(view.autoEvent.startsAt).getTime();
    if (t > nowMs) candidates.push(t);
  }
  if (view.autoEvent?.endsAt) {
    const t = new Date(view.autoEvent.endsAt).getTime();
    if (t > nowMs) candidates.push(t);
  }
  for (const item of view.upcoming) {
    const t = new Date(item.startsAt).getTime();
    if (t > nowMs) candidates.push(t);
  }
  if (view.apiStatus !== "ready") {
    // Quét 372 ngày theo Asia/Ho_Chi_Minh (UTC+7) để tìm lễ kế tiếp.
    const day = 86_400_000;
    const base = new Date(nowMs);
    base.setUTCHours(16, 0, 0, 0);
    if (base.getTime() <= nowMs) base.setUTCDate(base.getUTCDate() + 1);
    for (let i = 0; i < 372; i++) {
      const probe = new Date(base.getTime() + i * day);
      const hit = selectActiveEvent(BUILTIN_EVENTS, probe);
      if (hit?.startsAt) {
        const t = new Date(hit.startsAt).getTime();
        if (t > nowMs) {
          candidates.push(t);
          break;
        }
      }
    }
  }
  return candidates.length > 0 ? Math.min(...candidates) : null;
}

function NoelMotifs() {
  return (
    <>
      {/* Signature: Christmas tree silhouette + star topper */}
      <svg className="a2-s-tree" viewBox="0 0 180 260" fill="none" stroke="currentColor" aria-hidden="true">
        <path d="M90 18l7 14 16 2-12 11 3 16-14-8-14 8 3-16-12-11 16-2z" strokeWidth="1.1" />
        <path d="M90 52 58 92h14L48 132h16L36 176h108l-28-44h16l-24-40h14z" strokeWidth="1.3" />
        <path d="M78 176h24v34H78z" strokeWidth="1.2" />
        <path d="M58 150h64M66 118h48M74 92h32" strokeWidth="0.9" strokeDasharray="2 4" />
        <circle cx="72" cy="132" r="2.4" fill="currentColor" stroke="none" />
        <circle cx="110" cy="146" r="2.4" fill="currentColor" stroke="none" />
        <circle cx="90" cy="112" r="2.2" fill="currentColor" stroke="none" />
        <circle cx="58" cy="164" r="2.4" fill="currentColor" stroke="none" />
        <circle cx="122" cy="164" r="2.4" fill="currentColor" stroke="none" />
      </svg>
      {/* Wreath */}
      <svg className="a2-s-wreath" viewBox="0 0 96 96" fill="none" stroke="currentColor" strokeWidth="1.1" aria-hidden="true">
        <circle cx="48" cy="48" r="26" />
        <circle cx="48" cy="48" r="20" />
        <path d="M36 22c4 4 6 8 6 12M48 18c0 5 2 9 5 13M60 22c-4 4-6 8-6 12M24 36c5 1 9 3 12 7M18 48c5 0 10 1 14 4M24 60c5-1 9-3 12-7M72 36c-5 1-9 3-12 7M78 48c-5 0-10 1-14 4M72 60c-5-1-9-3-12-7M36 74c4-4 6-8 6-12M48 78c0-5 2-9 5-13M60 74c-4-4-6-8-6-12" />
        <path d="M42 66l6 8 6-8" />
      </svg>
      {/* Gift boxes */}
      <svg className="a2-s-gifts" viewBox="0 0 170 120" fill="none" stroke="currentColor" strokeWidth="1.1" aria-hidden="true">
        <path d="M18 58h52v42H18zM44 58v42M18 76h52M34 58c-6-8-4-16 4-18 8 2 10 10 6 18M54 58c6-8 4-16-4-18-8 2-10 10-6 18" />
        <path d="M86 44h56v56H86zM114 44v56M86 68h56M104 44c-5-7-4-14 3-16 7 1 9 9 5 16M124 44c5-7 4-14-3-16-7 1-9 9-5 16" />
      </svg>
      {/* Warm hanging lights */}
      <svg className="a2-s-lights" viewBox="0 0 420 90" fill="none" stroke="currentColor" strokeWidth="1" aria-hidden="true">
        <path d="M0 18c40 28 80 28 120 0s80-28 120 0 80 28 120 0 40-20 60-14" />
        <path className="a2-s-bulb a2-s-bulb-a" d="M60 32c0 8-5 14-10 14s-10-6-10-14c0-5 4-9 10-9s10 4 10 9z" />
        <path className="a2-s-bulb a2-s-bulb-b" d="M150 32c0 8-5 14-10 14s-10-6-10-14c0-5 4-9 10-9s10 4 10 9z" />
        <path className="a2-s-bulb a2-s-bulb-c" d="M240 32c0 8-5 14-10 14s-10-6-10-14c0-5 4-9 10-9s10 4 10 9z" />
        <path className="a2-s-bulb a2-s-bulb-d" d="M330 32c0 8-5 14-10 14s-10-6-10-14c0-5 4-9 10-9s10 4 10 9z" />
      </svg>
      {/* Snow as supporting layer */}
      <svg className="a2-s-snow a2-s-snow-a" viewBox="0 0 140 200" fill="none" stroke="currentColor" strokeWidth="1" aria-hidden="true">
        <path d="M32 42v18M23 51h18M26 45l12 12M38 45L26 57" />
        <path d="M98 132v14M91 139h14M93 134l10 10M103 134l-10 10" />
      </svg>
      <svg className="a2-s-snow a2-s-snow-b" viewBox="0 0 140 200" fill="none" stroke="currentColor" strokeWidth="1" aria-hidden="true">
        <path d="M52 64v16M44 72h16M47 67l10 10M57 67L47 77" />
        <path d="M112 156v12M106 162h12M108 158l8 8M116 158l-8 8" />
      </svg>
      <span className="a2-s-noel-label" aria-hidden="true">Noel · Winter Study</span>
    </>
  );
}

function ValentineMotifs() {
  const heart = (
    <path d="M27 46S6 33 6 19a11 11 0 0 1 21-4 11 11 0 0 1 21 4c0 14-21 27-21 27z" />
  );
  return (
    <>
      <svg className="a2-s-fold" viewBox="0 0 520 420" fill="none" stroke="currentColor" strokeWidth="1" aria-hidden="true">
        <path d="M0 420L260 190 520 420" />
        <path d="M20 440L260 215 500 440" strokeDasharray="4 6" />
      </svg>
      <svg className="a2-s-thread" viewBox="0 0 360 220" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
        <path d="M-4 216C60 210 96 150 140 140c26-6 34 20 18 34-14 12-36 2-30-16 8-24 52-32 84-18 34 15 64 52 148 62" />
      </svg>
      <svg className="a2-s-heart a2-s-heart-a" viewBox="0 0 54 54" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">{heart}</svg>
      <svg className="a2-s-heart a2-s-heart-b" viewBox="0 0 54 54" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">{heart}</svg>
    </>
  );
}

function TetMotifs() {
  const lantern = (suffix: "a" | "b" | "c") => (
    <svg className={`a2-s-lantern a2-s-lantern-${suffix}`} viewBox="0 0 58 116" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
      <path d="M29 0v14M18 14h22M18 14c-10 10-10 44 0 54h22c10-10 10-44 0-54M18 68h22M29 68v20M24 88h10M29 88v24" />
      <path d="M29 14v54" strokeDasharray="3 4" />
    </svg>
  );
  const petal = (suffix: "a" | "b" | "c") => (
    <svg className={`a2-s-petal a2-s-petal-${suffix}`} viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="0.9" aria-hidden="true">
      <path d="M9 2c1.8 1.8 2.8 3.8 2.8 5.8 0 2.8-1.2 4.8-2.8 6.8-1.6-2-2.8-4-2.8-6.8C6.2 5.8 7.2 3.8 9 2z" />
      <path d="M9 5.2v7.2" />
      <path d="M7.2 7.2 9 8.8l1.8-1.6" />
    </svg>
  );
  return (
    <>
      <svg className="a2-s-branch" viewBox="0 0 280 190" fill="none" stroke="currentColor" aria-hidden="true">
        <path d="M284 4C220 30 170 54 116 118M224 34l-18 48M174 62l-42 26" strokeWidth="2" />
        <path d="M116 118l-7-9m7 9 10-5m-10 5-11 6M206 82l-7-8m7 8 9-5m-9 5-8 7M132 88l-6-8m6 8 9-4m-9 4-8 6" strokeWidth="1.2" />
        <circle cx="206" cy="82" r="4.5" strokeWidth="0.9" />
        <circle cx="206" cy="82" r="1.2" fill="currentColor" stroke="none" />
        <circle cx="132" cy="88" r="3.8" strokeWidth="0.9" />
        <circle cx="132" cy="88" r="1" fill="currentColor" stroke="none" />
        <circle cx="116" cy="118" r="4.2" strokeWidth="0.9" />
        <circle cx="116" cy="118" r="1.1" fill="currentColor" stroke="none" />
      </svg>
      <svg className="a2-s-blossom a2-s-blossom-a" viewBox="0 0 120 120" fill="none" stroke="currentColor" strokeWidth="1" aria-hidden="true">
        <path d="M60 18c4 6 4 12 0 18-4-6-4-12 0-18zM60 84c4 6 4 12 0 18-4-6-4-12 0-18zM18 60c6-4 12-4 18 0-6 4-12 4-18 0zM84 60c6-4 12-4 18 0-6 4-12 4-18 0zM30 30c7 0 12 2 15 7-6 1-11-1-15-7zM75 83c7 0 12 2 15 7-6 1-11-1-15-7zM30 90c4-6 9-8 15-7-3 5-8 7-15 7zM75 37c4-6 9-8 15-7-3 5-8 7-15 7z" />
        <circle cx="60" cy="60" r="5" />
        <circle cx="60" cy="60" r="1.6" fill="currentColor" stroke="none" />
      </svg>
      <svg className="a2-s-blossom a2-s-blossom-b" viewBox="0 0 120 120" fill="none" stroke="currentColor" strokeWidth="1" aria-hidden="true">
        <path d="M60 24c3 5 3 10 0 15-3-5-3-10 0-15zM60 81c3 5 3 10 0 15-3-5-3-10 0-15zM24 60c5-3 10-3 15 0-5 3-10 3-15 0zM81 60c5-3 10-3 15 0-5 3-10 3-15 0zM36 36c6 0 10 2 13 6-5 1-9-1-13-6zM71 78c6 0 10 2 13 6-5 1-9-1-13-6zM36 84c4-5 8-7 13-6-2 4-7 6-13 6zM71 42c4-5 8-7 13-6-2 4-7 6-13 6z" />
        <circle cx="60" cy="60" r="4.2" />
        <circle cx="60" cy="60" r="1.3" fill="currentColor" stroke="none" />
      </svg>
      {petal("a")}
      {petal("b")}
      {petal("c")}
      {lantern("a")}
      {lantern("b")}
      {lantern("c")}
      <svg className="a2-s-firework a2-s-firework-a" viewBox="0 0 84 84" fill="none" stroke="currentColor" strokeWidth="1" aria-hidden="true">
        <circle cx="42" cy="42" r="4" />
        <path d="M42 14v10M42 60v10M14 42h10M60 42h10M22 22l7 7M55 55l7 7M62 22l-7 7M29 55l-7 7" />
        <path d="M42 28l2.5 5 5.5.8-4 3.9.9 5.5-4.9-2.6-4.9 2.6.9-5.5-4-3.9 5.5-.8z" strokeWidth="0.9" />
      </svg>
      <svg className="a2-s-firework a2-s-firework-b" viewBox="0 0 84 84" fill="none" stroke="currentColor" strokeWidth="1" aria-hidden="true">
        <circle cx="42" cy="42" r="3" />
        <path d="M42 18v8M42 58v8M18 42h8M58 42h8M25 25l6 6M53 53l6 6M59 25l-6 6M31 53l-6 6" />
      </svg>
      {/* Đinh Mùi 2027 mascot: stylized goat, friendly and calm, decorative only. */}
      <svg className="a2-s-goat" viewBox="0 0 220 180" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M34 132c8-22 18-40 40-52 16-8 34-10 52-6 14 3 28 10 38 22 8 10 14 24 16 40" />
        <path d="M58 84c-6-10-10-22-8-34 10 2 18 8 24 18" />
        <path d="M126 74c6-10 14-16 24-18 2 12-2 24-8 34" />
        <path d="M72 92c-10 2-18 0-26-6 8-6 16-8 26-6" />
        <path d="M128 92c10 2 18 0 26-6-8-6-16-8-26-6" />
        <path d="M84 76c8-10 20-16 32-16s24 6 32 16" />
        <path d="M78 102c0-14 10-26 26-30 10-2 22 0 30 8 8 6 12 16 12 26 0 10-4 18-12 24-10 8-24 10-36 6-12-4-20-16-20-34z" />
        <path d="M92 98c2-2 5-3 8-2M120 96c3-1 6 0 8 2" />
        <circle cx="98" cy="108" r="2.2" fill="currentColor" stroke="none" />
        <circle cx="126" cy="108" r="2.2" fill="currentColor" stroke="none" />
        <path d="M108 118c4 4 10 4 14 0" />
        <path d="M112 124c2 2 4 2 6 0" />
        <path d="M70 136l-4 24M96 140l-2 22M132 140l2 22M158 136l4 24" />
        <path d="M64 160h14M90 162h14M126 162h14M152 160h14" />
        <path d="M150 118c10 2 20 0 28-6" />
        <path d="M52 120c-10 2-18 0-26-6" />
        <path d="M106 58l6-10 6 10" />
        <path d="M102 150c10 4 22 4 32 0" />
      </svg>
      <span className="a2-s-tet-label" aria-hidden="true">Đinh Mùi · 2027</span>
    </>
  );
}


function NewYearMotifs() {
  return (
    <>
      <svg className="a2-s-star" viewBox="0 0 56 56" fill="none" stroke="currentColor" strokeWidth="1" aria-hidden="true">
        <path d="M18 4l2.5 11.5L32 18l-11.5 2.5L18 32l-2.5-11.5L4 18l11.5-2.5z" />
        <path d="M40 30l2 9 9 2-9 2-2 9-2-9-9-2 9-2z" />
      </svg>
      <svg className="a2-s-snow a2-s-snow-a" viewBox="0 0 140 200" fill="none" stroke="currentColor" strokeWidth="1" aria-hidden="true">
        <path d="M32 42v18M23 51h18M26 45l12 12M38 45L26 57" />
        <path d="M98 132v14M91 139h14M93 134l10 10M103 134l-10 10" />
      </svg>
    </>
  );
}
function WomensDayMotifs() {
  const petal = <path d="M27 46S6 33 6 19a11 11 0 0 1 21-4 11 11 0 0 1 21 4c0 14-21 27-21 27z" />;
  return (
    <>
      <svg className="a2-s-heart a2-s-heart-a" viewBox="0 0 54 54" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">{petal}</svg>
      <svg className="a2-s-heart a2-s-heart-b" viewBox="0 0 54 54" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">{petal}</svg>
    </>
  );
}
function AprilFoolsMotifs() {
  return (
    <svg className="a2-s-star" viewBox="0 0 56 56" fill="none" stroke="currentColor" strokeWidth="1" aria-hidden="true">
      <path d="M28 6l4 10 11 1-8 8 2 11-9-6-9 6 2-11-8-8 11-1z" />
    </svg>
  );
}
function LaborDayMotifs() {
  return (
    <svg className="a2-s-star" viewBox="0 0 56 56" fill="none" stroke="currentColor" strokeWidth="1" aria-hidden="true">
      <path d="M10 42h36M16 42V20h6v22m8 0V14h6v28m8 0V24h6v18" />
    </svg>
  );
}
function NationalDayMotifs() {
  return (
    <>
      <svg className="a2-s-star" viewBox="0 0 56 56" fill="none" stroke="currentColor" strokeWidth="1" aria-hidden="true">
        <path d="M28 6l5.5 11.2L46 19l-9 8.8L39.2 40 28 33.8 16.8 40 19 27.8 10 19l12.5-1.8z" />
      </svg>
      <svg className="a2-s-snow a2-s-snow-b" viewBox="0 0 140 200" fill="none" stroke="currentColor" strokeWidth="1" aria-hidden="true">
        <path d="M52 64v16M44 72h16M47 67l10 10M57 67L47 77" />
      </svg>
    </>
  );
}
function HalloweenMotifs() {
  return (
    <>
      <svg className="a2-s-star" viewBox="0 0 56 56" fill="none" stroke="currentColor" strokeWidth="1.1" aria-hidden="true">
        <path d="M28 10c8 0 14 6 14 14 0 10-7 18-14 22-7-4-14-12-14-22 0-8 6-14 14-14z" />
        <path d="M22 24l4 2 4-2m-10 8c4 3 8 3 12 0" />
      </svg>
      <svg className="a2-s-snow a2-s-snow-a" viewBox="0 0 140 200" fill="none" stroke="currentColor" strokeWidth="1" aria-hidden="true">
        <path d="M32 42v18M23 51h18M26 45l12 12M38 45L26 57" />
      </svg>
    </>
  );
}
export function SeasonalExperience() {
  const view = useSeasonalView();
  const themeId = isThemeId(view.state.themeId) ? view.state.themeId : null;
  const [announcement, setAnnouncement] = useState("");
  const lastAnnouncedRef = useRef<string | null>(null);

  // Đơn vị điều khiển DOM: chỉ đụng document.documentElement.dataset.seasonal.
  useEffect(() => {
    const root = document.documentElement;
    if (themeId) root.dataset.seasonal = themeId;
    else delete root.dataset.seasonal;

    const key = themeId ?? "default";
    if (lastAnnouncedRef.current !== null && lastAnnouncedRef.current !== key) {
      const name = themeId
        ? view.preference.mode === "preview"
          ? SEASONAL_THEME_LABELS[themeId]
          : view.state.event?.name ?? SEASONAL_THEME_LABELS[themeId]
        : null;
      setAnnouncement(
        name
          ? `${view.preference.mode === "preview" ? "Đang xem trước" : "Mùa lễ"}: ${name}.`
          : "Đã về giao diện mặc định.",
      );
    }
    lastAnnouncedRef.current = key;
  }, [themeId, view.preference.mode, view.state.event]);

  useEffect(() => {
    const onChange = () => {
      refreshSeasonalView();
    };
    const unsubscribe = subscribeToSeasonalPreference(onChange);
    window.addEventListener("a2oj-seasonal-change", onChange);
    void fetchSeasonalCalendar();
    return () => {
      unsubscribe();
      window.removeEventListener("a2oj-seasonal-change", onChange);
    };
  }, []);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | null = null;
    const arm = () => {
      if (timer !== null) clearTimeout(timer);
      const next = findNextBoundary(refreshSeasonalView());
      const nowMs = Date.now();
      const delay = next ? Math.max(1000, Math.min(next - nowMs, 60_000)) : 60_000;
      timer = setTimeout(() => {
        refreshSeasonalView();
        arm();
      }, delay);
    };
    const onWake = () => {
      refreshSeasonalView();
      arm();
    };
    arm();
    const interval = window.setInterval(onWake, 60_000);
    document.addEventListener("visibilitychange", onWake);
    window.addEventListener("focus", onWake);
    return () => {
      if (timer !== null) clearTimeout(timer);
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", onWake);
      window.removeEventListener("focus", onWake);
    };
  }, [view]);

  return (
    <>
      {themeId && (
        <div className="a2-seasonal-layer" aria-hidden="true">
          {themeId === "noel" && <NoelMotifs />}
          {themeId === "new-year" && <NewYearMotifs />}
          {themeId === "valentine" && <ValentineMotifs />}
          {themeId === "intl-womens-day" && <WomensDayMotifs />}
          {themeId === "april-fools" && <AprilFoolsMotifs />}
          {themeId === "labor-day" && <LaborDayMotifs />}
          {themeId === "vn-national-day" && <NationalDayMotifs />}
          {themeId === "halloween" && <HalloweenMotifs />}
          {themeId === "tet-nguyen-dan" && <TetMotifs />}
        </div>
      )}
      <div role="status" aria-live="polite" className="sr-only">
        {announcement}
      </div>
    </>
  );
}
