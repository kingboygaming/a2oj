import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Trophy } from "lucide-react";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ContestNavigation } from "@/components/ContestNavigation";
import { getRankColorClasses } from "@/lib/ranks";
import { calculateContestStandings } from "@/lib/contest-standings";
import { getContestScoringProblems } from "@/lib/scoring";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Bảng xếp hạng kỳ thi · A2OJ",
  description: "Kết quả và thứ hạng của các thí sinh trong kỳ thi.",
};

function getInitials(name: string) {
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export default async function LeaderboardPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const contest = await prisma.contest.findFirst({
    where: { OR: [{ slug: id }, { id }] },
    include: {
      problems: {
        orderBy: { letter: "asc" },
        include: {
          problem: {
            select: {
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

  const subs = await prisma.submission.findMany({
    where: { contestId: contest.id },
    orderBy: [{ createdAt: "asc" }, { id: "asc" }],
    include: { user: { select: { id: true, displayName: true, username: true, avatarMimeType: true } } },
  });

  const scoringMode = contest.scoringMode === "VNOI" ? "VNOI" : "ICPC";
  const rows = calculateContestStandings(
    {
      startAt: contest.startAt,
      scoringMode,
      problems: getContestScoringProblems(contest.problems, contest.testLimit),
    },
    subs,
  ).map((row) => ({
    ...row,
    name: row.user?.displayName ?? row.userId,
    username: row.user?.username ?? "",
    hasAvatar: Boolean(row.user?.avatarMimeType),
  }));
  const rankColors = await getRankColorClasses(rows.map((row) => row.userId));

  return (
    <div className="ds-page">
      <div className="ds-problem-top">
        <Link href={`/contests/${contest.slug}`} className="ds-btn ds-btn-ghost ds-btn-sm">
          <ArrowLeft aria-hidden="true" />
          {contest.title}
        </Link>
        <span className="ds-chapter-position">
          {scoringMode === "VNOI" ? "Xếp theo tổng điểm" : "Xếp theo AC và penalty"}
        </span>
      </div>

      <header className="ds-chapter">
        <div>
          <p className="ds-chapter-mark">
            <strong>Chương 03</strong>
            <span aria-hidden="true">/</span>
            <span>Bảng xếp hạng</span>
          </p>
          <h1>{contest.title}</h1>
          <p className="ds-chapter-sub">
            {scoringMode === "VNOI"
              ? "Xếp theo tổng điểm cao nhất; nếu bằng điểm, ưu tiên người đạt điểm đó sớm hơn."
              : "Xếp theo số bài AC, sau đó là penalty."}
          </p>
        </div>
        <div className="ds-chapter-aside">
          <span className="ds-stamp ds-stamp-accent">
            <Trophy aria-hidden="true" className="size-3" />
            {rows.length} thí sinh
          </span>
          <span className="ds-chapter-position">{contest.problems.length} bài thi</span>
        </div>
      </header>

      <ContestNavigation slug={contest.slug} active="standings" />

      <section className="ds-index-section" aria-labelledby="contest-standings-heading">
        <div className="ds-section-head">
          <div>
            <p className="ds-eyebrow">Kết quả</p>
            <h2 id="contest-standings-heading">Bảng xếp hạng</h2>
          </div>
          <span className="ds-section-index">
            {scoringMode === "VNOI" ? "Điểm từng test" : "ACM · AC + penalty"}
          </span>
        </div>

        <div
          className="ds-ledger-wrap"
          tabIndex={0}
          role="region"
          aria-label="Bảng xếp hạng kỳ thi có thể cuộn ngang"
        >
          <table className="ds-ledger ds-ledger-standings">
            <thead>
              <tr>
                <th scope="col" className="ord">Hạng</th>
                <th scope="col">Thí sinh</th>
                {contest.problems.map((p) => (
                  <th key={p.problemId} scope="col" className="ds-standings-problem">
                    {p.letter}
                  </th>
                ))}
                {scoringMode === "VNOI" ? (
                  <th scope="col" className="num">Tổng điểm</th>
                ) : (
                  <>
                    <th scope="col" className="num">AC</th>
                    <th scope="col" className="num">Penalty</th>
                  </>
                )}
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 && (
                <tr>
                  <td colSpan={contest.problems.length + (scoringMode === "VNOI" ? 3 : 4)}>
                    <div className="ds-empty">
                      <span className="ds-empty-mark" aria-hidden="true"><Trophy /></span>
                      <p>Chưa có bài nộp trong contest.</p>
                    </div>
                  </td>
                </tr>
              )}
              {rows.map((row, i) => {
                const rank = i + 1;
                return (
                  <tr key={row.userId}>
                    <td className={i < 3 ? "ord ord-top" : "ord"}>
                      {String(rank).padStart(2, "0")}
                    </td>
                    <td>
                      <div className="ds-standings-person">
                        {row.hasAvatar ? (
                          <img
                            src={`/api/users/${encodeURIComponent(row.username)}/avatar`}
                            alt=""
                            className="size-8 shrink-0 border border-[var(--ds-border)] object-cover"
                          />
                        ) : (
                          <span className="ds-standings-initials">
                            {getInitials(row.name)}
                          </span>
                        )}
                        <div className="min-w-0">
                          <Link
                            href={`/users/${encodeURIComponent(row.username)}`}
                            className={`ds-ledger-title ${rankColors[row.userId] ?? ""}`}
                          >
                            {row.name}
                          </Link>
                          <span className="ds-ledger-slug">@{row.username}</span>
                        </div>
                      </div>
                    </td>

                    {contest.problems.map((p) => {
                      const cell = row.cells[p.problemId];
                      if (!cell) {
                        return (
                          <td key={p.problemId} className="ds-standings-problem ds-muted">
                            –
                          </td>
                        );
                      }
                      if (scoringMode === "VNOI") {
                        return (
                          <td key={p.problemId} className="ds-standings-problem">
                            <span className="ds-ledger-score">
                              {cell.score}
                              <span>/{cell.maxScore}</span>
                            </span>
                          </td>
                        );
                      }
                      return cell.accepted ? (
                        <td key={p.problemId} className="ds-standings-problem">
                          <span className="ds-ledger-mark ds-ledger-mark-ok">+{cell.attempts}</span>
                        </td>
                      ) : (
                        <td key={p.problemId} className="ds-standings-problem">
                          <span className="ds-ledger-mark ds-ledger-mark-bad">-{cell.attempts}</span>
                        </td>
                      );
                    })}

                    {scoringMode === "VNOI" ? (
                      <td className="num font-semibold text-[var(--ds-text-strong)]">
                        {row.totalScore}
                      </td>
                    ) : (
                      <>
                        <td className="num font-semibold text-[var(--ds-success)]">
                          {row.solved}
                        </td>
                        <td className="num text-[var(--ds-muted)]">{row.penalty}</td>
                      </>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="ds-ledger-foot ds-ledger-foot-row">
          <span>
            {scoringMode === "VNOI"
              ? "Điểm mỗi bài là tổng điểm các test; bằng điểm xét thời điểm đạt."
              : "+n là số lần nộp trước AC; -n là số lần nộp chưa AC."}
          </span>
          <span className="ds-mono">{rows.length} thí sinh</span>
        </div>
      </section>
    </div>
  );
}
