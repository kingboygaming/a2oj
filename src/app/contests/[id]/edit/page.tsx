import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, LockKeyhole, Pencil, ShieldAlert } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { canManageContests, getCurrentUser } from "@/lib/auth";
import { ContestForm } from "@/components/ContestForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Chỉnh sửa kỳ thi · A2OJ",
  description: "Cập nhật cấu hình và danh sách bài của kỳ thi.",
};

export default async function EditContestPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await getCurrentUser();

  if (!user || !canManageContests(user.role)) {
    return (
      <section className="ds-panel ds-empty">
        <span className="ds-empty-mark" aria-hidden="true"><LockKeyhole /></span>
        <h3>Cần quyền ban tổ chức</h3>
        <p>
          Chỉ ban tổ chức mới được chỉnh sửa kỳ thi.{" "}
          <Link href="/login" className="text-[var(--ds-accent)] hover:underline">
            Đăng nhập
          </Link>
        </p>
      </section>
    );
  }

  const contest = await prisma.contest.findFirst({
    where: { OR: [{ id }, { slug: id }] },
    include: {
      problems: {
        orderBy: { letter: "asc" },
        select: {
          problemId: true,
          letter: true,
          customTitle: true,
          judgeType: true,
          ioMode: true,
          inputFile: true,
          outputFile: true,
        },
      },
    },
  });

  if (!contest) notFound();

  if (user.role !== "ADMIN" && contest.authorId !== user.id) {
    return (
      <section className="ds-panel ds-empty">
        <span className="ds-empty-mark" aria-hidden="true"><ShieldAlert /></span>
        <h3>Không có quyền truy cập</h3>
        <p>Bạn không có quyền chỉnh sửa kỳ thi do người khác tạo.</p>
      </section>
    );
  }

  // Get all published non-contest-only problems, plus any problems already in this contest
  const [availableProblems, specialCards] = await Promise.all([prisma.problem.findMany({
    where: {
      OR: [
        { published: true, contestOnly: false },
        { id: { in: contest.problems.map((p) => p.problemId) } },
      ],
    },
    orderBy: { title: "asc" },
    select: {
      id: true,
      slug: true,
      title: true,
      difficulty: true,
      judgeType: true,
      ioMode: true,
      inputFile: true,
      outputFile: true,
    },
  }), prisma.gachaCard.findMany({
    where: { specialOnly: true, category: "DISPLAY" },
    orderBy: { name: "asc" },
    select: { id: true, name: true, rarity: true },
  })]);

  return (
    <div className="ds-page max-w-3xl">
      <header className="ds-page-header">
        <div>
          <Link
            href={`/contests/${contest.slug}`}
            className="mb-3 inline-flex items-center gap-1.5 text-[var(--ds-small)] text-[var(--ds-muted)] hover:text-[var(--ds-accent)] hover:underline"
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            Quay lại {contest.title}
          </Link>
          <p className="ds-eyebrow">Contest · Quản lý</p>
          <h1 className="flex items-center gap-2">
            <Pencil className="size-5 text-[var(--ds-accent)]" aria-hidden="true" />
            Chỉnh sửa kỳ thi
          </h1>
          <p className="ds-page-subtitle">
            Cập nhật thời gian, tiêu đề, số lượng test chấm hoặc cấu trúc danh sách bài tập.
          </p>
        </div>
      </header>

      <ContestForm
        availableProblems={availableProblems}
        initialData={{
          id: contest.id,
          slug: contest.slug,
          title: contest.title,
          description: contest.description,
          startAt: contest.startAt.toISOString(),
          endAt: contest.endAt.toISOString(),
          testLimit: contest.testLimit,
          rankPointsEnabled: contest.rankPointsEnabled,
          scoringMode: contest.scoringMode === "VNOI" ? "VNOI" : "ICPC",
          gachaAcRewardMin: contest.gachaAcRewardMin,
          gachaAcRewardMax: contest.gachaAcRewardMax,
          gachaPacRewardMin: contest.gachaPacRewardMin,
          gachaPacRewardMax: contest.gachaPacRewardMax,
          specialGachaCardId: contest.specialGachaCardId,
          specialGachaDropRate: contest.specialGachaDropRate,
          hasPassword: Boolean(contest.passwordHash),
          problemIds: contest.problems.map((p) => p.problemId),
          problemCustomTitles: Object.fromEntries(
            contest.problems
              .filter((p) => p.customTitle)
              .map((p) => [p.problemId, p.customTitle as string]),
          ),
          problemIoModes: Object.fromEntries(
            contest.problems
              .filter((p) => p.ioMode)
              .map((p) => [p.problemId, p.ioMode as "STDIO" | "FILE"]),
          ),
          problemJudgeTypes: Object.fromEntries(
            contest.problems
              .filter((p) => p.judgeType)
              .map((p) => [p.problemId, p.judgeType as "STANDARD" | "HEURISTIC" | "INTERACTIVE"]),
          ),
          problemInputFiles: Object.fromEntries(
            contest.problems
              .filter((p) => p.inputFile)
              .map((p) => [p.problemId, p.inputFile as string]),
          ),
          problemOutputFiles: Object.fromEntries(
            contest.problems
              .filter((p) => p.outputFile)
              .map((p) => [p.problemId, p.outputFile as string]),
          ),
        }}
        specialCards={specialCards}
      />
    </div>
  );
}
