import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, hasContestAccess } from "@/lib/auth";
import { isSameOrigin, sameOriginError } from "@/lib/same-origin";
import { SCORING_MODES } from "@/lib/scoring";
import {
  getProblemPdfStorage,
  verifyProblemPdf,
} from "@/lib/problem-statement-pdf";

export const maxDuration = 60;

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const user = await getCurrentUser();
  const problem = await prisma.problem.findFirst({
    where: { OR: [{ id }, { slug: id }] },
    include: {
      author: { select: { displayName: true, username: true } },
      testCases: { orderBy: { order: "asc" } },
      contestLinks: {
        select: {
          contest: {
            select: {
              id: true,
              authorId: true,
              startAt: true,
              passwordHash: true,
            },
          },
        },
      },
    },
  });

  if (!problem) {
    return NextResponse.json({ error: "Không tìm thấy bài." }, { status: 404 });
  }
  const staff = user?.role === "TEACHER" || user?.role === "ADMIN";
  if (!problem.published && !staff && user?.id !== problem.authorId) {
    return NextResponse.json({ error: "Bài chưa được duyệt." }, { status: 403 });
  }
  const contestId = new URL(request.url).searchParams.get("contest");
  const contestContext = contestId
    ? await prisma.contest.findFirst({
        where: {
          OR: [{ id: contestId }, { slug: contestId }],
          problems: { some: { problemId: problem.id } },
        },
        select: { id: true, authorId: true, startAt: true, passwordHash: true },
      })
    : null;

  if (contestId && !contestContext) {
    return NextResponse.json({ error: "Bài không thuộc contest này." }, { status: 404 });
  }
  if (problem.contestOnly && !staff && !contestContext) {
    return NextResponse.json({ error: "Bài chỉ khả dụng trong contest." }, { status: 404 });
  }
  const accessContests = contestContext
    ? [contestContext]
    : problem.contestLinks.map(({ contest }) => contest);
  for (const linkedContest of accessContests) {
    const organizer = user?.role === "ADMIN" || user?.id === linkedContest.authorId;
    const unlocked = organizer || await hasContestAccess(linkedContest.id, linkedContest.passwordHash);
    if (!organizer && (!unlocked || new Date() < linkedContest.startAt)) {
      return NextResponse.json({ error: "Đề bài contest chưa được mở." }, { status: 403 });
    }
  }
  const canViewAllTests = staff || user?.id === problem.authorId;
  const testCases = problem.testCases.map((t) =>
    t.isSample || canViewAllTests
      ? t
      : { ...t, input: "", output: "", hidden: true },
  );

  const safeProblem = Object.fromEntries(
    Object.entries(problem).filter(
      ([key]) =>
        key !== "contestLinks" &&
        (key !== "interactorSource" || canViewAllTests),
    ),
  );
  return NextResponse.json({ ...safeProblem, testCases });
}

const testCaseSchema = z.object({
  input: z.string(),
  output: z.string(),
  isSample: z.boolean().optional(),
  points: z.number().int().min(0).optional(),
});

