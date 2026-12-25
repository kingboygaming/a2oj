import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { isSameOrigin, sameOriginError } from "@/lib/same-origin";
import { isValidMonthDay, isValidTimezone } from "@/lib/seasonal/calendar";
import { isThemeId, THEME_IDS } from "@/lib/seasonal/theme-catalog";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const isoDate = z
  .string()
  .trim()
  .min(1, "Thời gian không được để trống.")
  .refine((value) => !Number.isNaN(new Date(value).getTime()), "Thời gian ISO không hợp lệ.")
  .transform((value) => new Date(value));

const baseFields = {
  eventId: z
    .string()
    .trim()
    .min(1, "Mã sự kiện không được để trống.")
    .max(64, "Mã sự kiện tối đa 64 ký tự.")
    .regex(/^[a-z0-9-]+$/, "Mã sự kiện chỉ gồm chữ thường, số và dấu gạch ngang."),
  name: z
    .string()
    .trim()
    .min(1, "Tên sự kiện không được để trống.")
    .max(100, "Tên sự kiện tối đa 100 ký tự.")
    .refine((value) => !/[<>]/.test(value), "Tên sự kiện không được chứa thẻ HTML."),
  timezone: z
    .string()
    .trim()
    .min(1, "Múi giờ không được để trống.")
    .max(100, "Múi giờ không hợp lệ.")
    .refine(isValidTimezone, "Múi giờ IANA không hợp lệ."),
  ruleType: z.enum(["FIXED_SOLAR", "LUNAR_TET", "DATE_RANGE"]),
  startMonth: z.number().int().min(1).max(12).nullable().optional(),
  startDay: z.number().int().min(1).max(31).nullable().optional(),
  endMonth: z.number().int().min(1).max(12).nullable().optional(),
  endDay: z.number().int().min(1).max(31).nullable().optional(),
  startAt: isoDate.nullable().optional(),
  endAt: isoDate.nullable().optional(),
  themeId: z.string().refine(isThemeId, "Theme mùa lễ không hợp lệ."),
  priority: z
    .number()
    .int("Độ ưu tiên phải là số nguyên.")
    .min(0, "Độ ưu tiên tối thiểu là 0.")
    .max(1000, "Độ ưu tiên tối đa là 1000."),
  enabled: z.boolean(),
};

interface RuleFields {
  ruleType: "FIXED_SOLAR" | "LUNAR_TET" | "DATE_RANGE";
  startMonth?: number | null;
  startDay?: number | null;
  endMonth?: number | null;
  endDay?: number | null;
  startAt?: Date | null;
  endAt?: Date | null;
}

function checkRuleConsistency(data: RuleFields): string | null {
  if (data.ruleType === "FIXED_SOLAR") {
    const { startMonth, startDay, endMonth, endDay } = data;
    if (
      startMonth == null ||
      startDay == null ||
      endMonth == null ||
      endDay == null
    ) {
      return "Lễ dương lịch cố định cần đủ tháng và ngày bắt đầu, kết thúc.";
    }
    if (!isValidMonthDay(startMonth, startDay) || !isValidMonthDay(endMonth, endDay)) {
      return "Tháng hoặc ngày bắt đầu, kết thúc không tồn tại.";
    }
  } else if (data.ruleType === "DATE_RANGE") {
    if (!data.startAt || !data.endAt) {
      return "Sự kiện theo khoảng thời gian cần có thời điểm bắt đầu và kết thúc.";
    }
    if (data.startAt.getTime() >= data.endAt.getTime()) {
      return "Thời điểm kết thúc phải sau thời điểm bắt đầu.";
    }
  }
  return null;
}

const createSchema = z.object(baseFields).strict().superRefine((data, context) => {
  const error = checkRuleConsistency(data);
  if (error) context.addIssue({ code: z.ZodIssueCode.custom, message: error });
});

type CreateInput = z.infer<typeof createSchema>;

function toDbPayload(data: CreateInput) {
  const fixed = data.ruleType === "FIXED_SOLAR";
  const range = data.ruleType === "DATE_RANGE";
  return {
    eventId: data.eventId,
    name: data.name,
    timezone: data.timezone,
    ruleType: data.ruleType,
    startMonth: fixed ? (data.startMonth ?? null) : null,
    startDay: fixed ? (data.startDay ?? null) : null,
    endMonth: fixed ? (data.endMonth ?? null) : null,
    endDay: fixed ? (data.endDay ?? null) : null,
    startAt: range ? (data.startAt ?? null) : null,
    endAt: range ? (data.endAt ?? null) : null,
    themeId: data.themeId,
    priority: data.priority,
    enabled: data.enabled,
  };
}

function isUniqueViolation(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: unknown }).code === "P2002"
  );
}

export async function GET() {
  const user = await getCurrentUser();
  if (user?.role !== "ADMIN") {
    return NextResponse.json({ error: "Bạn không có quyền quản trị." }, { status: 403 });
  }
  const events = await prisma.seasonalEvent.findMany({
    orderBy: [{ priority: "desc" }, { eventId: "asc" }],
  });
  return NextResponse.json({ events, themes: THEME_IDS });
}

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return NextResponse.json(sameOriginError(), { status: 403 });
  const user = await getCurrentUser();
  if (user?.role !== "ADMIN") {
    return NextResponse.json({ error: "Bạn không có quyền quản trị." }, { status: 403 });
  }
  const parsed = createSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Thông tin sự kiện mùa lễ không hợp lệ." },
      { status: 400 },
    );
  }

  try {
    const event = await prisma.seasonalEvent.create({
      data: { ...toDbPayload(parsed.data), createdById: user.id },
    });
    return NextResponse.json({ event }, { status: 201 });
  } catch (error) {
    if (isUniqueViolation(error)) {
      return NextResponse.json({ error: "Mã sự kiện này đã tồn tại." }, { status: 409 });
    }
    throw error;
  }
}
