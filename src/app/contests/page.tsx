import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, CalendarDays, Check, ChevronLeft, ChevronRight, Clock3, LayoutGrid, List, Plus, RotateCcw, Search, Trophy } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, canManageContests } from "@/lib/auth";
import { ContestCountdownBadge } from "@/components/ContestCountdownBadge";
import { EmptyState } from "@/components/EmptyState";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Kỳ thi - A2OJ",
  description: "Danh sách kỳ thi nội bộ A2OJ, trạng thái và lịch thi.",
};

type ContestStatusFilter = "all" | "upcoming" | "ongoing" | "ended" | "registered";
type ContestView = "list" | "calendar";

function formatDateTime(d: Date): string {
  const year = d.getFullYear();
  const month = d.getMonth() + 1;
  const day = d.getDate();
  const hours = String(d.getHours()).padStart(2, "0");
  const minutes = String(d.getMinutes()).padStart(2, "0");
  const seconds = String(d.getSeconds()).padStart(2, "0");
  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
}

function formatTime(d: Date): string {
  const hours = String(d.getHours()).padStart(2, "0");
  const minutes = String(d.getMinutes()).padStart(2, "0");
  return `${hours}:${minutes}`;
}

function getContestStatus(startAt: Date, endAt: Date) {
  const now = Date.now();
  return {
    isUpcoming: now < startAt.getTime(),
    isOngoing: now >= startAt.getTime() && now <= endAt.getTime(),
    isEnded: now > endAt.getTime(),
  };
}

function getStatusValue(startAt: Date, endAt: Date): Exclude<ContestStatusFilter, "all" | "registered"> {
  const s = getContestStatus(startAt, endAt);
  if (s.isOngoing) return "ongoing";
  if (s.isUpcoming) return "upcoming";
  return "ended";
}

function parseMonthParam(monthParam: string | undefined): Date {
  const now = new Date();
  const fallback = new Date(now.getFullYear(), now.getMonth(), 1);
  if (!monthParam || !/^\d{4}-\d{2}$/.test(monthParam)) return fallback;
  const [y, m] = monthParam.split("-").map(Number);
  if (!y || !m || m < 1 || m > 12) return fallback;
  return new Date(y, m - 1, 1);
}

function monthKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

function addMonths(d: Date, delta: number): Date {
  return new Date(d.getFullYear(), d.getMonth() + delta, 1);
}

