import type { Metadata } from "next";
import Link from "next/link";
import {
  Check,
  ClipboardList,
  Clock3,
  Crosshair,
  FileText,
  FolderOpen,
  Info,
  LockKeyhole,
  Terminal,
} from "lucide-react";
import { notFound } from "next/navigation";
import { ContestNavigation } from "@/components/ContestNavigation";
import { DifficultyBadge } from "@/components/Badge";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PublishContestProblemButton } from "@/components/PublishContestProblemButton";
import { ContestPasswordForm } from "@/components/ContestPasswordForm";
import { hasContestAccess } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Đề bài kỳ thi · A2OJ",
  description: "Danh sách bài tập trong kỳ thi và trạng thái giải của bạn.",
};

export default async function ContestProblemsPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ practice?: string }>;
}) {
  const [{ id }, { practice: practiceParam }, user] = await Promise.all([params, searchParams, getCurrentUser()]);
  const practice = practiceParam === "1";
  const contest = await prisma.contest.findFirst({
    where: { OR: [{ slug: id }, { id }] },
    include: {
      problems: {
        include: {
          problem: {
            select: {
              id: true,
              slug: true,
              title: true,
              difficulty: true,
              judgeType: true,
              ioMode: true,
              inputFile: true,
              outputFile: true,
              contestOnly: true,
            },
          },
        },
        orderBy: { letter: "asc" },
      },
    },
  });
  if (!contest) notFound();
  if (practice && contest.endAt > new Date()) notFound();

  const isOrganizer = user?.role === "ADMIN" || user?.id === contest.authorId;
  const passwordUnlocked = isOrganizer || await hasContestAccess(contest.id, contest.passwordHash);
  const beforeStart = !practice && new Date() < contest.startAt;

  if ((!passwordUnlocked || beforeStart) && !isOrganizer) {
    return (
      <div className="ds-page">
        <header className="ds-page-header">
          <div>
            <p className="ds-eyebrow">Contest</p>
            <h1>{contest.title}</h1>
            <p className="ds-page-subtitle">Đề bài</p>
          </div>
        </header>
        <ContestNavigation slug={contest.slug} active="problems" practice={practice} />
        <section className="ds-panel">
          <div className="ds-panel-header">
            <h2 className="flex items-center gap-2">
              {contest.passwordHash && !passwordUnlocked
                ? <LockKeyhole className="size-4 text-[var(--ds-accent)]" aria-hidden="true" />
                : <Clock3 className="size-4 text-[var(--ds-accent)]" aria-hidden="true" />}
              Đề bài chưa mở
            </h2>
          </div>
          <div className="ds-panel-body ds-stack">
            {beforeStart && (
              <p className="text-[var(--ds-small)] text-[var(--ds-muted)]">
                Đề bài sẽ mở lúc {contest.startAt.toLocaleString("vi-VN")}.
              </p>
            )}
            {contest.passwordHash && !passwordUnlocked && <ContestPasswordForm contestId={contest.id} />}
          </div>
        </section>
      </div>
    );
  }

  const acceptedProblemIds = user
    ? new Set(
        (
          await prisma.submission.findMany({
            where: { userId: user.id, contestId: contest.id, verdict: "AC" },
            select: { problemId: true },
          })
        ).map((submission) => submission.problemId),
      )
    : new Set<string>();

  return (
    <div className="ds-page">
      <header className="ds-page-header">
        <div>
          <p className="ds-eyebrow">Contest</p>
          <h1>{contest.title}</h1>
          <p className="ds-page-subtitle">
            Đề bài · {contest.problems.length} bài · {practice ? "Practice" : "Contest"}
          </p>
        </div>
      </header>
      <ContestNavigation slug={contest.slug} active="problems" practice={practice} />

      {practice && (
        <p
          role="status"
          className="ds-panel flex items-start gap-2.5 border-l-2 border-l-[color:var(--ds-accent)] p-3 text-[var(--ds-small)] text-[var(--ds-accent)]"
        >
          <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          Chế độ Practice · bài nộp được chấm độc lập, không ảnh hưởng bảng xếp hạng.
        </p>
      )}

      {((user && !practice) || (user?.role === "ADMIN" && contest.endAt <= new Date())) && (
        <div className="ds-toolbar text-[var(--ds-small)] text-[var(--ds-muted)]">
          {user && !practice && (
            <span className="inline-flex items-center gap-1.5">
              <Check className="size-3.5 text-[var(--ds-success)]" aria-hidden="true" />
              Đã AC {acceptedProblemIds.size}/{contest.problems.length} bài trong contest này.
            </span>
          )}
          {user?.role === "ADMIN" && contest.endAt <= new Date() && (
            <span>
              Contest đã kết thúc. Có thể đưa từng bài vào kho đề công khai bên dưới.
            </span>
          )}
        </div>
      )}

      <section className="ds-panel">
        <div className="ds-panel-header">
          <h2 className="flex items-center gap-2">
            <ClipboardList className="size-4 text-[var(--ds-accent)]" aria-hidden="true" />
            Danh sách bài
          </h2>
          <span className="ds-badge">{contest.problems.length} bài</span>
        </div>
        <div className="ds-table-wrap" tabIndex={0} role="region" aria-label="Bảng có thể cuộn ngang">
          <table className="ds-table">
            <thead>
              <tr>
                <th scope="col">#</th>
                <th scope="col">Bài</th>
                <th scope="col">Độ khó</th>
                <th scope="col" className="num">Điểm</th>
                {user && !practice && <th scope="col">Trạng thái</th>}
              </tr>
            </thead>
            <tbody>
              {contest.problems.map((contestProblem) => {
                const accepted = acceptedProblemIds.has(contestProblem.problem.id);
                const displayName = contestProblem.customTitle || contestProblem.problem.title;
                const effectiveJudgeType =
                  contestProblem.judgeType || contestProblem.problem.judgeType || "STANDARD";
                const effectiveIoMode =
                  contestProblem.ioMode || contestProblem.problem.ioMode || "STDIO";
                const effectiveInputFile =
                  effectiveIoMode === "FILE"
                    ? contestProblem.inputFile ||
                      contestProblem.problem.inputFile ||
                      `${contestProblem.problem.slug.toUpperCase()}.INP`
                    : null;
                const effectiveOutputFile =
                  effectiveIoMode === "FILE"
                    ? contestProblem.outputFile ||
                      contestProblem.problem.outputFile ||
                      `${contestProblem.problem.slug.toUpperCase()}.OUT`
                    : null;
                return (
                  <tr key={contestProblem.problemId}>
                    <td className="ds-mono font-semibold">{contestProblem.letter}</td>
                    <td>
                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          href={`/problems/${contestProblem.problem.slug}?contest=${contest.id}${practice ? "&practice=1" : ""}`}
                          className="font-medium text-[var(--ds-accent)] hover:underline"
                        >
                          <FileText className="mr-1 inline size-3.5 align-[-2px]" aria-hidden="true" />
                          {displayName}
                        </Link>
                        {effectiveIoMode === "FILE" ? (
                          <span className="ds-badge ds-badge-sm ds-mono" title="File IO">
                            <FolderOpen className="size-3.5" aria-hidden="true" />
                            {effectiveInputFile} / {effectiveOutputFile}
                          </span>
                        ) : (
                          <span className="ds-badge ds-badge-sm ds-mono">
                            <Terminal className="size-3.5" aria-hidden="true" />
                            stdin/stdout
                          </span>
                        )}
                        {effectiveJudgeType === "HEURISTIC" && (
                          <span className="ds-badge ds-badge-sm ds-badge-info">
                            <Crosshair className="size-3.5" aria-hidden="true" />
                            Heuristic
                          </span>
                        )}
                        {user?.role === "ADMIN" && contest.endAt <= new Date() && contestProblem.problem.contestOnly && (
                          <PublishContestProblemButton
                            contestId={contest.id}
                            problemId={contestProblem.problem.id}
                          />
                        )}
                      </div>
                    </td>
                    <td><DifficultyBadge difficulty={contestProblem.problem.difficulty as "EASY" | "MEDIUM" | "HARD"} /></td>
                    <td className="num">{contestProblem.points}</td>
                    {user && !practice && (
                      <td>
                        {accepted ? (
                          <span className="ds-badge ds-badge-success">
                            <Check className="size-3.5" aria-hidden="true" />
                            AC
                          </span>
                        ) : (
                          <span className="ds-badge">Chưa AC</span>
                        )}
                      </td>
                    )}
                  </tr>
                );
              })}
              {contest.problems.length === 0 && (
                <tr>
                  <td colSpan={user && !practice ? 5 : 4}>
                    <div className="ds-empty">
                      <span className="ds-empty-mark" aria-hidden="true"><ClipboardList /></span>
                      <p>Contest chưa có đề bài.</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