const updateSchema = z.object({
  slug: z.string().trim().toLowerCase().min(2).max(64).regex(/^[a-z0-9-]+$/),
  title: z.string().trim().min(2).max(120),
  statement: z.string().min(10),
  difficulty: z.enum(["EASY", "MEDIUM", "HARD"]),
  timeLimitMs: z.number().int().positive(),
  memoryLimitMb: z.number().int().positive(),
  ioMode: z.enum(["STDIO", "FILE"]).optional().default("STDIO"),
  judgeType: z.enum(["STANDARD", "HEURISTIC", "INTERACTIVE"]).optional().default("STANDARD"),
  interactorSource: z.string().max(64_000).nullable().optional(),
  scoringMode: z.enum(SCORING_MODES).optional().default("ICPC"),
  gachaAcRewardMin: z.number().int().min(0).max(1000).optional().default(5),
  gachaAcRewardMax: z.number().int().min(0).max(1000).optional().default(10),
  gachaPacRewardMin: z.number().int().min(0).max(1000).optional().default(0),
  gachaPacRewardMax: z.number().int().min(0).max(1000).optional().default(5),
  specialGachaCardId: z.string().min(1).nullable().optional().default(null),
  specialGachaDropRate: z.number().min(0).max(100).optional().default(0),
  heuristicTolerancePercent: z.number().int().min(0).max(100).optional().default(5),
  achievementBadgeTitle: z.string().trim().max(80).nullable().optional(),
  achievementBadgeDescription: z.string().trim().max(180).nullable().optional(),
  achievementScoreThreshold: z.number().int().min(1).max(10000).nullable().optional(),
  inputFile: z.string().trim().max(100).nullable().optional(),
  outputFile: z.string().trim().max(100).nullable().optional(),
  statementPdfPath: z.string().max(300).nullable().optional(),
  testCases: z.array(testCaseSchema).min(1),
  tags: z.array(z.string().trim().toLowerCase().min(2).max(32)).max(10).optional().default([]).transform((tags) => [...new Set(tags)]),
}).superRefine((data, context) => {
  if (data.judgeType === "INTERACTIVE" && !data.interactorSource?.trim()) {
    context.addIssue({ code: "custom", path: ["interactorSource"], message: "Bài Interactive cần mã interactor C++." });
  }
  if (data.judgeType === "INTERACTIVE" && data.ioMode !== "STDIO") {
    context.addIssue({ code: "custom", path: ["ioMode"], message: "Bài Interactive chỉ hỗ trợ stdin/stdout." });
  }
  if (data.judgeType === "INTERACTIVE" && data.testCases.length > 20) {
    context.addIssue({ code: "custom", path: ["testCases"], message: "Bài Interactive hỗ trợ tối đa 20 test." });
  }
  if (data.gachaAcRewardMin > data.gachaAcRewardMax) context.addIssue({ code: "custom", path: ["gachaAcRewardMax"], message: "Lượt tối đa khi AC phải lớn hơn hoặc bằng lượt tối thiểu." });
  if (data.gachaPacRewardMin > data.gachaPacRewardMax) context.addIssue({ code: "custom", path: ["gachaPacRewardMax"], message: "Lượt tối đa khi PAC phải lớn hơn hoặc bằng lượt tối thiểu." });
  if (data.specialGachaDropRate > 0 && !data.specialGachaCardId) context.addIssue({ code: "custom", path: ["specialGachaCardId"], message: "Chọn thẻ đặc biệt khi đặt xác suất rơi." });
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  if (!isSameOrigin(request)) return NextResponse.json(sameOriginError(), { status: 403 });
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Cần đăng nhập." }, { status: 401 });
  }

  const { id } = await context.params;
  const problem = await prisma.problem.findFirst({
    where: { OR: [{ id }, { slug: id }] },
    select: { id: true, authorId: true, published: true, statementPdfPath: true },
  });

  if (!problem) {
    return NextResponse.json({ error: "Không tìm thấy bài tập." }, { status: 404 });
  }

  const canEdit =
    user.role === "ADMIN" ||
    (!problem.published && problem.authorId === user.id);

  if (!canEdit) {
    return NextResponse.json(
      {
        error: problem.published
          ? "Bài tập đã được duyệt, chỉ quản trị viên mới có thể chỉnh sửa."
          : "Bạn không có quyền chỉnh sửa bài tập này.",
      },
      { status: 403 },
    );
  }

  const json = await request.json().catch(() => null);
  const parsed = updateSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Dữ liệu đề bài không hợp lệ.", details: parsed.error.flatten() },
      { status: 400 },
    );
  }
  if (
    parsed.data.statementPdfPath &&
    parsed.data.statementPdfPath !== problem.statementPdfPath
  ) {
    try {
      await verifyProblemPdf(parsed.data.statementPdfPath, user.id);
    } catch (error) {
      return NextResponse.json({
        error: error instanceof Error ? error.message : "Không thể xác minh PDF đề bài.",
      }, { status: 400 });
    }
  }
  if (parsed.data.specialGachaCardId) {
    const card = await prisma.gachaCard.findFirst({
      where: { id: parsed.data.specialGachaCardId, specialOnly: true, category: "DISPLAY" },
      select: { id: true },
    });
    if (!card) return NextResponse.json({ error: "Không tìm thấy thẻ đặc biệt đã chọn." }, { status: 400 });
  }

  const slugOwner = await prisma.problem.findUnique({
    where: { slug: parsed.data.slug },
    select: { id: true },
  });
  if (slugOwner && slugOwner.id !== problem.id) {
    return NextResponse.json({ error: "Slug đã được dùng bởi bài tập khác." }, { status: 409 });
  }

  await prisma.$transaction(
    async (transaction) => {
      await transaction.problem.update({
        where: { id: problem.id },
        data: {
          slug: parsed.data.slug,
          title: parsed.data.title,
          statement: parsed.data.statement,
          difficulty: parsed.data.difficulty,
          timeLimitMs: parsed.data.timeLimitMs,
          memoryLimitMb: parsed.data.memoryLimitMb,
          ioMode: parsed.data.ioMode ?? "STDIO",
          judgeType: parsed.data.judgeType ?? "STANDARD",
          interactorSource: parsed.data.judgeType === "INTERACTIVE" ? parsed.data.interactorSource?.trim() : null,
          scoringMode: parsed.data.scoringMode,
          gachaAcRewardMin: parsed.data.gachaAcRewardMin,
          gachaAcRewardMax: parsed.data.gachaAcRewardMax,
          gachaPacRewardMin: parsed.data.gachaPacRewardMin,
          gachaPacRewardMax: parsed.data.gachaPacRewardMax,
          specialGachaCardId: parsed.data.specialGachaCardId,
          specialGachaDropRate: parsed.data.specialGachaDropRate,
          heuristicTolerancePercent: parsed.data.heuristicTolerancePercent ?? 5,
          achievementBadgeTitle: parsed.data.judgeType === "HEURISTIC" ? parsed.data.achievementBadgeTitle || null : null,
          achievementBadgeDescription: parsed.data.judgeType === "HEURISTIC" && parsed.data.achievementBadgeTitle ? parsed.data.achievementBadgeDescription || null : null,
          achievementScoreThreshold: parsed.data.judgeType === "HEURISTIC" && parsed.data.achievementBadgeTitle ? parsed.data.achievementScoreThreshold ?? 90 : null,
          inputFile: parsed.data.ioMode === "FILE" ? (parsed.data.inputFile || `${parsed.data.slug.toUpperCase()}.INP`) : null,
          outputFile: parsed.data.ioMode === "FILE" ? (parsed.data.outputFile || `${parsed.data.slug.toUpperCase()}.OUT`) : null,
          ...(Object.hasOwn(parsed.data, "statementPdfPath")
            ? { statementPdfPath: parsed.data.statementPdfPath }
            : {}),
          tags: {
            set: [],
            connectOrCreate: [...new Set(parsed.data.tags)].map((name) => ({ where: { name }, create: { name } })),
          },
        },
      });
      await transaction.testCase.deleteMany({ where: { problemId: problem.id } });
      await transaction.testCase.createMany({
        data: parsed.data.testCases.map((testCase, order) => ({
          input: testCase.input,
          output: testCase.output,
          isSample: testCase.isSample ?? false,
          points: testCase.points ?? (testCase.isSample ? 0 : 100),
          problemId: problem.id,
          order,
        })),
      });
    },
    { timeout: 60_000 },
  );

  if (
    problem.statementPdfPath &&
    parsed.data.statementPdfPath !== undefined &&
    parsed.data.statementPdfPath !== problem.statementPdfPath
  ) {
    const { error } = await getProblemPdfStorage().remove([problem.statementPdfPath]);
    if (error) {
      console.error("Could not remove replaced problem PDF:", error);
    }
  }

  return NextResponse.json({ success: true, slug: parsed.data.slug });
}