function sameDay(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

function buildCalendarDays(monthStart: Date): Date[] {
  const first = new Date(monthStart.getFullYear(), monthStart.getMonth(), 1);
  const dayOfWeek = (first.getDay() + 6) % 7; // Monday-first
  const gridStart = new Date(first);
  gridStart.setDate(first.getDate() - dayOfWeek);
  const days: Date[] = [];
  for (let i = 0; i < 42; i++) {
    const d = new Date(gridStart);
    d.setDate(gridStart.getDate() + i);
    days.push(d);
  }
  return days;
}

function contestOccursOnDay(startAt: Date, endAt: Date, day: Date): boolean {
  const dayStart = new Date(day.getFullYear(), day.getMonth(), day.getDate()).getTime();
  const dayEnd = dayStart + 24 * 60 * 60 * 1000 - 1;
  return startAt.getTime() <= dayEnd && endAt.getTime() >= dayStart;
}

function buildContestHref(params: { q?: string; status?: ContestStatusFilter; view?: ContestView; month?: string }) {
  const sp = new URLSearchParams();
  if (params.q) sp.set("q", params.q);
  if (params.status && params.status !== "all") sp.set("status", params.status);
  if (params.view && params.view !== "list") sp.set("view", params.view);
  if (params.month) sp.set("month", params.month);
  const qs = sp.toString();
  return `/contests${qs ? `?${qs}` : ""}`;
}

export default async function ContestsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; view?: string; month?: string }>;
}) {
  const sp = await searchParams;
  const q = (sp.q || "").trim().slice(0, 100);
  const status = (["all", "upcoming", "ongoing", "ended", "registered"].includes(sp.status || "")
    ? sp.status
    : "all") as ContestStatusFilter;
  const view = (sp.view === "calendar" ? "calendar" : "list") as ContestView;
  const monthDate = parseMonthParam(sp.month);
  const month = monthKey(monthDate);

  const user = await getCurrentUser();
  const canCreate = user && canManageContests(user.role);

  const contests = await prisma.contest.findMany({
    where: q
      ? {
          OR: [
            { title: { contains: q } },
            { slug: { contains: q } },
            { description: { contains: q } },
            { author: { username: { contains: q } } },
            { author: { displayName: { contains: q } } },
          ],
        }
      : undefined,
    orderBy: { startAt: "desc" },
    include: {
      author: { select: { username: true, displayName: true } },
      _count: { select: { problems: true, registrations: true, submissions: true } },
    },
  });

  const registeredRows = user
    ? await prisma.contestRegistration.findMany({
        where: { userId: user.id, contestId: { in: contests.map((c) => c.id) } },
        select: { contestId: true },
      })
    : [];
  const registeredSet = new Set(registeredRows.map((r) => r.contestId));

  const decorated = contests.map((c) => {
    const statusValue = getStatusValue(c.startAt, c.endAt);
    const isRegistered = registeredSet.has(c.id);
    return { ...c, statusValue, isRegistered };
  });

  const filtered = decorated.filter((c) => {
    if (status === "all") return true;
    if (status === "registered") return c.isRegistered;
    return c.statusValue === status;
  });

  const featured =
    decorated.find((c) => c.statusValue === "ongoing") ??
    [...decorated].reverse().find((c) => c.statusValue === "upcoming") ??
    decorated[0];
  const featuredStatus = featured ? getContestStatus(featured.startAt, featured.endAt) : null;
  const featuredPractice = featuredStatus?.isEnded ?? false;
  const totalRegistrations = decorated.reduce((sum, contest) => sum + contest._count.registrations, 0);
  const calendarDays = buildCalendarDays(monthDate);
  const monthLabel = `Tháng ${monthDate.getMonth() + 1} / ${monthDate.getFullYear()}`;
  const prevMonth = monthKey(addMonths(monthDate, -1));
  const nextMonth = monthKey(addMonths(monthDate, 1));
  const today = new Date();

  const statusTabs: { key: ContestStatusFilter; label: string; count: number }[] = [
    { key: "all", label: "Tất cả", count: decorated.length },
    { key: "ongoing", label: "Đang diễn ra", count: decorated.filter((c) => c.statusValue === "ongoing").length },
    { key: "upcoming", label: "Sắp diễn ra", count: decorated.filter((c) => c.statusValue === "upcoming").length },
    { key: "ended", label: "Đã kết thúc", count: decorated.filter((c) => c.statusValue === "ended").length },
    ...(user ? [{ key: "registered" as const, label: "Đã đăng ký", count: decorated.filter((c) => c.isRegistered).length }] : []),
  ];

  return (
    <div className="ds-page">
      <header className="ds-page-header">
        <div>
          <p className="ds-eyebrow">Vòng thi nội bộ</p>
          <h1>Kỳ thi</h1>
          <p className="ds-page-subtitle">
            Lịch thi, bảng xếp hạng và phòng chấm điểm theo thời gian thực. Mọi kết quả được lưu lại minh bạch.
          </p>
        </div>
        <div className="ds-toolbar">
          <span className="ds-badge">{decorated.length} kỳ thi</span>
          {canCreate && (
            <>
              <Link href="/contests/manage" className="ds-btn ds-btn-secondary">
                <LayoutGrid aria-hidden="true" />
                Bảng điều hành
              </Link>
              <Link href="/contests/new" className="ds-btn ds-btn-primary">
                <Plus aria-hidden="true" />
                Tạo kỳ thi
              </Link>
            </>
          )}
        </div>
      </header>

      {featured && (
        <section className="ds-fixture" aria-label="Kỳ thi nổi bật">
          <div className="ds-panel-header">
            <h2>
              <Trophy aria-hidden="true" className="size-4" style={{ color: "var(--ds-accent)" }} />
              {featuredStatus?.isOngoing ? "Đang thi đấu" : featuredStatus?.isUpcoming ? "Sắp diễn ra" : "Kỳ thi gần nhất"}
            </h2>
            <Link href={featuredPractice ? `/contests/${featured.slug}?practice=1` : `/contests/${featured.slug}`} className="ds-btn ds-btn-ghost ds-btn-sm">
              Xem chi tiết
              <ArrowRight aria-hidden="true" />
            </Link>
          </div>

          <div className="ds-fixture-body">
            <div className="ds-fixture-date">
              <span className="ds-fixture-month">Tháng {featured.startAt.getMonth() + 1}</span>
              <span className="ds-fixture-day">{featured.startAt.getDate()}</span>
            </div>

            <div className="ds-fixture-info">
              <span className="ds-fixture-label">{featuredStatus?.isOngoing ? "Đang diễn ra" : featuredStatus?.isUpcoming ? "Trận đấu tiếp theo" : "Đã kết thúc"}</span>
              <h3 className="ds-fixture-title">
                <Link href={`/contests/${featured.slug}`}>{featured.title}</Link>
              </h3>
              <div className="ds-fixture-meta">
                <span>{featured._count.problems} bài thi</span>
                <span aria-hidden="true">·</span>
                <span>{featured._count.registrations} thí sinh đăng ký</span>
                <span aria-hidden="true">·</span>
                <span className="ds-mono">{formatDateTime(featured.startAt)}</span>
                {featured.isRegistered && <span className="ds-stamp ds-stamp-success">Đã đăng ký</span>}
              </div>
            </div>

            <div className="ds-fixture-side">
              <ContestCountdownBadge startAt={featured.startAt} endAt={featured.endAt} />
              <Link href={`/contests/${featured.slug}`} className="ds-btn ds-btn-primary">
                Vào kỳ thi
                <ArrowRight aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>
      )}

      <Link href="/contests/practice" className="ds-fixture-row">
        <RotateCcw aria-hidden="true" className="ds-fixture-row-icon" />
        <span className="ds-fixture-row-text">
          <strong>Practice Contest</strong>
          <span>Luyện lại các kỳ thi đã kết thúc để nâng cao kỹ năng</span>
        </span>
        <span className="ds-stamp">Luyện tự do</span>
        <ArrowRight aria-hidden="true" className="ds-fixture-row-icon" />
      </Link>

      <section className="ds-index-section" aria-labelledby="contest-tools-heading">
        <div className="ds-section-head">
          <div>
            <p className="ds-eyebrow">Lịch & lọc</p>
            <h2 id="contest-tools-heading">Tìm kỳ thi</h2>
          </div>
          <div className="ds-toolbar">
            <Link href={buildContestHref({ q, status, month, view: "list" })} className={`ds-btn ds-btn-sm ${view === "list" ? "ds-btn-primary" : "ds-btn-secondary"}`} aria-current={view === "list" ? "page" : undefined}>
              <List aria-hidden="true" />
              Danh sách
            </Link>
            <Link href={buildContestHref({ q, status, month, view: "calendar" })} className={`ds-btn ds-btn-sm ${view === "calendar" ? "ds-btn-primary" : "ds-btn-secondary"}`} aria-current={view === "calendar" ? "page" : undefined}>
              <CalendarDays aria-hidden="true" />
              Lịch
            </Link>
          </div>
        </div>

        <div className="ds-panel" style={{ marginBottom: "1rem" }}>
          <form method="get" action="/contests" className="ds-toolbar" style={{ flexWrap: "wrap", gap: "0.75rem", alignItems: "end" }}>
            <input type="hidden" name="view" value={view} />
            <input type="hidden" name="month" value={month} />
            <label style={{ display: "grid", gap: "0.35rem", minWidth: "min(100%, 280px)", flex: "1 1 260px" }}>
              <span className="ds-label">Tìm kiếm</span>
              <span style={{ position: "relative", display: "block" }}>
                <Search aria-hidden="true" style={{ position: "absolute", left: "0.75rem", top: "50%", transform: "translateY(-50%)", width: 16, height: 16, color: "var(--ds-muted)" }} />
                <input name="q" defaultValue={q} placeholder="Tên kỳ thi, slug, người tạo..." className="ds-input" style={{ paddingLeft: "2.1rem" }} />
              </span>
            </label>
            <label style={{ display: "grid", gap: "0.35rem", minWidth: "180px" }}>
              <span className="ds-label">Trạng thái</span>
              <select name="status" defaultValue={status} className="ds-input">
                <option value="all">Tất cả</option>
                <option value="ongoing">Đang diễn ra</option>
                <option value="upcoming">Sắp diễn ra</option>
                <option value="ended">Đã kết thúc</option>
                {user && <option value="registered">Đã đăng ký</option>}
              </select>
            </label>
            <button type="submit" className="ds-btn ds-btn-primary">Lọc</button>
            {(q || status !== "all") && (
              <Link href={buildContestHref({ view, month })} className="ds-btn ds-btn-ghost">Xóa lọc</Link>
            )}
          </form>

          <div className="ds-toolbar" style={{ flexWrap: "wrap", gap: "0.5rem", marginTop: "0.9rem" }}>
            {statusTabs.map((tab) => (
              <Link
                key={tab.key}
                href={buildContestHref({ q, status: tab.key, view, month })}
                className={`ds-btn ds-btn-sm ${status === tab.key ? "ds-btn-primary" : "ds-btn-secondary"}`}
                aria-current={status === tab.key ? "page" : undefined}
              >
                {tab.label}
                <span className="ds-badge" style={{ marginLeft: "0.35rem" }}>{tab.count}</span>
              </Link>
            ))}
          </div>
        </div>

        {view === "calendar" && (
          <div className="ds-panel" style={{ marginBottom: "1rem" }}>
            <div className="ds-panel-header" style={{ gap: "0.75rem", flexWrap: "wrap" }}>
              <div>
                <h2 style={{ margin: 0 }}>{monthLabel}</h2>
                <p className="ds-page-subtitle" style={{ margin: "0.25rem 0 0" }}>Hiển thị kỳ thi theo ngày bắt đầu/kết thúc (giờ hệ thống).</p>
              </div>
              <div className="ds-toolbar">
                <Link href={buildContestHref({ q, status, view, month: prevMonth })} className="ds-btn ds-btn-secondary ds-btn-sm" aria-label="Tháng trước">
                  <ChevronLeft aria-hidden="true" /> Trước
                </Link>
                <Link href={buildContestHref({ q, status, view, month: monthKey(new Date()) })} className="ds-btn ds-btn-ghost ds-btn-sm">Hôm nay</Link>
                <Link href={buildContestHref({ q, status, view, month: nextMonth })} className="ds-btn ds-btn-secondary ds-btn-sm" aria-label="Tháng sau">
                  Sau <ChevronRight aria-hidden="true" />
                </Link>
              </div>
            </div>

            <div style={{ overflowX: "auto" }}>
              <div style={{ minWidth: 720 }}>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(7, minmax(0, 1fr))", borderTop: "1px solid var(--ds-border)", borderLeft: "1px solid var(--ds-border)" }}>
                  {["T2", "T3", "T4", "T5", "T6", "T7", "CN"].map((dayName) => (
                    <div key={dayName} style={{ padding: "0.6rem 0.75rem", fontSize: "0.75rem", fontWeight: 700, color: "var(--ds-muted)", borderRight: "1px solid var(--ds-border)", borderBottom: "1px solid var(--ds-border)", background: "var(--ds-surface-2)" }}>
                      {dayName}
                    </div>
                  ))}
                  {calendarDays.map((day) => {
                    const inMonth = day.getMonth() === monthDate.getMonth();
                    const isToday = sameDay(day, today);
                    const dayContests = filtered.filter((c) => contestOccursOnDay(c.startAt, c.endAt, day));
                    return (
                      <div
                        key={day.toISOString()}
                        style={{
                          minHeight: 120,
                          padding: "0.5rem",
                          borderRight: "1px solid var(--ds-border)",
                          borderBottom: "1px solid var(--ds-border)",
                          background: isToday ? "color-mix(in srgb, var(--ds-accent) 8%, transparent)" : inMonth ? "transparent" : "var(--ds-surface-2)",
                          opacity: inMonth ? 1 : 0.65,
                        }}
                      >
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.35rem", gap: "0.25rem" }}>
                          <span style={{ fontSize: "0.8rem", fontWeight: isToday ? 700 : 500, color: isToday ? "var(--ds-accent)" : "var(--ds-text-strong)" }}>{day.getDate()}</span>
                          {dayContests.length > 0 && <span className="ds-badge">{dayContests.length}</span>}
                        </div>
                        <div style={{ display: "grid", gap: "0.3rem" }}>
                          {dayContests.slice(0, 3).map((c) => (
                            <Link
                              key={c.id}
                              href={`/contests/${c.slug}`}
                              title={`${c.title} (${formatDateTime(c.startAt)} - ${formatDateTime(c.endAt)})`}
                              style={{
                                display: "block",
                                padding: "0.25rem 0.4rem",
                                borderRadius: 6,
                                fontSize: "0.72rem",
                                lineHeight: 1.3,
                                textDecoration: "none",
                                color: "var(--ds-text-strong)",
                                background: c.statusValue === "ongoing" ? "color-mix(in srgb, var(--ds-success, #16a34a) 14%, transparent)" : c.statusValue === "upcoming" ? "color-mix(in srgb, var(--ds-accent) 12%, transparent)" : "var(--ds-surface-2)",
                                border: "1px solid var(--ds-border)",
                              }}
                            >
                              <div style={{ fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{c.title}</div>
                              <div style={{ color: "var(--ds-muted)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{formatTime(c.startAt)}{!sameDay(c.startAt, c.endAt) ? ` → ${formatTime(c.endAt)}` : ""}</div>
                            </Link>
                          ))}
                          {dayContests.length > 3 && (
                            <span style={{ fontSize: "0.72rem", color: "var(--ds-muted)" }}>+{dayContests.length - 3} kỳ thi khác</span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
            <p className="ds-page-subtitle" style={{ marginTop: "0.75rem" }}>
              Ghi chú: lịch dùng thời gian local của server hiển thị (cùng cách hiển thị với danh sách kỳ thi hiện có). Bộ lọc hiện tại áp dụng cho cả lịch.
            </p>
          </div>
        )}

        <div className="ds-section-head">
          <div>
            <p className="ds-eyebrow">Niên giám</p>
            <h2 id="contest-list-heading">Danh sách kỳ thi</h2>
          </div>
          <span className="ds-section-index">{filtered.length}/{decorated.length} mục</span>
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            type={q || status !== "all" ? "no-results" : "no-contests"}
            title={q || status !== "all" ? "Không tìm thấy kỳ thi phù hợp" : "Chưa có kỳ thi nào"}
            description={q || status !== "all" ? "Thử đổi từ khóa hoặc bộ lọc trạng thái." : "Hiện tại chưa có kỳ thi hoặc lớp học nào diễn ra."}
            action={
              q || status !== "all"
                ? { label: "Xóa bộ lọc", href: "/contests" }
                : canCreate
                  ? { label: "Tạo kỳ thi mới", href: "/contests/new" }
                  : { label: "Khám phá bài tập", href: "/problems" }
            }
          />
        ) : (
          <div
            className="ds-ledger-wrap"
            tabIndex={0}
            role="region"
            aria-label="Bảng kỳ thi có thể cuộn ngang"
          >
            <table className="ds-ledger ds-ledger-contests">
              <caption className="ds-ledger-caption">
                Các kỳ thi nội bộ A2OJ theo thời gian bắt đầu
              </caption>
              <thead>
                <tr>
                  <th scope="col" className="ord">STT</th>
                  <th scope="col">Kỳ thi</th>
                  <th scope="col">Trạng thái</th>
                  <th scope="col" className="num">Bài</th>
                  <th scope="col" className="num">Đăng ký</th>
                  <th scope="col">Thời gian</th>
                  <th scope="col" className="num">Chi tiết</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((c, index) => {
                  const { isUpcoming, isOngoing, isEnded } = getContestStatus(c.startAt, c.endAt);

                  return (
                    <tr key={c.id}>
                      <td className="ord">{String(index + 1).padStart(2, "0")}</td>
                      <td>
                        <div className="ds-ledger-cell">
                          <div className="ds-ledger-heading">
                            <Link href={`/contests/${c.slug}`} className="ds-ledger-title">
                              {c.title}
                            </Link>
                            <span className="ds-stamp">
                              {c.scoringMode === "VNOI" ? "VNOI" : "ICPC"}
                            </span>
                            {c.isRegistered && <span className="ds-stamp ds-stamp-success">Đã đăng ký</span>}
                          </div>
                          <div className="ds-ledger-sub">
                            <span className="ds-ledger-slug">@{c.author.username}</span>
                            {c.description && (
                              <span className="ds-ledger-excerpt">{c.description}</span>
                            )}
                          </div>
                        </div>
                      </td>
                      <td>
                        <div className="ds-status-cell">
                          {isOngoing && (
                            <span className="ds-stamp ds-stamp-success">
                              <span className="ds-live-dot" aria-hidden="true" />
                              Đang diễn ra
                            </span>
                          )}
                          {isUpcoming && (
                            <span className="ds-stamp ds-stamp-accent">
                              <Clock3 aria-hidden="true" className="size-3" />
                              Sắp diễn ra
                            </span>
                          )}
                          {isEnded && (
                            <span className="ds-stamp">
                              <Check aria-hidden="true" className="size-3" />
                              Đã kết thúc
                            </span>
                          )}
                          <ContestCountdownBadge startAt={c.startAt} endAt={c.endAt} />
                        </div>
                      </td>
                      <td className="num">{c._count.problems}</td>
                      <td className="num">{c._count.registrations}</td>
                      <td className="ds-ledger-date">
                        <span>{formatDateTime(c.startAt)}</span>
                        <span>đến {formatDateTime(c.endAt)}</span>
                      </td>
                      <td className="num">
                        <Link
                          href={`/contests/${c.slug}`}
                          aria-label={`Xem kỳ thi ${c.title}`}
                          className="ds-ledger-cta"
                        >
                          Vào thi
                          <ArrowRight aria-hidden="true" className="ds-ledger-arrow" />
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <p className="ds-page-note">
        Có <strong className="ds-mono">{totalRegistrations}</strong> lượt đăng ký trên tất cả các kỳ thi.{" "}
        {canCreate && (
          <>
            Bạn có thể{" "}
            <Link href="/contests/manage" className="text-[var(--ds-accent)] hover:underline">
              mở bảng điều hành contest
            </Link>
            .
          </>
        )}
      </p>
    </div>
  );
}
