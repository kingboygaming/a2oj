import { describe, expect, it } from "vitest";
import {
  getNextBoundary,
  getUpcomingStart,
  hasCachedBoundaryPassed,
  isActive,
  resolveDateRule,
} from "@/lib/seasonal/calendar";
import { BUILTIN_EVENTS, mergeAdminEvents } from "@/lib/seasonal/registry";
import { computeSeasonalState, selectActiveEvent } from "@/lib/seasonal/resolver";
import type { SeasonalEventConfig } from "@/lib/seasonal/types";

const TZ = "Asia/Ho_Chi_Minh";

// A moment safely inside a VN local calendar day (12:00 VN = 05:00 UTC).
function vnNoon(isoDate: string): Date {
  return new Date(`${isoDate}T05:00:00.000Z`);
}
// A moment just after VN midnight (00:05 VN = previous-day 17:05 UTC).
function vnEarly(isoDate: string): Date {
  return new Date(`${isoDate}T00:05:00+07:00`);
}
// A moment just before VN midnight end (23:55 VN).
function vnLate(isoDate: string): Date {
  return new Date(`${isoDate}T23:55:00+07:00`);
}

function eventById(id: string): SeasonalEventConfig {
  const ev = BUILTIN_EVENTS.find((e) => e.eventId === id);
  if (!ev) throw new Error(`missing builtin event: ${id}`);
  return ev;
}

describe("seasonal calendar - Christmas (5-day window)", () => {
  const noel = eventById("noel");

  it("is inactive before activation window", () => {
    expect(isActive(noel.rule, vnNoon("2026-12-21"), noel.timezone)).toBe(false);
  });
  it("is active on first day of window", () => {
    expect(isActive(noel.rule, vnEarly("2026-12-22"), noel.timezone)).toBe(true);
  });
  it("is active on actual Christmas date", () => {
    expect(isActive(noel.rule, vnNoon("2026-12-25"), noel.timezone)).toBe(true);
  });
  it("is active on last day of window", () => {
    expect(isActive(noel.rule, vnLate("2026-12-26"), noel.timezone)).toBe(true);
  });
  it("is inactive the day after window", () => {
    expect(isActive(noel.rule, vnEarly("2026-12-27"), noel.timezone)).toBe(false);
  });
  it("resolves an exact 5-calendar-day window in configured timezone", () => {
    const w = resolveDateRule(noel.rule, vnNoon("2026-12-24"), noel.timezone);
    expect(w).not.toBeNull();
    // Start: 2026-12-22 00:00:00+07:00 = 2026-12-21T17:00:00Z
    expect(w!.startsAt.toISOString()).toBe("2026-12-21T17:00:00.000Z");
    // End: 2026-12-26 23:59:59.999+07:00 = 2026-12-26T16:59:59.999Z
    expect(w!.endsAt.toISOString()).toBe("2026-12-26T16:59:59.999Z");
  });
});

describe("seasonal calendar - Tet Nguyen Dan (10-day window)", () => {
  const tet = eventById("tet-nguyen-dan");
  // 2025 Lunar New Year day 1 is 2025-01-29 (TET_LUNAR_DATES).
  // eveOffsetDays=-1, durationDays=10 => 2025-01-28 .. 2025-02-06 inclusive.

  it("is inactive before activation window", () => {
    expect(isActive(tet.rule, vnNoon("2025-01-27"), tet.timezone)).toBe(false);
  });
  it("is active on first day of window (Giao thua eve)", () => {
    expect(isActive(tet.rule, vnEarly("2025-01-28"), tet.timezone)).toBe(true);
  });
  it("is active on Lunar New Year reference date (Mung 1)", () => {
    expect(isActive(tet.rule, vnNoon("2025-01-29"), tet.timezone)).toBe(true);
  });
  it("is active on last day of window", () => {
    expect(isActive(tet.rule, vnLate("2025-02-06"), tet.timezone)).toBe(true);
  });
  it("is inactive the day after window", () => {
    expect(isActive(tet.rule, vnEarly("2025-02-07"), tet.timezone)).toBe(false);
  });
  it("resolves an exact 10-calendar-day window", () => {
    const w = resolveDateRule(tet.rule, vnNoon("2025-01-29"), tet.timezone);
    expect(w).not.toBeNull();
    expect(w!.startsAt.toISOString()).toBe("2025-01-27T17:00:00.000Z"); // 2025-01-28 00:00 +07
    expect(w!.endsAt.toISOString()).toBe("2025-02-06T16:59:59.999Z");   // 2025-02-06 23:59:59.999 +07
  });
});

