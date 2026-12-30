import { NextResponse } from "next/server";
import { z } from "zod";
import { canPublish, getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createTokenBucketLimiter } from "@/lib/rate-limit";
import { isSameOrigin, sameOriginError } from "@/lib/same-origin";

export const maxDuration = 60;

const preflightLimiter = createTokenBucketLimiter({ capacity: 40, refillPerSecond: 1 });

const preflightSchema = z.object({
  slugs: z
    .array(
      z
        .string()
        .trim()
        .toLowerCase()
        .regex(/^[a-z0-9-]{2,64}$/, "Slug không hợp lệ."),
    )
    .min(1, "Cần ít nhất 1 slug.")
    .max(100, "Tối đa 100 slug mỗi lần kiểm tra."),
});

export async function POST(request: Request) {
  if (!isSameOrigin(request)) {
    return NextResponse.json(
      { ...sameOriginError(), code: "ORIGIN_FORBIDDEN" },
      { status: 403 },
    );
  }

  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "Cần đăng nhập.", code: "AUTH_REQUIRED" },
      { status: 401 },
    );
  }

  if (!canPublish(user.role)) {
    return NextResponse.json(
      {
        error: "Chỉ giáo viên hoặc quản trị viên mới được dùng import hàng loạt.",
        code: "ORIGIN_FORBIDDEN",
      },
      { status: 403 },
    );
  }

  const decision = preflightLimiter(user.id);
  if (!decision.allowed) {
    return NextResponse.json(
      {
        error: "Bạn đang kiểm tra quá nhanh. Vui lòng thử lại sau.",
        code: "RATE_LIMITED",
      },
      { status: 429, headers: { "Retry-After": String(decision.retryAfterSeconds) } },
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = preflightSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Danh sách slug không hợp lệ (cần 1-100 slug dạng [a-z0-9-]{2,64}).",
        code: "VALIDATION_FAILED",
      },
      { status: 400 },
    );
  }

  const uniqueSlugs = [...new Set(parsed.data.slugs)];
  const rows = await prisma.problem.findMany({
    where: { slug: { in: uniqueSlugs } },
    select: { slug: true },
  });

  return NextResponse.json({
    existingSlugs: rows.map((row) => row.slug),
  });
}
