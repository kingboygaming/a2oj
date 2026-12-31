import { isValidMonthDay, isValidTimezone, TET_TIMEZONE } from "./calendar";
import { isThemeId } from "./theme-catalog";
import type { DateRule, MotionProfile, SeasonalEventConfig, ThemeId } from "./types";

/** Hình dạng tối thiểu của bản ghi Prisma `SeasonalEvent` (không phụ thuộc client được generate). */
export interface SeasonalEventRow {
  id: string;
  eventId: string;
  name: string;
  timezone: string;
  ruleType: string;
  startMonth?: number | null;
  startDay?: number | null;
  endMonth?: number | null;
  endDay?: number | null;
  startAt?: Date | string | null;
  endAt?: Date | string | null;
  themeId: string;
  priority: number;
  enabled: boolean;
}

export const MOTION_BY_THEME: Readonly<Record<ThemeId, MotionProfile>> = {
  noel: "snow",
  "new-year": "sparkle",
  valentine: "hearts",
  "intl-womens-day": "hearts",
  "april-fools": "confetti",
  "labor-day": "none",
  "vn-national-day": "sparkle",
  halloween: "confetti",
  "tet-nguyen-dan": "lantern",
};

export function motionProfileForTheme(themeId: ThemeId): MotionProfile {
  return MOTION_BY_THEME[themeId] ?? "none";
}

/** Dữ liệu lễ tích hợp sẵn - config-driven, mọi event đi qua cùng một resolver. */
export const BUILTIN_EVENTS: SeasonalEventConfig[] = [
  {
    eventId: "tet-nguyen-dan-2027",
    name: "Spring of the Golden Goat — Tết Đinh Mùi 2027",
    // Mùa Tết 2027 theo lịch sản phẩm: 01/01 đến hết 15/02, giờ Việt Nam.
    rule: {
      kind: "DATE_RANGE",
      startAt: "2027-01-01T00:00:00.000+07:00",
      endAt: "2027-02-15T23:59:59.999+07:00",
    },
    timezone: TET_TIMEZONE,
    themeId: "tet-nguyen-dan",
    priority: 130,
    enabled: true,
    source: "BUILTIN",
    motionProfile: "lantern",
  },
  {
    eventId: "tet-nguyen-dan",
    name: "Tết Nguyên Đán",
    // 10 calendar days: starts 1 day before Mùng 1 (Giao thừa) through Mùng 8 (inclusive).
    rule: { kind: "LUNAR_TET", eveOffsetDays: -1, durationDays: 10 },
    timezone: "Asia/Ho_Chi_Minh",
    themeId: "tet-nguyen-dan",
    priority: 130,
    enabled: true,
    source: "BUILTIN",
    motionProfile: "lantern",
  },
  {
    eventId: "new-year",
    name: "Tết Dương lịch",
    rule: { kind: "FIXED_SOLAR", startMonth: 12, startDay: 31, endMonth: 1, endDay: 1 },
    timezone: "Asia/Ho_Chi_Minh",
    themeId: "new-year",
    priority: 125,
    enabled: true,
    source: "BUILTIN",
    motionProfile: "sparkle",
  },
  {
    eventId: "noel",
    name: "Giáng sinh",
    // 5 calendar days (Dec 22–26, Asia/Ho_Chi_Minh) centered around Christmas Eve/Day.
    rule: { kind: "FIXED_SOLAR", startMonth: 12, startDay: 22, endMonth: 12, endDay: 26 },
    timezone: "Asia/Ho_Chi_Minh",
    themeId: "noel",
    priority: 120,
    enabled: true,
    source: "BUILTIN",
    motionProfile: "snow",
  },
  {
    eventId: "valentine",
    name: "Valentine",
    rule: { kind: "FIXED_SOLAR", startMonth: 2, startDay: 14, endMonth: 2, endDay: 14 },
    timezone: "Asia/Ho_Chi_Minh",
    themeId: "valentine",
    priority: 110,
    enabled: true,
    source: "BUILTIN",
    motionProfile: "hearts",
  },
  {
    eventId: "intl-womens-day",
    name: "Quốc tế Phụ nữ",
    rule: { kind: "FIXED_SOLAR", startMonth: 3, startDay: 8, endMonth: 3, endDay: 8 },
    timezone: "Asia/Ho_Chi_Minh",
    themeId: "intl-womens-day",
    priority: 100,
    enabled: true,
    source: "BUILTIN",
    motionProfile: "hearts",
  },
  {
    eventId: "april-fools",
    name: "Ngày Cá tháng Tư",
    rule: { kind: "FIXED_SOLAR", startMonth: 4, startDay: 1, endMonth: 4, endDay: 1 },
    timezone: "Asia/Ho_Chi_Minh",
    themeId: "april-fools",
    priority: 90,
    enabled: true,
    source: "BUILTIN",
    motionProfile: "confetti",
  },
  {
    eventId: "labor-day",
    name: "Quốc tế Lao động",
    rule: { kind: "FIXED_SOLAR", startMonth: 5, startDay: 1, endMonth: 5, endDay: 1 },
    timezone: "Asia/Ho_Chi_Minh",
    themeId: "labor-day",
    priority: 95,
    enabled: true,
    source: "BUILTIN",
    motionProfile: "none",
  },
  {
    eventId: "vn-national-day",
    name: "Quốc khánh Việt Nam",
    rule: { kind: "FIXED_SOLAR", startMonth: 9, startDay: 2, endMonth: 9, endDay: 2 },
    timezone: "Asia/Ho_Chi_Minh",
    themeId: "vn-national-day",
    priority: 115,
    enabled: true,
    source: "BUILTIN",
    motionProfile: "sparkle",
  },
  {
    eventId: "halloween",
    name: "Halloween",
    rule: { kind: "FIXED_SOLAR", startMonth: 10, startDay: 31, endMonth: 10, endDay: 31 },
    timezone: "Asia/Ho_Chi_Minh",
    themeId: "halloween",
    priority: 105,
    enabled: true,
    source: "BUILTIN",
    motionProfile: "confetti",
  },
];

