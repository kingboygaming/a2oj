import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Clock3, Code2, Eye, FileCode2, UserRound } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { VerdictBadge } from "@/components/VerdictBadge";
import { SubmissionTestResults } from "@/components/SubmissionTestResults";
import { SubmissionStatusRefresh } from "@/components/SubmissionStatusRefresh";
import { getRankColorClasses } from "@/lib/ranks";
import { getTotalTestPoints, getVnoiProblemScore } from "@/lib/scoring";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Chi tiết bài nộp · A2OJ",
  description: "Kết quả chấm và thông tin chi tiết của một bài nộp.",
};

export default async function SubmissionPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getCurrentUser();
  const { id } = await params;
  const sub = await prisma.submission.findUnique({
    where: { id },
    include: {
      problem: {
        select: {
          slug: true,
          title: true,
          published: true,
          authorId: true,
          scoringMode: true,
          judgeType: true,
          testCases: {
            orderBy: { order: "asc" },
            select: { isSample: true, points: true },
          },
        },
      },
      contest: { select: { scoringMode: true, testLimit: true } },
      user: { select: { id: true, displayName: true } },
    },
  });
  if (!sub) notFound();
  const rankColors = await getRankColorClasses([sub.user.id]);
  const staff = user?.role === "TEACHER" || user?.role === "ADMIN";
  const canViewPrivateDetails = staff || user?.id === sub.userId;
  const showScore =
    (sub.contest?.scoringMode ?? sub.problem.scoringMode) === "VNOI" ||
    sub.problem.judgeType === "HEURISTIC";
  const contestProblem =
    sub.contest?.scoringMode === "VNOI" && sub.contestId
      ? await prisma.contestProblem.findUnique({
          where: {
            contestId_problemId: {
              contestId: sub.contestId,
              problemId: sub.problemId,
            },
          },
          select: { points: true },
        })
      : null;
  const scoreText =
    sub.contest?.scoringMode === "VNOI" && contestProblem
      ? `${getVnoiProblemScore(
          sub.score,
          getTotalTestPoints(sub.problem.testCases, sub.contest.testLimit),
          contestProblem.points,
        )}/${contestProblem.points} điểm`
      : `${sub.score} điểm`;
  if (!sub.problem.published && !staff && user?.id !== sub.userId && user?.id !== sub.problem.authorId) {
    notFound();
  }

  return (
    <div className="ds-page max-w-3xl">
      <header className="ds-page-header">
        <div>
          <Link
            href={`/problems/${sub.problem.slug}`}
            className="mb-3 inline-flex items-center gap-1.5 text-[var(--ds-small)] text-[var(--ds-muted)] hover:text-[var(--ds-accent)] hover:underline"
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            {sub.problem.title}
          </Link>
          <p className="ds-eyebrow">Bài nộp</p>
          <h1 className="flex items-center gap-2">
            <FileCode2 className="size-5 text-[var(--ds-accent)]" aria-hidden="true" />
            Chi tiết bài nộp
          </h1>
          <p className="ds-page-subtitle">Kết quả chấm và thông tin kỹ thuật của lượt nộp.</p>
        </div>
      </header>

      <section className="ds-panel">
        <div className="ds-panel-header">
          <VerdictBadge verdict={sub.verdict} />
          <SubmissionStatusRefresh verdict={sub.verdict} />
        </div>
        <div className="ds-panel-body ds-toolbar text-[var(--ds-small)]">
          <span className="inline-flex items-center gap-1.5 ds-muted">
            <Code2 className="size-3.5" aria-hidden="true" />
            {sub.language === "CPP" ? "C++17" : "Python 3"}
          </span>
          {showScore && (
            <span className="ds-badge ds-badge-accent">{scoreText}</span>
          )}
          <span className="inline-flex items-center gap-1.5 ds-muted ds-mono">
            <Clock3 className="size-3.5" aria-hidden="true" />
            {sub.timeMs ?? 0} ms
          </span>
          <span className={`inline-flex items-center gap-1.5 ${rankColors[sub.user.id] ?? "text-[var(--ds-text)]"}`}>
            <UserRound className="size-3.5" aria-hidden="true" />
            {sub.user.displayName}
          </span>
        </div>
      </section>

      {canViewPrivateDetails ? (
        <>
          {sub.verdict !== "QUEUED" && sub.verdict !== "RUNNING" && (
            <SubmissionTestResults
              log={sub.log}
              currentTestCount={
                sub.problem.testCases.filter((test) => !test.isSample).length ||
                sub.problem.testCases.length
              }
            />
          )}
          <section className="ds-panel">
            <div className="ds-panel-header">
              <h2 className="flex items-center gap-2">
                <Code2 className="size-4 text-[var(--ds-accent)]" aria-hidden="true" />
                Mã nguồn
              </h2>
            </div>
            <pre className="overflow-auto bg-[var(--ds-bg)] p-4 font-mono text-xs leading-relaxed text-[var(--ds-text)]">
              {sub.source}
            </pre>
          </section>
        </>
      ) : (
        <section className="ds-panel ds-empty">
          <span className="ds-empty-mark" aria-hidden="true"><Eye /></span>
          <h3>Thông tin công khai</h3>
          <p>
            Đây là thông tin công khai của bài nộp. Kết quả từng test và mã nguồn
            chỉ chủ bài nộp, giáo viên hoặc quản trị viên mới xem được.
          </p>
        </section>
      )}
    </div>
  );
}
