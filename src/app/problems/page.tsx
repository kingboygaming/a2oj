import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Circle,
  Crosshair,
  EyeOff,
  Pencil,
  Search,
  Settings2,
  Trophy,
  X,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { DifficultyBadge } from "@/components/Badge";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Danh sách bài tập · A2OJ",
  description: "Tìm kiếm và lọc bài tập theo độ khó, tag và trạng thái giải.",
};

const PAGE_SIZE = 10;

const DIFFICULTIES = ["EASY", "MEDIUM", "HARD"] as const;
const DIFFICULTY_LABELS: Record<(typeof DIFFICULTIES)[number], string> = {
  EASY: "Dễ",
  MEDIUM: "Trung bình",
  HARD: "Khó",
};

export default async function ProblemListPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; difficulty?: string; solved?: string; page?: string; tag?: string }>;
}) {
  const { q, difficulty: difficultyParam, solved: solvedParam, page: pageParam, tag: tagParam } = await searchParams;
  const user = await getCurrentUser();
  const staff = user?.role === "TEACHER" || user?.role === "ADMIN";
  const difficulty = DIFFICULTIES.find((value) => value === difficultyParam);
  const tags = await prisma.tag.findMany({ orderBy: { name: "asc" }, select: { name: true } });
  const tag = tags.some((item) => item.name === tagParam) ? tagParam : undefined;
  const solvedFilter =
    user && (solvedParam === "solved" || solvedParam === "unsolved")
      ? solvedParam
      : undefined;
  const userAcSubmission = user
    ? { userId: user.id, verdict: "AC" as const, contestId: null }
    : undefined;

  const where = {
      AND: [
        q
          ? { OR: [{ title: { contains: q } }, { slug: { contains: q } }] }
          : {},
        difficulty ? { difficulty } : {},
        tag ? { tags: { some: { name: tag } } } : {},
        solvedFilter === "solved" && userAcSubmission
          ? { submissions: { some: userAcSubmission } }
          : {},
        solvedFilter === "unsolved" && userAcSubmission
          ? { NOT: { submissions: { some: userAcSubmission } } }
          : {},
        { contestOnly: false },
        staff
          ? {}
          : user
            ? { OR: [{ published: true }, { authorId: user.id }] }
            : { published: true },
      ],
    };
  const totalProblems = await prisma.problem.count({ where });
  const totalPages = Math.max(1, Math.ceil(totalProblems / PAGE_SIZE));
  const requestedPage = Math.max(1, Number.parseInt(pageParam ?? "1", 10) || 1);
  const currentPage = Math.min(requestedPage, totalPages);

  const problems = await prisma.problem.findMany({
    where,
    orderBy: { createdAt: "desc" },
    skip: (currentPage - 1) * PAGE_SIZE,
    take: PAGE_SIZE,
    include: {
      _count: { select: { submissions: { where: { contestId: null } } } },
      tags: { orderBy: { name: "asc" } },
      submissions: userAcSubmission
        ? { where: userAcSubmission, select: { id: true }, take: 1 }
        : false,
    },
  });

  function pageHref(page: number) {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (difficulty) params.set("difficulty", difficulty);
    if (tag) params.set("tag", tag);
    if (solvedFilter) params.set("solved", solvedFilter);
    params.set("page", String(page));
    return `/problems?${params.toString()}`;
  }

  const hasFilters = Boolean(q || difficulty || tag || solvedFilter);
  const solvedOnPage = problems.filter(
    (problem) => Array.isArray(problem.submissions) && problem.submissions.length > 0,
  ).length;

  function removeFilterHref(key: "q" | "difficulty" | "tag" | "solved") {
    const params = new URLSearchParams();
    if (q && key !== "q") params.set("q", q);
    if (difficulty && key !== "difficulty") params.set("difficulty", difficulty);
    if (tag && key !== "tag") params.set("tag", tag);
    if (solvedFilter && key !== "solved") params.set("solved", solvedFilter);
    const query = params.toString();
    return query ? `/problems?${query}` : "/problems";
  }

  const activeFilters = [
    q ? { key: "q" as const, label: `Từ khóa: ${q}` } : null,
    difficulty
      ? { key: "difficulty" as const, label: `Độ khó: ${DIFFICULTY_LABELS[difficulty]}` }
      : null,
    tag ? { key: "tag" as const, label: `Tag: ${tag}` } : null,
    solvedFilter
      ? {
          key: "solved" as const,
          label: solvedFilter === "solved" ? "Trạng thái: Đã giải" : "Trạng thái: Chưa giải",
        }
      : null,
  ].filter((item): item is { key: "q" | "difficulty" | "tag" | "solved"; label: string } =>
    item !== null,
  );

  return (
    <div className="ds-page">
      <header className="ds-chapter">
        <div>
          <p className="ds-chapter-mark">
            <strong>Chương 01</strong>
            <span aria-hidden="true">/</span>
            <span>Kho đề</span>
          </p>
          <h1>Danh sách bài tập</h1>
          <p className="ds-chapter-sub">
            Tra cứu toàn bộ đề đã xuất bản. Lọc theo độ khó, chuyên đề và trạng thái
            giải của bạn; mỗi dòng là một mục trong sổ đăng bộ.
          </p>
        </div>
        <div className="ds-chapter-aside">
          <span className="ds-stamp ds-stamp-accent">
            {totalProblems.toLocaleString("vi-VN")} bài
          </span>
          <span className="ds-chapter-position">
            Trang {currentPage} / {totalPages}
            {user ? ` · ${solvedOnPage} đã giải trên trang` : ""}
          </span>
          {user?.role === "ADMIN" && (
            <Link href="/admin/problems" className="ds-btn ds-btn-secondary ds-btn-sm">
              <Settings2 aria-hidden="true" />
              Quản lý đề
            </Link>
          )}
        </div>
      </header>

      <section className="ds-find" aria-labelledby="problem-filters-heading">
        <div className="ds-find-head">
          <div>
            <p className="ds-eyebrow">Tra cứu</p>
            <h2 id="problem-filters-heading">Bộ lọc bài tập</h2>
          </div>
          <span className="ds-find-count">
            {hasFilters ? `${activeFilters.length} điều kiện` : "Toàn bộ kho đề"}
          </span>
        </div>

        <form method="get" className="ds-find-form">
          <div className="ds-field ds-find-search">
            <label className="ds-label" htmlFor="problem-search">Từ khóa</label>
            <div className="ds-search-wrap">
              <Search aria-hidden="true" />
              <input
                id="problem-search"
                type="text"
                name="q"
                defaultValue={q}
                placeholder="Tìm theo tiêu đề hoặc slug…"
                className="ds-input"
              />
            </div>
          </div>

          <div className="ds-field">
            <label className="ds-label" htmlFor="problem-difficulty">Độ khó</label>
            <select
              id="problem-difficulty"
              name="difficulty"
              defaultValue={difficulty ?? ""}
              className="ds-select"
            >
              <option value="">Tất cả độ khó</option>
              {DIFFICULTIES.map((value) => (
                <option key={value} value={value}>
                  {DIFFICULTY_LABELS[value]}
                </option>
              ))}
            </select>
          </div>

          <div className="ds-field">
            <label className="ds-label" htmlFor="problem-tag">Chuyên đề</label>
            <select
              id="problem-tag"
              name="tag"
              defaultValue={tag ?? ""}
              className="ds-select"
            >
              <option value="">Tất cả tag</option>
              {tags.map((item) => (
                <option key={item.name} value={item.name}>{item.name}</option>
              ))}
            </select>
          </div>

          {user && (
            <div className="ds-field">
              <label className="ds-label" htmlFor="problem-solved">Trạng thái</label>
              <select
                id="problem-solved"
                name="solved"
                defaultValue={solvedFilter ?? ""}
                className="ds-select"
              >
                <option value="">Tất cả trạng thái</option>
                <option value="solved">Đã giải</option>
                <option value="unsolved">Chưa giải</option>
              </select>
            </div>
          )}

          <div className="ds-find-submit">
            <button type="submit" className="ds-btn ds-btn-primary">
              <Search aria-hidden="true" />
              Tra cứu
            </button>
          </div>
        </form>

        {activeFilters.length > 0 && (
          <div className="ds-find-active">
            <span className="ds-find-active-label">Đang lọc</span>
            {activeFilters.map((filter) => (
              <Link
                key={filter.key}
                href={removeFilterHref(filter.key)}
                className="ds-badge ds-badge-accent ds-badge-sm"
                aria-label={`Bỏ lọc ${filter.label}`}
              >
                {filter.label}
                <X aria-hidden="true" className="size-3" />
              </Link>
            ))}
            <Link href="/problems" className="ds-find-reset">
              Xóa tất cả
            </Link>
          </div>
        )}
      </section>

      {problems.length === 0 ? (
        <section className="ds-index-section" aria-labelledby="problem-results-heading">
          <div className="ds-section-head">
            <div>
              <p className="ds-eyebrow">Kết quả tra cứu</p>
              <h2 id="problem-results-heading">Mục lục đề bài</h2>
            </div>
            <span className="ds-section-index">0 mục</span>
          </div>
          <div className="ds-empty">
            <div className="ds-empty-mark"><Search aria-hidden="true" /></div>
            <h3>
              {hasFilters
                ? "Không tìm thấy bài tập phù hợp"
                : "Chưa có bài tập nào"}
            </h3>
            <p>
              {hasFilters
                ? "Thử thay đổi từ khóa hoặc đặt lại bộ lọc để tìm kiếm rộng hơn."
                : "Hãy là người đầu tiên tạo bài tập và chia sẻ với cộng đồng!"}
            </p>
            <Link
              href={hasFilters ? "/problems" : "/problems/new"}
              className="ds-btn ds-btn-secondary"
            >
              {hasFilters ? "Xóa bộ lọc" : "Đóng góp bài tập mới"}
            </Link>
          </div>
        </section>
      ) : (
        <>
          <section className="ds-index-section" aria-labelledby="problem-results-heading">
            <div className="ds-section-head">
              <div>
                <p className="ds-eyebrow">Kết quả tra cứu</p>
                <h2 id="problem-results-heading">Mục lục đề bài</h2>
              </div>
              <span className="ds-section-index">
                {hasFilters ? `${totalProblems} mục phù hợp` : `${totalProblems} mục`}
              </span>
            </div>

            <div
              className="ds-ledger-wrap"
              tabIndex={0}
              role="region"
              aria-label="Bảng bài tập có thể cuộn ngang"
            >
              <table className="ds-ledger ds-ledger-problems">
                <thead>
                  <tr>
                    <th scope="col" className="ord">STT</th>
                    <th scope="col">Bài tập</th>
                    <th scope="col">Độ khó</th>
                    {user && <th scope="col">Trạng thái</th>}
                    <th scope="col" className="num">Bài nộp</th>
                  </tr>
                </thead>
                <tbody>
                  {problems.map((p, index) => (
                    <tr key={p.id}>
                      <td className="ord">
                        {String((currentPage - 1) * PAGE_SIZE + index + 1).padStart(2, "0")}
                      </td>
                      <td>
                        <div className="ds-ledger-cell">
                          <div className="ds-ledger-heading">
                            <Link
                              href={`/problems/${p.slug}`}
                              prefetch={true}
                              className="ds-ledger-title"
                            >
                              {p.title}
                            </Link>
                            {!p.published && (
                              <span className="ds-stamp ds-stamp-warning">
                                <EyeOff aria-hidden="true" className="size-3" />
                                Chưa duyệt
                              </span>
                            )}
                            {p.contestOnly && (
                              <span className="ds-stamp ds-stamp-accent">
                                <Trophy aria-hidden="true" className="size-3" />
                                Chỉ contest
                              </span>
                            )}
                            {p.judgeType === "HEURISTIC" && (
                              <span className="ds-stamp ds-stamp-accent">
                                <Crosshair aria-hidden="true" className="size-3" />
                                Heuristic
                              </span>
                            )}
                            <span className="ds-stamp">
                              {p.scoringMode === "VNOI" ? "VNOI" : "ICPC"}
                            </span>
                            {p.ioMode === "FILE" && (
                              <span className="ds-stamp">File I/O</span>
                            )}
                          </div>
                          <div className="ds-ledger-sub">
                            <span className="ds-ledger-slug">{p.slug}</span>
                            {p.tags.length > 0 && (
                              <span className="ds-ledger-tags">
                                {p.tags.slice(0, 4).map((item) => (
                                  <Link
                                    key={item.id}
                                    href={`/problems?tag=${encodeURIComponent(item.name)}`}
                                    className="ds-ledger-tag"
                                  >
                                    #{item.name}
                                  </Link>
                                ))}
                                {p.tags.length > 4 && (
                                  <span className="ds-ledger-slug">
                                    +{p.tags.length - 4}
                                  </span>
                                )}
                              </span>
                            )}
                          </div>
                          {(staff || p.authorId === user?.id) && (
                            <Link
                              href={`/problems/${p.slug}/edit`}
                              className="ds-ledger-edit"
                            >
                              <Pencil aria-hidden="true" className="size-3" />
                              Chỉnh sửa
                            </Link>
                          )}
                        </div>
                      </td>
                      <td>
                        <DifficultyBadge difficulty={p.difficulty as "EASY" | "MEDIUM" | "HARD"} />
                      </td>
                      {user && (
                        <td>
                          {p.submissions.length > 0 ? (
                            <span className="ds-stamp ds-stamp-success">
                              <CheckCircle2 aria-hidden="true" className="size-3" />
                              Đã giải
                            </span>
                          ) : (
                            <span className="ds-stamp">
                              <Circle aria-hidden="true" className="size-3" />
                              Chưa giải
                            </span>
                          )}
                        </td>
                      )}
                      <td className="num">
                        {p._count.submissions.toLocaleString("vi-VN")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="ds-ledger-foot ds-ledger-foot-row">
              <span>
                {hasFilters
                  ? `Đang áp dụng ${activeFilters.length} điều kiện lọc`
                  : "Hiển thị toàn bộ đề công khai mới nhất"}
              </span>
              <span className="ds-mono">
                {(currentPage - 1) * PAGE_SIZE + 1}–
                {(currentPage - 1) * PAGE_SIZE + problems.length} / {totalProblems}
              </span>
            </div>
          </section>

          {totalPages > 1 && (
            <nav aria-label="Phân trang bài tập" className="ds-toolbar justify-between">
              {currentPage > 1 ? (
                <Link href={pageHref(currentPage - 1)} className="ds-btn ds-btn-secondary">
                  <ArrowLeft aria-hidden="true" />
                  Trang trước
                </Link>
              ) : (
                <span aria-disabled="true" className="ds-btn ds-btn-secondary opacity-50">
                  <ArrowLeft aria-hidden="true" />
                  Trang trước
                </span>
              )}

              <span
                aria-live="polite"
                aria-current="page"
                className="ds-badge ds-badge-lg ds-badge-accent ds-mono"
              >
                {currentPage} / {totalPages}
              </span>

              {currentPage < totalPages ? (
                <Link href={pageHref(currentPage + 1)} className="ds-btn ds-btn-secondary">
                  Trang sau
                  <ArrowRight aria-hidden="true" />
                </Link>
              ) : (
                <span aria-disabled="true" className="ds-btn ds-btn-secondary opacity-50">
                  Trang sau
                  <ArrowRight aria-hidden="true" />
                </span>
              )}
            </nav>
          )}
        </>
      )}
    </div>
  );
}