function parseDateRule(row: SeasonalEventRow): DateRule | null {
  if (row.ruleType === "FIXED_SOLAR") {
    const { startMonth, startDay, endMonth, endDay } = row;
    if (
      typeof startMonth !== "number" ||
      typeof startDay !== "number" ||
      typeof endMonth !== "number" ||
      typeof endDay !== "number" ||
      !isValidMonthDay(startMonth, startDay) ||
      !isValidMonthDay(endMonth, endDay)
    ) {
      return null;
    }
    return { kind: "FIXED_SOLAR", startMonth, startDay, endMonth, endDay };
  }
  if (row.ruleType === "LUNAR_TET") {
    return { kind: "LUNAR_TET", eveOffsetDays: -1, durationDays: 7 };
  }
  if (row.ruleType === "DATE_RANGE") {
    const startAt = row.startAt instanceof Date ? row.startAt.toISOString() : row.startAt;
    const endAt = row.endAt instanceof Date ? row.endAt.toISOString() : row.endAt;
    if (typeof startAt !== "string" || typeof endAt !== "string") return null;
    const start = new Date(startAt);
    const end = new Date(endAt);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || start >= end) return null;
    return { kind: "DATE_RANGE", startAt: start.toISOString(), endAt: end.toISOString() };
  }
  return null;
}

export function rowToSeasonalEventConfig(row: SeasonalEventRow): SeasonalEventConfig | null {
  if (!isThemeId(row.themeId)) return null;
  const rule = parseDateRule(row);
  if (!rule) return null;
  const timezone = isValidTimezone(row.timezone) ? row.timezone : TET_TIMEZONE;
  const themeId = row.themeId;
  return {
    eventId: row.eventId,
    name: row.name,
    rule,
    timezone,
    themeId,
    priority: Number.isFinite(row.priority) ? Math.trunc(row.priority) : 0,
    enabled: row.enabled === true,
    source: "ADMIN",
    motionProfile: motionProfileForTheme(themeId),
  };
}

export function mergeAdminEvents(rows: readonly SeasonalEventRow[]): SeasonalEventConfig[] {
  const byId = new Map<string, SeasonalEventConfig>();
  for (const builtin of BUILTIN_EVENTS) byId.set(builtin.eventId, builtin);
  for (const row of rows) {
    const config = rowToSeasonalEventConfig(row);
    if (config) byId.set(config.eventId, config);
  }
  return [...byId.values()];
}

export function getBuiltinEvents(): SeasonalEventConfig[] {
  return BUILTIN_EVENTS.map((event) => ({ ...event }));
}

export const toEventConfig = rowToSeasonalEventConfig;