describe("seasonal calendar - Tet Nguyen Dan 2027 (Dinh Mui pilot fixtures)", () => {
  const tet = eventById("tet-nguyen-dan-2027");
  // Product schedule is a fixed local-date range in Asia/Ho_Chi_Minh: Jan 1 through Feb 15.

  it("is inactive on 31/12/2026 and takes over at 00:00 on 01/01/2027 Vietnam time", () => {
    expect(isActive(tet.rule, new Date("2026-12-31T16:59:59.999Z"), tet.timezone)).toBe(false);
    expect(isActive(tet.rule, new Date("2026-12-31T17:00:00.000Z"), tet.timezone)).toBe(true);
    expect(getNextBoundary(BUILTIN_EVENTS, new Date("2026-12-31T16:59:59.999Z"))).toBe(1);
    expect(selectActiveEvent(BUILTIN_EVENTS, new Date("2026-12-31T16:59:59.999Z"))?.eventId).toBe("new-year");
  });

  it("stays active through the end of 15/02 and ends at 00:00 on 16/02 Vietnam time", () => {
    expect(isActive(tet.rule, new Date("2027-02-15T16:59:59.999Z"), tet.timezone)).toBe(true);
    expect(isActive(tet.rule, new Date("2027-02-15T17:00:00.000Z"), tet.timezone)).toBe(false);
    expect(getNextBoundary(BUILTIN_EVENTS, new Date("2027-02-15T16:59:59.999Z"))).toBe(1);
  });

  it("is active during Tet 2027 (Mung 1)", () => {
    expect(isActive(tet.rule, vnNoon("2027-02-06"), tet.timezone)).toBe(true);
  });

  it("resolves the requested inclusive local-date window as UTC instants", () => {
    const w = resolveDateRule(tet.rule, vnNoon("2027-02-06"), tet.timezone);
    expect(w).not.toBeNull();
    expect(w!.startsAt.toISOString()).toBe("2026-12-31T17:00:00.000Z");
    expect(w!.endsAt.toISOString()).toBe("2027-02-15T16:59:59.999Z");
  });

  it("auto mode selects Tet during 2027 window", () => {
    const state = computeSeasonalState(vnNoon("2027-02-06"), BUILTIN_EVENTS, { mode: "auto" });
    expect(state.themeId).toBe("tet-nguyen-dan");
    expect(state.event?.eventId).toBe("tet-nguyen-dan-2027");
  });

  it("Tet has higher priority than Valentine when overlapping (2027-02-14)", () => {
    // Valentine is active on 2027-02-14; Tet window also includes 2027-02-14.
    const state = computeSeasonalState(vnNoon("2027-02-14"), BUILTIN_EVENTS, { mode: "auto" });
    expect(state.themeId).toBe("tet-nguyen-dan");
    expect(state.event?.eventId).toBe("tet-nguyen-dan-2027");
  });

  it("returns to the default after Tết ends (2027-02-16 00:00 VN)", () => {
    const state = computeSeasonalState(new Date("2027-02-15T17:00:00.000Z"), BUILTIN_EVENTS, { mode: "auto" });
    expect(state.event).toBeNull();
  });
});

describe("seasonal calendar - year transition and boundaries", () => {
  it("handles New Year FIXED_SOLAR window across year boundary", () => {
    const ny = eventById("new-year"); // Dec 31 - Jan 1
    expect(isActive(ny.rule, vnLate("2026-12-31"), ny.timezone)).toBe(true);
    expect(isActive(ny.rule, vnEarly("2027-01-01"), ny.timezone)).toBe(true);
    expect(isActive(ny.rule, vnEarly("2026-12-30"), ny.timezone)).toBe(false);
    expect(isActive(ny.rule, vnEarly("2027-01-02"), ny.timezone)).toBe(false);
  });

  it("uses Asia/Ho_Chi_Minh wall-clock (UTC+7) for boundaries", () => {
    const noel = eventById("noel");
    // 2026-12-21 16:59:59Z is 2026-12-21 23:59:59+07 -> before window
    expect(isActive(noel.rule, new Date("2026-12-21T16:59:59.000Z"), noel.timezone)).toBe(false);
    // 2026-12-21 17:00:00Z is 2026-12-22 00:00:00+07 -> first moment active
    expect(isActive(noel.rule, new Date("2026-12-21T17:00:00.000Z"), noel.timezone)).toBe(true);
  });
});

