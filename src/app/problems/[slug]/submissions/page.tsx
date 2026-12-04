import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ListFilter } from "lucide-react";
import { notFound } from "next/navigation";
import { ProblemSubmissionsList } from "@/components/ProblemSubmissionsList";
import { getCurrentUser } from "@/lib/auth";
import { getProblemSubmissionPage } from "@/lib/problem-submissions";
import { prisma } from "@/lib/prisma";
import { getRankColorClasses } from "@/lib/ranks";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Danh sách bài nộp · A2OJ",
  description: "Các lượt nộp của một bài tập và trạng thái chấm điểm.",
};

export default async function ProblemSubmissionsPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string; contest?: string }>;
}) {
  const [{ slug }, { page: pageParam, contest: contestParam }, user] = await Promise.all([
    params,
    searchParams,
    getCurrentUser(),
  ]);
  const problem = await prisma.problem.findUnique({
    where: { slug },
    select: {
      id: true,
      slug: true,
      title: true,
      published: true,
      contestOnly: true,
      authorId: true,
      scoringMode: true,
      judgeType: true,
    },
  });
  if (!problem) notFound();

  const contestContext = contestParam
    ? await prisma.contest.findFirst({
        where: {
          OR: [{ id: contestParam }, { slug: contestParam }],
          problems: { some: { problemId: problem.id } },
        },
        select: {
          id: true,
          scoringMode: true,
          problems: {
            where: { problemId: problem.id },
            select: { judgeType: true },
          },
        },
      })
    : null;
  if (contestParam && !contestContext) notFound();

  const staff = user?.role === "TEACHER" || user?.role === "ADMIN";
  if (
    (problem.contestOnly && !staff && !contestContext) ||
    (!problem.published && !staff && user?.id !== problem.authorId)
  ) {
    notFound();
  }

  const requestedPage = Number(pageParam ?? "1");
  const { items, total, page, totalPages } = await getProblemSubmissionPage(
    problem.id,
    requestedPage,
    undefined,
    contestContext?.id ?? null,
  );
  const rankColors = await getRankColorClasses(items.map((item) => item.user.id));

  return (
    <div className="ds-page">
      <header className="ds-page-header">
        <div>
          <Link
            href={`/problems/${problem.slug}${contestParam ? `?contest=${contestParam}` : ""}`}
            className="mb-3 inline-flex items-center gap-1.5 text-[var(--ds-small)] text-[var(--ds-muted)] hover:text-[var(--ds-accent)] hover:underline"
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            {problem.title}
          </Link>
          <p className="ds-eyebrow ds-mono">{problem.slug}</p>
          <h1 className="flex items-center gap-2">
            <ListFilter className="size-5 text-[var(--ds-accent)]" aria-hidden="true" />
            Danh sách bài nộp
          </h1>
          <p className="ds-page-subtitle">
            {total} bài nộp{contestContext ? " trong contest" : " ngoài contest"} · trang {page}/{totalPages}. Mã nguồn chỉ hiển thị với
            chủ bài nộp và giáo viên/quản trị viên.
          </p>
        </div>
      </header>

      <ProblemSubmissionsList
        submissions={items}
        rankColors={rankColors}
        problemSlug={problem.slug}
        currentPage={page}
        totalPages={totalPages}
        contestSlug={contestParam}
        showScores={
          contestContext?.scoringMode === "VNOI" ||
          (contestContext?.problems[0]?.judgeType ?? problem.judgeType) === "HEURISTIC" ||
          (!contestContext && problem.scoringMode === "VNOI")
        }
      />
    </div>
  );
}
