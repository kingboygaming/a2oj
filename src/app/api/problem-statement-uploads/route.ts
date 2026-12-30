import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { canManageContests, getCurrentUser } from "@/lib/auth";
import { createTokenBucketLimiter } from "@/lib/rate-limit";
import { isSameOrigin, sameOriginError } from "@/lib/same-origin";
import {
  getProblemPdfStorage,
  PROBLEM_STATEMENT_PDF_BUCKET,
} from "@/lib/problem-statement-pdf";

export const runtime = "nodejs";
export const maxDuration = 60;

const pdfUploadLimiter = createTokenBucketLimiter({ capacity: 20, refillPerSecond: 0.5 });

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return NextResponse.json(sameOriginError(), { status: 403 });
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Cần đăng nhập." }, { status: 401 });
  }
  if (!canManageContests(user.role)) {
    return NextResponse.json(
      { error: "Chỉ giáo viên hoặc quản trị viên mới được tải PDF đề bài." },
      { status: 403 },
    );
  }

  const decision = pdfUploadLimiter(user.id);
  if (!decision.allowed) {
    return NextResponse.json(
      { error: "Bạn đang tạo yêu cầu tải PDF quá nhanh. Vui lòng thử lại sau." },
      { status: 429, headers: { "Retry-After": String(decision.retryAfterSeconds) } },
    );
  }

  let storage: ReturnType<typeof getProblemPdfStorage>;
  try {
    storage = getProblemPdfStorage();
  } catch (error) {
    return NextResponse.json({
      error: error instanceof Error ? error.message : "Supabase Storage chưa được cấu hình.",
    }, { status: 503 });
  }
  const path = `${user.id}/${randomUUID()}.pdf`;
  let data: { path: string; token: string };
  try {
    const result = await storage.createSignedUploadUrl(path, { upsert: false });
    if (result.error) {
      console.error("Could not create signed problem PDF upload URL:", result.error);
      return NextResponse.json(
        {
          error: `Không thể bắt đầu tải PDF lên Supabase Storage: ${result.error.message}`,
        },
        { status: 502 },
      );
    }
    data = result.data;
  } catch (error) {
    console.error("Could not create signed problem PDF upload URL:", error);
    return NextResponse.json(
      {
        error: error instanceof Error
          ? `Không thể kết nối đến Supabase Storage: ${error.message}`
          : "Không thể kết nối đến Supabase Storage.",
      },
      { status: 502 },
    );
  }

  return NextResponse.json({
    path: data.path,
    token: data.token,
    bucket: PROBLEM_STATEMENT_PDF_BUCKET,
  });
}
