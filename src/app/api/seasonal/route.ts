import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getUpcomingStart } from "@/lib/seasonal/calendar";
import { getBuiltinEvents, mergeAdminEvents } from "@/lib/seasonal/registry";
import { selectActiveEvent } from "@/lib/seasonal/resolver";
import { THEME_IDS } from "@/lib/seasonal/theme-catalog";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_UPCOMING = 10;

function isMissingSeasonalEventTable(error: unknown): boolean {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === "P2021" &&
    typeof error.message === "string" &&
    error.message.includes("SeasonalEvent")
  );
}

export async function GET() {
  const now = new Date();
  let events = getBuiltinEvents();
  try {
    const rows = await prisma.seasonalEvent.findMany({ where: { enabled: true } });
    events = mergeAdminEvents(rows);
  } catch (error) {
    if (isMissingSeasonalEventTable(error)) {
      // Local DB may be behind migrations; built-in seasonal calendar remains authoritative fallback.
      console.info("[seasonal] SeasonalEvent table missing; using builtin seasonal events.");
      events = getBuiltinEvents();
    } else {
      console.error("[seasonal] Failed to load SeasonalEvent rows; using builtin fallback.", error);
      events = getBuiltinEvents();
    }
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
