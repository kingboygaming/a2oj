import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Pencil } from "lucide-react";
import { notFound, redirect } from "next/navigation";
import { ContributeForm } from "@/components/ContributeForm";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Chỉnh sửa bài tập · A2OJ",
  description: "Cập nhật nội dung, giới hạn và test case của bài tập.",
};

export default async function EditContributedProblemPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const { slug } = await params;
  const problem = await prisma.problem.findUnique({
    where: { slug },
    include: { testCases: { orderBy: { order: "asc" } }, tags: true },
  });

  if (!problem) notFound();

  const canEdit =
    user.role === "ADMIN" ||
    (!problem.published && problem.authorId === user.id);

  if (!canEdit) {
    notFound();
  }
  const specialCards = await prisma.gachaCard.findMany({
    where: { specialOnly: true, category: "DISPLAY" },
    orderBy: { name: "asc" },
    select: { id: true, name: true, rarity: true },
  });

  return (
    <div className="ds-page max-w-3xl">
      <header className="ds-page-header">
        <div>
          <Link
            href={`/problems/${problem.slug}`}
            className="mb-3 inline-flex items-center gap-1.5 text-[var(--ds-small)] text-[var(--ds-muted)] hover:text-[var(--ds-accent)] hover:underline"
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            Quay lại bài tập
          </Link>
          <p className="ds-eyebrow">Kho đề · Đóng góp</p>
          <h1 className="flex items-center gap-2">
            <Pencil className="size-5 text-[var(--ds-accent)]" aria-hidden="true" />
            {problem.published ? "Chỉnh sửa bài tập" : "Chỉnh sửa bài đóng góp"}
          </h1>
          <p className="ds-page-subtitle">
            {problem.published
              ? "Cập nhật nội dung, giới hạn và test case cho bài tập."
              : "Cập nhật nội dung, giới hạn và test case cho bài tập đang chờ duyệt."}
          </p>
        </div>
      </header>

      <ContributeForm
        problem={{
          id: problem.id,
          slug: problem.slug,
          title: problem.title,
          statement: problem.statement,
          difficulty: problem.difficulty,
          tags: problem.tags,
          timeLimitMs: problem.timeLimitMs,
          memoryLimitMb: problem.memoryLimitMb,
          judgeType: problem.judgeType,
          scoringMode: problem.scoringMode,
          gachaAcRewardMin: problem.gachaAcRewardMin,
          gachaAcRewardMax: problem.gachaAcRewardMax,
          gachaPacRewardMin: problem.gachaPacRewardMin,
          gachaPacRewardMax: problem.gachaPacRewardMax,
          specialGachaCardId: problem.specialGachaCardId,
          specialGachaDropRate: problem.specialGachaDropRate,
          heuristicTolerancePercent: problem.heuristicTolerancePercent,
          achievementBadgeTitle: problem.achievementBadgeTitle,
          achievementBadgeDescription: problem.achievementBadgeDescription,
          achievementScoreThreshold: problem.achievementScoreThreshold,
          ioMode: problem.ioMode,
          inputFile: problem.inputFile,
          outputFile: problem.outputFile,
          statementPdfPath: problem.statementPdfPath,
          testCases: problem.testCases.map(({ input, output, isSample, points }) => ({
            input,
            output,
            isSample,
            points,
          })),
        }}
        specialCards={specialCards}
        returnUrl={`/problems/${problem.slug}`}
      />
    </div>
  );
}
