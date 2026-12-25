import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, CalendarDays, Clock3, Eye, Pencil, Plus, Search, Trophy, Users } from "lucide-react";
import { getCurrentUser, canManageContests } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Bảng điều hành contest | A2OJ",
  description: "Theo dõi và quản lý các kỳ thi A2OJ.",
};

type StatusFilter = "all" | "upcoming" | "ongoing" | "ended";

function getStatus(startAt: Date, endAt: Date): Exclude<StatusFilter, "all"> {
  const now = Date.now();
  if (now < startAt.getTime()) return "upcoming";
  if (now <= endAt.getTime()) return "ongoing";
  return "ended";
}

function statusLabel(status: Exclude<StatusFilter, "all">) {
  if (status === "ongoing") return "Đang diễn ra";
  if (status === "upcoming") return "Sắp diễn ra";
  return "Đã kết thúc";
}

function statusStampClass(status: Exclude<StatusFilter, "all">) {
  if (status === "ongoing") return "ds-stamp ds-stamp-success";
  if (status === "upcoming") return "ds-stamp ds-stamp-accent";
  return "ds-stamp";
}

function fmt(d: Date) {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export default async function ContestManagePage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; mine?: string }>;
}) {
  const user = await getCurrentUser();
  if (!user || !canManageContests(user.role)) {
    return (
      <section className="ds-panel ds-empty">
        <span className="ds-empty-mark" aria-hidden="true"><Trophy /></span>
        <h3>Cần quyền giáo viên/admin</h3>
        <p>
          Chỉ giáo viên hoặc admin mới có thể truy cập bảng điều hành contest.{" "}
          <Link href="/login" className="text-[var(--ds-accent)] hover:underline">Đăng nhập</Link>
        </p>
      </section>
    );
  }

  const sp = await searchParams;
  const q = (sp.q || "").trim().slice(0, 100);
  const status = (["all", "upcoming", "ongoing", "ended"].includes(sp.status || "") ? sp.status : "all") as StatusFilter;
  const mineOnly = sp.mine === "1";

  const contests = await prisma.contest.findMany({
    where: {
      ...(mineOnly ? { authorId: user.id } : {}),
      ...(q
        ? {
            OR: [
              { title: { contains: q } },
              { slug: { contains: q } },
              { description: { contains: q } },
              { author: { username: { contains: q } } },
              { author: { displayName: { contains: q } } },
            ],
          }
        : {}),
    },
    orderBy: { startAt: "desc" },
    include: {
      author: { select: { id: true, displayName: true, username: true } },
      _count: { select: { problems: true, registrations: true, submissions: true } },
    },
  });

  const rows = contests.map((c) => ({ ...c, status: getStatus(c.startAt, c.endAt) }));
  const filtered = rows.filter((c) => status === "all" || c.status === status);
  const counts = {
    all: rows.length,
    ongoing: rows.filter((c) => c.status === "ongoing").length,
    upcoming: rows.filter((c) => c.status === "upcoming").length,
    ended: rows.filter((c) => c.status === "ended").length,
  };

  return (
    <div className="ds-page">
      <header className="ds-page-header">
        <div>
          <p className="ds-eyebrow">Vận hành kỳ thi</p>
          <h1>Bảng điều hành contest</h1>
          <p className="ds-page-subtitle max-w-3xl">
            Theo dõi trạng thái, lịch thi, lượt đăng ký và bài nộp. Dữ liệu hiển thị trực tiếp từ hệ thống hiện tại.
          </p>
        </div>
        <div className="ds-toolbar">
          <Link href="/contests" className="ds-btn ds-btn-ghost">
            <ArrowLeft aria-hidden="true" />
            Danh sách kỳ thi
          </Link>
          <Link href="/contests/new" className="ds-btn ds-btn-primary">
            <Plus aria-hidden="true" />
            Tạo kỳ thi
          </Link>
        </div>
      </header>

      <section className="ds-panel">
        <div className="ds-panel-header" style={{ flexWrap: "wrap", gap: "0.75rem" }}>
          <h2>Tổng quan</h2>
          <span className="ds-badge">{filtered.length}/{rows.length} contest</span>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: "0.75rem" }}>
          <div className="ds-panel" style={{ padding: "0.9rem" }}>
            <div className="ds-label">Đang diễn ra</div>
            <div style={{ fontSize: "1.6rem", fontWeight: 700, color: "var(--ds-text-strong)" }}>{counts.ongoing}</div>
          </div>
          <div className="ds-panel" style={{ padding: "0.9rem" }}>
            <div className="ds-label">Sắp diễn ra</div>
            <div style={{ fontSize: "1.6rem", fontWeight: 700, color: "var(--ds-text-strong)" }}>{counts.upcoming}</div>
          </div>
          <div className="ds-panel" style={{ padding: "0.9rem" }}>
            <div className="ds-label">Đã kết thúc</div>
            <div style={{ fontSize: "1.6rem", fontWeight: 700, color: "var(--ds-text-strong)" }}>{counts.ended}</div>
          </div>
          <div className="ds-panel" style={{ padding: "0.9rem" }}>
            <div className="ds-label">Tổng lượt đăng ký</div>
            <div style={{ fontSize: "1.6rem", fontWeight: 700, color: "var(--ds-text-strong)" }}>{rows.reduce((s, c) => s + c._count.registrations, 0)}</div>
          </div>
        </div>

        <form method="get" action="/contests/manage" className="ds-toolbar" style={{ flexWrap: "wrap", gap: "0.75rem", alignItems: "end", marginTop: "1rem" }}>
          <label style={{ display: "grid", gap: "0.35rem", minWidth: "min(100%, 280px)", flex: "1 1 260px" }}>
            <span className="ds-label">Tìm kiếm</span>
            <span style={{ position: "relative", display: "block" }}>
              <Search aria-hidden="true" style={{ position: "absolute", left: "0.75rem", top: "50%", transform: "translateY(-50%)", width: 16, height: 16, color: "var(--ds-muted)" }} />
              <input name="q" defaultValue={q} placeholder="Tên, slug, người tạo..." className="ds-input" style={{ paddingLeft: "2.1rem" }} />
            </span>
          </label>
          <label style={{ display: "grid", gap: "0.35rem", minWidth: "180px" }}>
            <span className="ds-label">Trạng thái</span>
            <select name="status" defaultValue={status} className="ds-input">
              <option value="all">Tất cả</option>
              <option value="ongoing">Đang diễn ra</option>
              <option value="upcoming">Sắp diễn ra</option>
              <option value="ended">Đã kết thúc</option>
            </select>
          </label>
          <label style={{ display: "flex", gap: "0.5rem", alignItems: "center", minHeight: 42, paddingBottom: "0.2rem" }}>
            <input type="checkbox" name="mine" value="1" defaultChecked={mineOnly} />
            <span className="ds-label" style={{ margin: 0 }}>Chỉ contest của tôi</span>
          </label>
          <button type="submit" className="ds-btn ds-btn-primary">Lọc</button>
          {(q || status !== "all" || mineOnly) && <Link href="/contests/manage" className="ds-btn ds-btn-ghost">Xóa lọc</Link>}
        </form>
      </section>

      {filtered.length === 0 ? (
        <div className="ds-panel">
          <div className="ds-empty">
            <div className="ds-empty-mark" aria-hidden="true"><CalendarDays /></div>
            <h3>Không có contest phù hợp</h3>
            <p>Thử đổi bộ lọc hoặc tạo kỳ thi mới.</p>
          </div>
        </div>
      ) : (
        <section aria-label="Danh sách contest quản lý" className="ds-panel">
          <div className="ds-table-wrap" tabIndex={0} role="region" aria-label="Bảng contest có thể cuộn ngang">
            <table className="ds-table">
              <caption className="sr-only">Bảng điều hành contest</caption>
              <thead>
                <tr>
                  <th scope="col">Contest</th>
                  <th scope="col">Trạng thái</th>
                  <th scope="col">Thời gian</th>
                  <th scope="col">Bài / đăng ký / nộp</th>
                  <th scope="col">Người tạo</th>
                  <th scope="col" style={{ textAlign: "right" }}>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((contest) => {
                  const canEdit = user.role === "ADMIN" || contest.author.id === user.id;
                  return (
                    <tr key={contest.id}>
                      <td>
                        <Link href={`/contests/${contest.slug}`} className="font-medium text-[var(--ds-accent)] hover:underline">
                          {contest.title}
                        </Link>
                        <p className="ds-mono mt-0.5 text-xs text-[var(--ds-muted)]">{contest.slug}</p>
                      </td>
                      <td>
                        <span className={statusStampClass(contest.status)}>
                          {contest.status === "ongoing" && <span className="ds-live-dot" aria-hidden="true" />}
                          {contest.status === "upcoming" && <Clock3 aria-hidden="true" className="size-3" />}
                          {statusLabel(contest.status)}
                        </span>
                      </td>
                      <td className="ds-mono whitespace-nowrap text-xs text-[var(--ds-muted)]">
                        <div>{fmt(contest.startAt)}</div>
                        <div>đến {fmt(contest.endAt)}</div>
                      </td>
                      <td className="text-[var(--ds-muted)]">
                        <span title="Số bài">{contest._count.problems} bài</span>
                        {" · "}
                        <span title="Đăng ký"><Users aria-hidden="true" style={{ display: "inline", width: 12, height: 12 }} /> {contest._count.registrations}</span>
                        {" · "}
                        <span title="Bài nộp">{contest._count.submissions} nộp</span>
                      </td>
                      <td>
                        {contest.author.displayName}
                        <p className="text-xs text-[var(--ds-muted)]">@{contest.author.username}</p>
                      </td>
                      <td>
                        <div className="ds-toolbar justify-end">
                          <Link href={`/contests/${contest.slug}`} className="ds-btn ds-btn-sm">
                            <Eye aria-hidden="true" /> Xem
                          </Link>
                          <Link href={`/contests/${contest.slug}/leaderboard`} className="ds-btn ds-btn-sm">
                            <Trophy aria-hidden="true" /> BXH
                          </Link>
                          {canEdit && (
                            <Link href={`/contests/${contest.slug}/edit`} className="ds-btn ds-btn-sm">
                              <Pencil aria-hidden="true" /> Sửa
                            </Link>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
