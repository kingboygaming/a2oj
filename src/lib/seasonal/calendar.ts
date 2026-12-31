import type { DateRule, DateWindow, SeasonalEventConfig } from "./types";

/** Múi giờ chuẩn của lễ Việt Nam (không có DST từ 1975). */
export const TET_TIMEZONE = "Asia/Ho_Chi_Minh";

/** Giới hạn hẹn giờ tối đa theo thiết kế (re-arm định kỳ, không setTimeout hàng tháng). */
export const MAX_BOUNDARY_SCHEDULE_MS = 60_000;

/**
 * Ngày mùng 1 Tết Nguyên Đán theo nguồn công bố của Việt Nam
 * (timeanddate.com/holidays/vietnam/<year>, đối chiếu trực tiếp 2026-12-24 cho 2024–2033).
 *
 * KHÔNG dùng `Intl.DateTimeFormat('en-u-ca-chinese', ...)`: với 2027 nó trả 2027-02-07,
 * trong khi ngày công bố là 2027-02-06. Ngoài phạm vi bảng: không đoán, trả null.
 */
export const TET_LUNAR_DATES: Readonly<Record<number, string>> = {
  2024: "2024-02-10",
  2025: "2025-01-29",
  2026: "2026-02-17",
  2027: "2027-02-06",
  2028: "2028-01-26",
  2029: "2029-02-13",
  2030: "2030-02-03",
  2031: "2031-01-23",
  2032: "2032-02-11",
  2033: "2033-01-31",
};

type ZonedParts = {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
};

const formatterCache = new Map<string, Intl.DateTimeFormat>();

function getFormatter(timezone: string): Intl.DateTimeFormat {
  let formatter = formatterCache.get(timezone);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat("en-US", {
      timeZone: timezone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hourCycle: "h23",
    });
    formatterCache.set(timezone, formatter);
  }
  return formatter;
}

export function isValidTimezone(timezone: unknown): timezone is string {
  if (typeof timezone !== "string" || !timezone.trim()) return false;
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: timezone });
    return true;
  } catch {
    return false;
  }
}

function getZonedParts(instant: Date, timezone: string): ZonedParts | null {
  try {
    const parts = getFormatter(timezone).formatToParts(instant);
    const read = (type: string): number => {
      const value = parts.find((part) => part.type === type)?.value;
      return value ? Number(value) : Number.NaN;
    };
    const year = read("year");
    const month = read("month");
    const day = read("day");
    const hour = read("hour") % 24; // một số engine trả "24" cho nửa đêm
    const minute = read("minute");
    const second = read("second");
    if ([year, month, day, hour, minute, second].some((n) => !Number.isFinite(n))) return null;
    return { year, month, day, hour, minute, second };
  } catch {
    return null;
  }
}

function toInstant(now: Date | number): Date {
  return now instanceof Date ? now : new Date(now);
}

