import { isActive, resolveDateRule } from "./calendar";
import { isThemeId } from "./theme-catalog";
import type {
  ResolvedSeason,
  SeasonalEventConfig,
  SeasonalPreference,
  SeasonalState,
} from "./types";

function compareIds(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

/**
 * Chọn một sự kiện đang hoạt động theo thứ tự:
 * priority DESC → khoảng thời gian dài hơn trước → eventId ASC (deterministic).
 */
export function selectActiveEvent(
  events: readonly SeasonalEventConfig[],
  now: Date | number = new Date(),
): ResolvedSeason | null {
  const instant = now instanceof Date ? now : new Date(now);
  if (Number.isNaN(instant.getTime())) return null;

  const candidates: { event: SeasonalEventConfig; startsAt: Date; endsAt: Date }[] = [];
  for (const event of events) {
    if (!event.enabled || !isActive(event.rule, instant, event.timezone)) continue;
    const window = resolveDateRule(event.rule, instant, event.timezone);
    if (window) {
      candidates.push({
        event,
        startsAt: window.startsAt,
        endsAt: window.endsAt,
      });
    }
  }

  if (candidates.length === 0) return null;
  candidates.sort((a, b) => {
    if (a.event.priority !== b.event.priority) return b.event.priority - a.event.priority;
    const durationA = a.endsAt.getTime() - a.startsAt.getTime();
    const durationB = b.endsAt.getTime() - b.startsAt.getTime();
    if (durationA !== durationB) return durationB - durationA;
    return compareIds(a.event.eventId, b.event.eventId);
  });

  const { event, startsAt, endsAt } = candidates[0];
  return {
    eventId: event.eventId,
    name: event.name,
    themeId: event.themeId,
    priority: event.priority,
    motionProfile: event.motionProfile,
    startsAt: startsAt.toISOString(),
    endsAt: endsAt.toISOString(),
  };
}

/**
 * Trạng thái biểu cảm cuối cùng cho UI.
 * - `off`: thắng mọi lịch, trả null.
 * - `preview`: chỉ nhận themeId thuộc catalog, không đổi lịch thực; themeId lạ → fallback auto.
 * - `auto`: lịch đang hoạt động.
 * Khi xem trước, `event` là null vì không có sự kiện lịch tương ứng.
 */
export function computeSeasonalState(
  now: Date | number,
  events: readonly SeasonalEventConfig[],
  preference: SeasonalPreference | null | undefined,
): SeasonalState {
  if (preference?.mode === "off") return { themeId: null, event: null };
  if (preference?.mode === "preview" && isThemeId(preference.previewThemeId)) {
    return { themeId: preference.previewThemeId, event: null };
  }
  const event = selectActiveEvent(events, now);
  return { themeId: event?.themeId ?? null, event };
}
