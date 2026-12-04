import Link from "next/link";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { ChevronLeft, ChevronRight, Search, Trophy, X } from "lucide-react";
import { getGlobalAcmLeaderboard } from "@/lib/global-leaderboard";
import { prisma } from "@/lib/prisma";
import { EmptyState } from "@/components/EmptyState";
import { getRankColorClasses } from "@/lib/ranks";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Bảng xếp hạng — A2OJ",
  description: "Bảng xếp hạng ACM toàn hệ thống A2OJ — xếp theo số bài AC và penalty.",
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
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  const { q = "", page: pageStr = "1" } = await searchParams;
  const PAGE_SIZE = 25;
  const page = Math.max(1, Number(pageStr) || 1);

  const [standings, totalProblems, totalSubmissions] = await Promise.all([
    getGlobalAcmLeaderboard(),
    prisma.problem.count({ where: { published: true, contestOnly: false } }),
    prisma.submission.count({ where: { verdict: "AC", contestId: null } }),
  ]);
  const rankColors = await getRankColorClasses(
    standings.map((standing) => standing.userId),
  );

  // Filter by search query
  const query = q.trim().toLowerCase();
  const filtered = query
    ? standings.filter(
        (s) =>
          s.username.toLowerCase().includes(query) ||
          s.displayName.toLowerCase().includes(query),
      )
    : standings;

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const slice = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  const podiumStandings = standings
    .slice(0, 3)
    .map((standing) => ({ ...standing, rankColorClass: rankColors[standing.userId] }));

  // Compute global rank (position in original full standings, unfiltered)
  const rankMap = new Map(standings.map((s, i) => [s.userId, i + 1]));

  // Stats
  const maxSolved = standings[0]?.solved ?? 0;

  function buildHref(p: number, newQ?: string) {
    const params = new URLSearchParams();
    const qVal = newQ !== undefined ? newQ : q;
    if (qVal) params.set("q", qVal);
    if (p > 1) params.set("page", String(p));
    const qs = params.toString();
    return `/leaderboard${qs ? `?${qs}` : ""}`;
  }

  return (
    <div className="ds-page">
      <header className="ds-chapter">
        <div>
          <p className="ds-chapter-mark">
            <strong>Chương 05</strong>
            <span aria-hidden="true">/</span>
            <span>Bảng xếp hạng</span>
          </p>
          <h1>Bảng xếp hạng ACM</h1>
          <p className="ds-chapter-sub">
            Xếp theo số bài AC giảm dần, sau đó là penalty tăng dần. Mỗi đề chỉ tính lần
            AC đầu tiên; mỗi lần nộp sai trước AC cộng 20 phút.
          </p>
        </div>
        <div className="ds-chapter-aside">
          <span className="ds-stamp ds-stamp-accent">
            <Trophy aria-hidden="true" className="size-3" />
            {standings.length.toLocaleString("vi-VN")} thí sinh
          </span>
          <span className="ds-chapter-position">
            {totalSubmissions.toLocaleString("vi-VN")} bài AC · {totalProblems.toLocaleString("vi-VN")} đề
          </span>
        </div>
      </header>

      <section className="ds-figures" aria-label="Thống kê bảng xếp hạng">
        <div className="ds-figure">
          <span className="ds-figure-label">Thí sinh</span>
          <span className="ds-figure-value">{standings.length.toLocaleString("vi-VN")}</span>
          <span className="ds-figure-meta">Có mặt trên bảng ACM</span>
        </div>
        <div className="ds-figure">
          <span className="ds-figure-label">Bài AC</span>
          <span className="ds-figure-value">{totalSubmissions.toLocaleString("vi-VN")}</span>
          <span className="ds-figure-meta">Không tính contest</span>
        </div>
        <div className="ds-figure">
          <span className="ds-figure-label">Đề đã có</span>
          <span className="ds-figure-value">{totalProblems.toLocaleString("vi-VN")}</span>
          <span className="ds-figure-meta">Đề công khai</span>
        </div>
        <div className="ds-figure">
          <span className="ds-figure-label">Kỷ lục AC</span>
          <span className="ds-figure-value">{maxSolved.toLocaleString("vi-VN")}</span>
          <span className="ds-figure-meta">Người dẫn đầu</span>
        </div>
      </section>

      {!query && page === 1 && standings.length >= 1 && (
        <PodiumSection standings={podiumStandings} maxSolved={maxSolved} />
      )}

      <section className="ds-find" aria-labelledby="leaderboard-search-heading">
        <div className="ds-find-head">
          <div>
            <p className="ds-eyebrow">Tra cứu</p>
            <h2 id="leaderboard-search-heading">Tìm thí sinh</h2>
          </div>
          <span className="ds-find-count">
            {query ? `${filtered.length.toLocaleString("vi-VN")} kết quả` : "Toàn hệ thống"}
          </span>
        </div>
        <SearchBar defaultValue={q} />
      </section>

      <section className="ds-index-section" aria-labelledby="leaderboard-table-heading">
        <div className="ds-section-head">
          <div>
            <p className="ds-eyebrow">Toàn hệ thống</p>
            <h2 id="leaderboard-table-heading">Bảng xếp hạng ACM</h2>
          </div>
          <span className="ds-section-index">
            {query
              ? `${filtered.length.toLocaleString("vi-VN")} kết quả cho “${q}”`
              : `Trang ${safePage} / ${totalPages}`}
          </span>
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            type="no-results"
            title="Không tìm thấy thí sinh nào"
            description={
              query
                ? `Không có kết quả phù hợp với từ khóa "${q}".`
                : "Chưa có dữ liệu xếp hạng."
            }
            action={{ label: "Xem toàn bộ bảng xếp hạng", href: "/leaderboard" }}
          />
        ) : (
          <div
            className="ds-ledger-wrap"
            tabIndex={0}
            role="region"
            aria-label="Bảng xếp hạng ACM toàn hệ thống"
          >
            <table className="ds-ledger ds-ledger-global">
              <caption className="sr-only">Bảng xếp hạng ACM toàn hệ thống A2OJ</caption>
              <thead>
                <tr>
                  <th scope="col" className="ord">Hạng</th>
                  <th scope="col">Thí sinh</th>
                  <th scope="col" className="num">Đã giải</th>
                  <th scope="col">Tiến độ</th>
                  <th scope="col" className="num">Penalty</th>
                </tr>
              </thead>
              <tbody>
                {slice.map((standing) => {
                  const rank = rankMap.get(standing.userId) ?? 0;
                  const pct = maxSolved > 0 ? Math.round((standing.solved / maxSolved) * 100) : 0;

                  return (
                    <tr key={standing.userId}>
                      <td className={rank <= 3 ? "ord ord-top" : "ord"}>
                        {String(rank).padStart(2, "0")}
                      </td>
                      <td>
                        <div className="ds-standings-person">
                          {standing.hasAvatar ? (
                            <img
                              src={`/api/users/${encodeURIComponent(standing.username)}/avatar`}
                              alt=""
                              className="size-8 shrink-0 border border-[var(--ds-border)] object-cover"
                            />
                          ) : (
                            <span className="ds-standings-initials">
                              {getInitials(standing.displayName)}
                            </span>
                          )}
                          <div className="min-w-0">
                            <Link
                              href={`/users/${encodeURIComponent(standing.username)}`}
                              className={`ds-ledger-title ${rankColors[standing.userId] ?? ""}`}
                            >
                              {standing.displayName}
                            </Link>
                            <span className="ds-ledger-slug">@{standing.username}</span>
                          </div>
                        </div>
                      </td>
                      <td className="num font-semibold text-[var(--ds-success)]">
                        {standing.solved}
                      </td>
                      <td>
                        <div
                          className="ds-progress ds-progress-inline"
                          role="progressbar"
                          aria-valuemin={0}
                          aria-valuemax={maxSolved}
                          aria-valuenow={standing.solved}
                          aria-label={`${standing.displayName}: ${standing.solved} trên ${maxSolved} bài của người dẫn đầu`}
                        >
                          <span className="ds-progress-bar" style={{ width: `${pct}%` }} />
                        </div>
                      </td>
                      <td className="num text-[var(--ds-muted)]">
                        {standing.penalty > 0
                          ? standing.penalty.toLocaleString("vi-VN")
                          : "—"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {totalPages > 1 && !query && (
          <nav
            aria-label="Phân trang bảng xếp hạng"
            className="ds-toolbar ds-pagination"
          >
            <PaginationLink
              href={buildHref(safePage - 1)}
              disabled={safePage <= 1}
              label="Trước"
              icon={<ChevronLeft aria-hidden="true" />}
            />
            {getPaginationRange(safePage, totalPages).map((item, i) =>
              item === "…" ? (
                <span key={`ellipsis-${i}`} className="px-2 text-[var(--ds-muted)]">
                  …
                </span>
              ) : (
                <PaginationLink
                  key={item}
                  href={buildHref(item as number)}
                  active={item === safePage}
                  label={String(item)}
                />
              ),
            )}
            <PaginationLink
              href={buildHref(safePage + 1)}
              disabled={safePage >= totalPages}
              label="Sau"
              icon={<ChevronRight aria-hidden="true" />}
            />
          </nav>
        )}
      </section>

      <p className="ds-ledger-note">
        Không tính thời gian giải do không có mốc contest chung. Penalty chỉ tính khi bài
        được AC ít nhất một lần.
      </p>
    </div>
  );
}

/* ─── Sub-components ──────────────────────────────────────────── */

function PodiumSection({
  standings,
  maxSolved,
}: {
  standings: {
    userId: string;
    username: string;
    displayName: string;
    hasAvatar: boolean;
    solved: number;
    penalty: number;
    rankColorClass?: string;
  }[];
  maxSolved: number;
}) {
  return (
    <section aria-labelledby="podium-heading">
      <div className="ds-section-head">
        <div>
          <p className="ds-eyebrow">Vinh danh</p>
          <h2 id="podium-heading">Ba thí sinh dẫn đầu</h2>
        </div>
        <span className="ds-section-index">Cao nhất · {maxSolved} AC</span>
      </div>

      <ol className="ds-honour">
        {standings.map((s, i) => {
          const rank = i + 1;
          const pct = maxSolved > 0 ? Math.round((s.solved / maxSolved) * 100) : 0;

          return (
            <li key={s.userId} className="ds-honour-item">
              <span className="ds-honour-rank">{String(rank).padStart(2, "0")}</span>

              <div className="ds-honour-person">
                {s.hasAvatar ? (
                  <img
                    src={`/api/users/${encodeURIComponent(s.username)}/avatar`}
                    alt=""
                    className="size-10 shrink-0 border border-[var(--ds-border)] object-cover"
                  />
                ) : (
                  <span className="ds-standings-initials ds-standings-initials-lg">
                    {getInitials(s.displayName)}
                  </span>
                )}
                <div className="min-w-0">
                  <Link
                    href={`/users/${encodeURIComponent(s.username)}`}
                    className={`ds-honour-name ${s.rankColorClass ?? ""}`}
                  >
                    {s.displayName}
                  </Link>
                  <span className="ds-ledger-slug">@{s.username}</span>
                </div>
              </div>

              <div className="ds-honour-stats">
                <span>
                  <strong>{s.solved}</strong> AC
                </span>
                <span>{s.penalty.toLocaleString("vi-VN")} phút</span>
              </div>

              <div
                className="ds-progress ds-honour-bar"
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={maxSolved}
                aria-valuenow={s.solved}
                aria-label={`${s.displayName}: ${s.solved} trên ${maxSolved} bài của người dẫn đầu`}
              >
                <span className="ds-progress-bar" style={{ width: `${pct}%` }} />
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

function SearchBar({ defaultValue }: { defaultValue: string }) {
  return (
    <form
      method="get"
      action="/leaderboard"
      className="ds-find-search-row"
      role="search"
      aria-label="Tìm kiếm thí sinh"
    >
      <div className="ds-field ds-search-grow">
        <label className="ds-label" htmlFor="leaderboard-search">
          Tên hoặc username
        </label>
        <div className="ds-search-wrap">
          <Search aria-hidden="true" />
          <input
            id="leaderboard-search"
            type="search"
            name="q"
            defaultValue={defaultValue}
            placeholder="Tìm theo tên hoặc username…"
            autoComplete="off"
            className="ds-input"
          />
        </div>
      </div>
      <button type="submit" className="ds-btn ds-btn-secondary">
        Tìm
      </button>
      {defaultValue && (
        <Link href="/leaderboard" className="ds-btn ds-btn-ghost" aria-label="Xóa tìm kiếm">
          <X aria-hidden="true" />
        </Link>
      )}
    </form>
  );
}

function PaginationLink({
  href,
  label,
  active = false,
  disabled = false,
  icon,
}: {
  href: string;
  label: string;
  active?: boolean;
  disabled?: boolean;
  icon?: ReactNode;
}) {
  const content = (
    <>
      {icon}
      <span>{label}</span>
    </>
  );

  if (disabled) {
    return (
      <span
        className="ds-btn ds-btn-sm ds-btn-ghost cursor-not-allowed opacity-40"
        aria-disabled="true"
      >
        {content}
      </span>
    );
  }

  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`ds-btn ds-btn-sm ${active ? "ds-btn-primary" : "ds-btn-ghost"}`}
    >
      {content}
    </Link>
  );
}

function getPaginationRange(current: number, total: number): (number | "…")[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const pages: (number | "…")[] = [];
  const delta = 2;
  const left = current - delta;
  const right = current + delta;

  pages.push(1);
  if (left > 2) pages.push("…");
  for (let i = Math.max(2, left); i <= Math.min(total - 1, right); i++) {
    pages.push(i);
  }
  if (right < total - 1) pages.push("…");
  pages.push(total);
  return pages;
}