describe("seasonal calendar - cached server boundary refresh", () => {
  it("refreshes at a cached event's exact exclusive end", () => {
    const end = "2027-02-15T16:59:59.999Z";
    expect(hasCachedBoundaryPassed(end, [], new Date("2027-02-15T16:59:59.999Z"))).toBe(false);
    expect(hasCachedBoundaryPassed(end, [], new Date("2027-02-15T17:00:00.000Z"))).toBe(true);
  });

  it("refreshes when a cached upcoming event starts, including after a sleeping tab wakes", () => {
    const startsAt = "2027-01-01T00:00:00.000+07:00";
    expect(hasCachedBoundaryPassed(null, [startsAt], new Date("2026-12-31T16:59:59.999Z"))).toBe(false);
    expect(hasCachedBoundaryPassed(null, [startsAt], new Date("2026-12-31T17:00:00.000Z"))).toBe(true);
    expect(hasCachedBoundaryPassed(null, [startsAt], new Date("2027-01-01T00:15:00.000Z"))).toBe(true);
  });
});

describe("seasonal resolver selection and preferences", () => {
  it("picks higher priority when windows overlap", () => {
    const low: SeasonalEventConfig = {
      eventId: "low", name: "Low", rule: { kind: "FIXED_SOLAR", startMonth: 12, startDay: 20, endMonth: 12, endDay: 30 },
      timezone: TZ, themeId: "new-year", priority: 10, enabled: true, source: "BUILTIN", motionProfile: "none",
    };
    const high: SeasonalEventConfig = { ...eventById("noel"), priority: 999 };
    const active = selectActiveEvent([low, high], vnNoon("2026-12-24"));
    expect(active?.eventId).toBe("noel");
  });

  it("manual off wins over active event", () => {
    const state = computeSeasonalState(vnNoon("2026-12-24"), BUILTIN_EVENTS, { mode: "off" });
    expect(state.themeId).toBeNull();
    expect(state.event).toBeNull();
  });

  it("manual preview wins over active event", () => {
    const state = computeSeasonalState(vnNoon("2026-12-24"), BUILTIN_EVENTS, { mode: "preview", previewThemeId: "tet-nguyen-dan" });
    expect(state.themeId).toBe("tet-nguyen-dan");
    expect(state.event).toBeNull();
  });

  it("auto mode selects builtin Christmas during window", () => {
    const state = computeSeasonalState(vnNoon("2026-12-24"), BUILTIN_EVENTS, { mode: "auto" });
    expect(state.themeId).toBe("noel");
    expect(state.event?.eventId).toBe("noel");
  });

  it("falls back to builtin when admin rows are empty/missing", () => {
    const merged = mergeAdminEvents([]);
    const active = selectActiveEvent(merged, vnNoon("2026-12-24"));
    expect(active?.eventId).toBe("noel");
  });

  it("upcoming start is returned for a future event", () => {
    const noel = eventById("noel");
    const next = getUpcomingStart(noel.rule, vnNoon("2026-12-01"), noel.timezone);
    expect(next?.toISOString()).toBe("2026-12-21T17:00:00.000Z");
  });

  it("ignores broken admin event rows (unknown theme) and keeps builtin fallback", () => {
    const merged = mergeAdminEvents([
      {
        id: "bad",
        eventId: "tet-nguyen-dan",
        name: "Broken Tet",
        timezone: "Asia/Ho_Chi_Minh",
        ruleType: "LUNAR_TET",
        themeId: "tet-missing-theme",
        priority: 999,
        enabled: true,
      },
    ]);
    const active = selectActiveEvent(merged, vnNoon("2027-02-06"));
    expect(active?.eventId).toBe("tet-nguyen-dan-2027");
    expect(active?.themeId).toBe("tet-nguyen-dan");
  });

  it("preview ignores unknown theme id (falls back to default/auto)", () => {
    const state = computeSeasonalState(vnNoon("2027-02-06"), BUILTIN_EVENTS, {
      mode: "preview",
      previewThemeId: "not-a-real-theme",
    });
    // Unknown preview theme is not in catalog => computeSeasonalState falls back to auto selection.
    expect(state.themeId).toBe("tet-nguyen-dan");
    expect(state.event?.eventId).toBe("tet-nguyen-dan-2027");
  });
});