function parseIso(value: string): Date | null {
  if (typeof value !== "string" || !value.trim()) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function isValidMonthDay(month: number, day: number): boolean {
  if (
    !Number.isInteger(month) ||
    !Number.isInteger(day) ||
    month < 1 ||
    month > 12 ||
    day < 1 ||
    day > 31
  ) {
    return false;
  }
  // Năm nhuận 2024 cho phép 29/02; các năm không nhuận sẽ bị bỏ qua khi tính window.
  const probe = new Date(Date.UTC(2024, month - 1, day));
  return (
    probe.getUTCFullYear() === 2024 &&
    probe.getUTCMonth() === month - 1 &&
    probe.getUTCDate() === day
  );
}

/**
 * Chuyển một mốc giờ địa phương (wall-clock) trong `timezone` thành instant UTC.
 * Dùng lặp hiệu chỉnh offset qua Intl.formatToParts thay vì giả định UTC+7 cố định.
 */
function zonedWallTimeToInstant(
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number,
  second: number,
  timezone: string,
): Date | null {
  if (!isValidTimezone(timezone)) return null;
  const targetUtc = Date.UTC(year, month - 1, day, hour, minute, second, 0);
  if (!Number.isFinite(targetUtc)) return null;

  let guess = targetUtc;
  for (let i = 0; i < 4; i++) {
    const parts = getZonedParts(new Date(guess), timezone);
    if (!parts) return null;
    const actualUtc = Date.UTC(
      parts.year,
      parts.month - 1,
      parts.day,
      parts.hour,
      parts.minute,
      parts.second,
      0,
    );
    const diff = targetUtc - actualUtc;
    if (diff === 0) return new Date(guess);
    guess += diff;
  }

  // DST gap / giờ trùng: chọn ứng viên có sai số wall-clock nhỏ nhất.
  const candidates = [guess - 3_600_000, guess, guess + 3_600_000];
  let best: Date | null = null;
  let bestError = Number.POSITIVE_INFINITY;
  for (const candidate of candidates) {
    const parts = getZonedParts(new Date(candidate), timezone);
    if (!parts) continue;
    const actualUtc = Date.UTC(
      parts.year,
      parts.month - 1,
      parts.day,
      parts.hour,
      parts.minute,
      parts.second,
      0,
    );
    const error = Math.abs(actualUtc - targetUtc);
    if (error < bestError) {
      bestError = error;
      best = new Date(candidate);
    }
  }
  return best;
}

function endOfLocalDay(year: number, month: number, day: number, timezone: string): Date | null {
  const nextMidnight = zonedWallTimeToInstant(year, month, day + 1, 0, 0, 0, timezone);
  return nextMidnight ? new Date(nextMidnight.getTime() - 1) : null;
}

function getFixedSolarWindowForYear(
  rule: Extract<DateRule, { kind: "FIXED_SOLAR" }>,
  startYear: number,
  timezone: string,
): DateWindow | null {
  const { startMonth, startDay, endMonth, endDay } = rule;
  if (!isValidMonthDay(startMonth, startDay) || !isValidMonthDay(endMonth, endDay)) return null;
  const startsAt = zonedWallTimeToInstant(startYear, startMonth, startDay, 0, 0, 0, timezone);
  if (!startsAt) return null;
  const wrapsYear = startMonth * 100 + startDay > endMonth * 100 + endDay;
  const endYear = wrapsYear ? startYear + 1 : startYear;
  const endsAt = endOfLocalDay(endYear, endMonth, endDay, timezone);
  if (!endsAt || endsAt.getTime() < startsAt.getTime()) return null;
  return { startsAt, endsAt };
}

function getLunarTetWindowForYear(
  year: number,
  eveOffsetDays: number,
  durationDays: number,
): DateWindow | null {
  const iso = TET_LUNAR_DATES[year];
  if (!iso || !Number.isFinite(eveOffsetDays) || !Number.isFinite(durationDays)) return null;
  const duration = Math.trunc(durationDays);
  if (duration < 1) return null;

  const [tetYear, tetMonth, tetDay] = iso.split("-").map(Number);
  const dayOneUtc = Date.UTC(tetYear, tetMonth - 1, tetDay);
  const startDayUtc = new Date(dayOneUtc + Math.trunc(eveOffsetDays) * 86_400_000);
  const endDayUtc = new Date(dayOneUtc + (Math.trunc(eveOffsetDays) + duration - 1) * 86_400_000);

  const startsAt = zonedWallTimeToInstant(
    startDayUtc.getUTCFullYear(),
    startDayUtc.getUTCMonth() + 1,
    startDayUtc.getUTCDate(),
    0,
    0,
    0,
    TET_TIMEZONE,
  );
  const endsAt = endOfLocalDay(
    endDayUtc.getUTCFullYear(),
    endDayUtc.getUTCMonth() + 1,
    endDayUtc.getUTCDate(),
    TET_TIMEZONE,
  );
  if (!startsAt || !endsAt || endsAt.getTime() < startsAt.getTime()) return null;
  return { startsAt, endsAt };
}

function getRuleWindowsNear(rule: DateRule, now: Date, timezone: string): DateWindow[] {
  const windows: DateWindow[] = [];
  if (rule.kind === "FIXED_SOLAR") {
    const tz = timezone || TET_TIMEZONE;
    const local = getZonedParts(now, tz);
    if (!local) return windows;
    for (const startYear of [local.year - 1, local.year, local.year + 1]) {
      const window = getFixedSolarWindowForYear(rule, startYear, tz);
      if (window) windows.push(window);
    }
  } else if (rule.kind === "LUNAR_TET") {
    const local = getZonedParts(now, TET_TIMEZONE);
    if (!local) return windows;
    for (const year of [local.year - 1, local.year, local.year + 1]) {
      const window = getLunarTetWindowForYear(year, rule.eveOffsetDays, rule.durationDays);
      if (window) windows.push(window);
    }
  } else {
    const startsAt = parseIso(rule.startAt);
    const endsAt = parseIso(rule.endAt);
    if (startsAt && endsAt && startsAt.getTime() < endsAt.getTime()) {
      windows.push({ startsAt, endsAt });
    }
  }
  return windows;
}

/** Tính khoảng thời gian đang hoạt động tại `now`, hoặc null nếu không hoạt động. */
export function resolveDateRule(
  rule: DateRule,
  now: Date | number,
  timezone: string,
): DateWindow | null {
  const instant = toInstant(now);
  if (Number.isNaN(instant.getTime())) return null;

  if (rule.kind === "DATE_RANGE") {
    const window = getRuleWindowsNear(rule, instant, timezone)[0];
    if (!window) return null;
    return instant >= window.startsAt && instant <= window.endsAt ? window : null;
  }

  const tz = rule.kind === "LUNAR_TET" ? TET_TIMEZONE : timezone || TET_TIMEZONE;
  const local = getZonedParts(instant, tz);
  if (!local) return null;

  for (const window of getRuleWindowsNear(rule, instant, tz)) {
    if (instant >= window.startsAt && instant <= window.endsAt) return window;
  }
  return null;
}

export function isActive(rule: DateRule, now: Date | number, timezone: string): boolean {
  return resolveDateRule(rule, now, timezone) !== null;
}

/** Thời điểm bắt đầu kế tiếp (sau `now`) của rule; dùng cho danh sách "sắp tới". */
export function getUpcomingStart(
  rule: DateRule,
  now: Date | number,
  timezone: string,
): Date | null {
  const instant = toInstant(now);
  const tz = rule.kind === "LUNAR_TET" ? TET_TIMEZONE : timezone || TET_TIMEZONE;
  let upcoming: Date | null = null;
  for (const window of getRuleWindowsNear(rule, instant, tz)) {
    if (window.startsAt.getTime() > instant.getTime()) {
      if (!upcoming || window.startsAt.getTime() < upcoming.getTime()) upcoming = window.startsAt;
    }
  }
  return upcoming;
}

/**
 * Số ms tới ranh giới bắt đầu/kết thúc gần nhất (chỉ event enabled), tối đa 60s để re-arm.
 * Trả null nếu không còn ranh giới nào trong tương lai (ví dụ Tết ngoài bảng công bố).
 */
export function getNextBoundary(
  events: readonly Pick<SeasonalEventConfig, "enabled" | "rule" | "timezone">[],
  now: Date | number,
): number | null {
  const instant = toInstant(now);
  if (Number.isNaN(instant.getTime())) return null;
  let nextDelta = Number.POSITIVE_INFINITY;

  for (const event of events) {
    if (!event.enabled) continue;
    const tz = event.rule.kind === "LUNAR_TET" ? TET_TIMEZONE : event.timezone || TET_TIMEZONE;
    for (const window of getRuleWindowsNear(event.rule, instant, tz)) {
      // Window ends are inclusive to millisecond precision; schedule the switch
      // on the first instant after that final millisecond.
      for (const boundary of [window.startsAt, new Date(window.endsAt.getTime() + 1)]) {
        const delta = boundary.getTime() - instant.getTime();
        if (delta > 0 && delta < nextDelta) {
          nextDelta = delta;
        } else if (delta <= 0 && delta > -1_000 && nextDelta > 1_000) {
          // Vừa qua ranh giới: hẹn lại sau ~1s để đổi trạng thái kịp thời, tránh spin loop.
          nextDelta = 1_000;
        }
      }
    }
  }

  return Number.isFinite(nextDelta) ? Math.max(0, Math.min(nextDelta, MAX_BOUNDARY_SCHEDULE_MS)) : null;
}

/**
 * Whether a cached server calendar has crossed an event boundary.
 * Window ends are inclusive, so an event is stale from the following millisecond.
 */
export function hasCachedBoundaryPassed(
  endsAt: string | null | undefined,
  upcomingStartsAt: readonly string[],
  now: Date | number,
): boolean {
  const nowMs = toInstant(now).getTime();
  if (Number.isNaN(nowMs)) return false;

  if (endsAt) {
    const endExclusive = new Date(endsAt).getTime() + 1;
    if (Number.isFinite(endExclusive) && nowMs >= endExclusive) return true;
  }

  return upcomingStartsAt.some((startsAt) => {
    const startMs = new Date(startsAt).getTime();
    return Number.isFinite(startMs) && nowMs >= startMs;
  });
}
