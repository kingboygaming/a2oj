import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, FileCode } from "lucide-react";
import { ContributeForm } from "@/components/ContributeForm";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Chỉnh sửa bài tập | A2OJ",
  description: "Cập nhật nội dung, giới hạn và test case của một đề bài A2OJ.",
};

export default async function EditProblemPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ contest?: string }>;
}) {
  const user = await getCurrentUser();
  const [{ id }, { contest }] = await Promise.all([params, searchParams]);
  const problem = await prisma.problem.findUnique({
    where: { id },
    include: { testCases: { orderBy: { order: "asc" } }, tags: true },
  });
  if (!problem) notFound();

  if (user?.role !== "ADMIN") {
    if (user && problem.authorId === user.id && !problem.published) {
      redirect(`/problems/${problem.slug}/edit`);
    }
    notFound();
  }

  const contestContext = contest ? await prisma.contest.findFirst({
    where: {
      OR: [{ id: contest }, { slug: contest }],
      problems: { some: { problemId: problem.id } },
    },
    select: { id: true, slug: true, title: true },
  }) : null;
  const returnUrl = contestContext
    ? `/problems/${problem.slug}?contest=${encodeURIComponent(contestContext.id)}`
    : "/admin/problems";

  return (
    <div className="ds-page max-w-3xl">
      <header className="ds-page-header">
        <div>
          <p className="ds-eyebrow">Quản trị nội dung</p>
          <h1>Chỉnh sửa bài tập</h1>
          <p className="ds-page-subtitle">
            Cập nhật nội dung, giới hạn và test case. Trạng thái xuất bản của đề sẽ được giữ nguyên.
          </p>
        </div>
        <Link href={returnUrl} className="ds-btn ds-btn-ghost">
          <ArrowLeft aria-hidden="true" />
          {contestContext ? `Quay lại ${contestContext.title}` : "Quay lại danh sách bài tập"}
        </Link>
      </header>
      <section aria-label="Nội dung đề bài" className="ds-panel">
        <div className="ds-panel-header">
          <h2>{problem.title}</h2>
          <span className="ds-badge ds-badge-accent">
            <FileCode aria-hidden="true" className="h-3.5 w-3.5" />
            {problem.slug}
          </span>
        </div>
        <div className="ds-panel-body">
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
              interactorSource: problem.interactorSource,
              scoringMode: problem.scoringMode,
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
            returnUrl={returnUrl}
          />
        </div>
      </section>
    </div>
  );
}
