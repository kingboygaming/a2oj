import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft, ChevronRight, ClipboardList } from "lucide-react";
import { notFound } from "next/navigation";
import { ContestNavigation } from "@/components/ContestNavigation";
import { VerdictBadge } from "@/components/VerdictBadge";
import { prisma } from "@/lib/prisma";
import { getContestScoringProblems, getVnoiProblemScore } from "@/lib/scoring";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Bài nộp kỳ thi · A2OJ",
  description: "Lịch sử bài nộp và kết quả chấm trong kỳ thi.",
};

const PAGE_SIZE = 50;

export default async function ContestSubmissionsPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ page?: string }>;
}) {
  const [{ id }, { page: pageParam }] = await Promise.all([params, searchParams]);
  const contest = await prisma.contest.findFirst({
    where: { OR: [{ slug: id }, { id }] },
    include: {
      problems: {
        select: {
          problemId: true,
          letter: true,
          customTitle: true,
          judgeType: true,
          points: true,
          scoringMode: true,
          problem: {
            select: {
              slug: true,
              title: true,
              judgeType: true,
              scoringMode: true,
              testCases: {
                orderBy: { order: "asc" },
                select: { points: true },
              },
            },
          },
        },
      },
    },
  });
  if (!contest) notFound();

  const total = await prisma.submission.count({ where: { contestId: contest.id } });
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const parsedPage = Number(pageParam ?? "1");
  const page = Number.isSafeInteger(parsedPage) && parsedPage > 0
    ? Math.min(parsedPage, totalPages)
    : 1;
  const submissions = await prisma.submission.findMany({
    where: { contestId: contest.id },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    skip: (page - 1) * PAGE_SIZE,
    take: PAGE_SIZE,
    include: {
      user: { select: { username: true, displayName: true } },
      problem: {
        select: { slug: true, title: true, judgeType: true },
      },
    },
  });
  const contestProblems = new Map(contest.problems.map((item) => [item.problemId, item]));
  const scoreConfigs = new Map(
    getContestScoringProblems(contest.problems, contest.testLimit).map((item) => [
      item.problemId,
      item,
    ]),
  );

  return (
    <div className="ds-page">
      <header className="ds-page-header">
        <div>
          <p className="ds-eyebrow">Contest</p>
          <h1>{contest.title}</h1>
          <p className="ds-page-subtitle">Lịch sử bài nộp · {total} lượt nộp</p>
        </div>
      </header>
      <ContestNavigation slug={contest.slug} active="submissions" />

      <section className="ds-panel">
        <div className="ds-panel-header">
          <h2 className="flex items-center gap-2">
            <ClipboardList className="size-4 text-[var(--ds-accent)]" aria-hidden="true" />
            Lịch sử bài nộp
          </h2>
          <span className="ds-badge">Trang {page}/{totalPages}</span>
        </div>
        <div className="ds-table-wrap" tabIndex={0} role="region" aria-label="Bảng có thể cuộn ngang">
          <table className="ds-table">
            <thead>
              <tr>
                <th scope="col">Thời gian</th>
                <th scope="col">Thí sinh</th>
                <th scope="col">Bài</th>
                <th scope="col">Ngôn ngữ</th>
                <th scope="col">Kết quả</th>
                <th scope="col" className="num">Điểm</th>
                <th scope="col" className="num">Thời gian chạy</th>
              </tr>
            </thead>
            <tbody>
              {submissions.length === 0 ? (
                <tr>
                  <td colSpan={7}>
                    <div className="ds-empty">
                      <span className="ds-empty-mark" aria-hidden="true"><ClipboardList /></span>
                      <p>Chưa có bài nộp trong contest.</p>
                    </div>
                  </td>
                </tr>
              ) : submissions.map((submission) => {
                const contestProblem = contestProblems.get(submission.problemId);
                const scoreConfig = scoreConfigs.get(submission.problemId);
                const displayScore =
                  contest.scoringMode === "VNOI" && scoreConfig
                    ? `${getVnoiProblemScore(submission.score, scoreConfig.maxTestPoints, scoreConfig.points)}/${scoreConfig.points}`
                    : (contestProblem?.judgeType ?? submission.problem.judgeType) === "HEURISTIC"
                      ? submission.score
                      : "—";
                return (
                  <tr key={submission.id}>
                    <td className="ds-mono whitespace-nowrap text-[var(--ds-small)] text-[var(--ds-muted)]">
                      {submission.createdAt.toLocaleString("vi-VN")}
                    </td>
                    <td className="whitespace-nowrap">
                      <Link
                        href={`/users/${encodeURIComponent(submission.user.username)}`}
                        className="hover:text-[var(--ds-accent)] hover:underline"
                      >
                        {submission.user.displayName}
                      </Link>
                    </td>
                    <td>
                      <Link
                        href={`/problems/${submission.problem.slug}`}
                        className="font-medium text-[var(--ds-accent)] hover:underline"
                      >
                        {contestProblem?.letter}. {contestProblem?.customTitle || submission.problem.title}
                      </Link>
                    </td>
                    <td className="whitespace-nowrap ds-muted">
                      {submission.language === "CPP" ? "C++17" : "Python 3"}
                    </td>
                    <td>
                      <Link href={`/submissions/${submission.id}`} aria-label={`Xem chi tiết bài nộp của ${submission.user.displayName}`}>
                        <VerdictBadge verdict={submission.verdict} />
                      </Link>
                    </td>
                    <td className="num">{displayScore}</td>
                    <td className="num">{submission.timeMs === null ? "—" : `${submission.timeMs} ms`}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {totalPages > 1 && (
          <nav className="ds-panel-footer flex items-center justify-between gap-3" aria-label="Phân trang bài nộp contest">
            {page > 1 ? (
              <Link href={`?page=${page - 1}`} className="ds-btn ds-btn-sm">
                <ChevronLeft aria-hidden="true" />
                Trang trước
              </Link>
            ) : <span />}
            <span className="ds-muted ds-mono">{page}/{totalPages}</span>
            {page < totalPages ? (
              <Link href={`?page=${page + 1}`} className="ds-btn ds-btn-sm">
                Trang sau
                <ChevronRight aria-hidden="true" />
              </Link>
            ) : <span />}
          </nav>
        )}
      </section>
    </div>
  );
}
