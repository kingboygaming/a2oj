import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { asValidationStatus, readDraftContent } from "@/lib/lesson/service";

export const runtime = "nodejs";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Cần đăng nhập để xem danh sách bài học.", code: "UNAUTHORIZED" }, { status: 401 });
  }
  const isStaff = user.role === "TEACHER" || user.role === "ADMIN";
  const drafts = await prisma.lessonDraft.findMany({
    where: isStaff ? {} : { authorId: user.id },
    orderBy: { createdAt: "desc" },
    take: 50,
    select: {
      id: true,
      topic: true,
      title: true,
      language: true,
      difficulty: true,
      status: true,
      validationStatus: true,
      generationMethod: true,
      createdAt: true,
      updatedAt: true,
      problemId: true,
      content: true,
      _count: { select: { hiddenTests: true } },
    },
  });
  return NextResponse.json(drafts.map((draft) => ({
    id: draft.id,
    topic: draft.topic,
    title: draft.title,
    language: draft.language,
    difficulty: draft.difficulty,
    status: draft.status,
    validationStatus: asValidationStatus(draft.validationStatus),
    generationMethod: draft.generationMethod,
    createdAt: draft.createdAt.toISOString(),
    updatedAt: draft.updatedAt.toISOString(),
    problemId: draft.problemId,
    sampleTestCount: readDraftContent(draft).sampleTests.length,
    hiddenTestCount: draft._count.hiddenTests,
  })));
}
