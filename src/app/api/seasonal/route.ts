import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getUpcomingStart } from "@/lib/seasonal/calendar";
import { getBuiltinEvents, mergeAdminEvents } from "@/lib/seasonal/registry";
import { selectActiveEvent } from "@/lib/seasonal/resolver";
import { THEME_IDS } from "@/lib/seasonal/theme-catalog";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_UPCOMING = 10;

export async function GET() {
  const now = new Date();
  let events = getBuiltinEvents();
  try {
    const rows = await prisma.seasonalEvent.findMany({ where: { enabled: true } });
    events = mergeAdminEvents(rows);
  } catch {
    // DB chưa có bảng SeasonalEvent hoặc tạm lỗi: vẫn phục vụ lễ tích hợp sẵn.
    events = getBuiltinEvents();
  }

  const active = selectActiveEvent(events, now);
  const upcoming = events
    .filter((event) => event.enabled)
    .map((event) => ({ event, startsAt: getUpcomingStart(event.rule, now, event.timezone) }))
    .filter((item): item is { event: (typeof events)[number]; startsAt: Date } => item.startsAt !== null)
    .sort(
      (a, b) =>
        a.startsAt.getTime() - b.startsAt.getTime() ||
        (a.event.eventId < b.event.eventId ? -1 : a.event.eventId > b.event.eventId ? 1 : 0),
    )
    .slice(0, MAX_UPCOMING)
    .map((item) => ({
      eventId: item.event.eventId,
      name: item.event.name,
      startsAt: item.startsAt.toISOString(),
    }));

  return NextResponse.json({
    active,
    upcoming,
    themes: THEME_IDS,
    resolvedAt: now.toISOString(),
  });
}
