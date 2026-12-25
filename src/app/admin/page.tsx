import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  ClipboardCheck,
  Dices,
  FileText,
  Globe,
  Images,
  Sparkles,
  Swords,
  Trophy,
  UsersRound,
} from "lucide-react";
import { AdminProblemReview } from "@/components/AdminProblemReview";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Bảng điều khiển quản trị | A2OJ",
  description: "Tổng quan và các công cụ quản trị nội dung A2OJ.",
};

export default async function AdminPage() {
  const user = await getCurrentUser();
  if (user?.role !== "ADMIN") notFound();

  const [userCount, problemCount, publishedCount, pendingCount, submissionCount, contestCount, pendingProblems] =
    await Promise.all([
      prisma.user.count(),
      prisma.problem.count({ where: { contestOnly: false } }),
      prisma.problem.count({ where: { published: true, contestOnly: false } }),
      prisma.problem.count({ where: { published: false, contestOnly: false } }),
      prisma.submission.count(),
      prisma.contest.count(),
      prisma.problem.findMany({
        where: { published: false, contestOnly: false },
        orderBy: { createdAt: "asc" },
        take: 10,
        select: {
          id: true,
          slug: true,
          title: true,
          createdAt: true,
          author: { select: { displayName: true, username: true } },
          _count: { select: { testCases: true } },
        },
      }),
    ]);

  const stats = [
    { label: "Tài khoản", value: userCount, meta: "đã đăng ký" },
    { label: "Bài tập đã đăng", value: publishedCount, meta: `${problemCount} đề trong hệ thống` },
    { label: "Đề chờ duyệt", value: pendingCount, meta: "cần xem xét" },
    { label: "Bài nộp", value: submissionCount, meta: "lượt nộp" },
    { label: "Contest", value: contestCount, meta: "kỳ đã tạo" },
  ];

  const modules: { title: string; detail: string; href: string; icon: ReactNode }[] = [
    { title: "Bài tập", detail: `${problemCount} đề · ${publishedCount} đã xuất bản`, href: "/admin/problems", icon: <BookOpen aria-hidden="true" /> },
    { title: "Đăng tin", detail: "Tạo thông báo hiển thị trên trang chủ", href: "/admin/news", icon: <FileText aria-hidden="true" /> },
    { title: "Quản lý tài khoản", detail: `${userCount} tài khoản`, href: "/admin/users", icon: <UsersRound aria-hidden="true" /> },
    { title: "Bài nộp", detail: `${submissionCount} lượt nộp · quản lý lịch sử`, href: "/admin/submissions", icon: <ClipboardCheck aria-hidden="true" /> },
    { title: "Quản lý contest", detail: `${contestCount} kỳ thi`, href: "/admin/contests", icon: <CalendarDays aria-hidden="true" /> },
    { title: "Thành tựu", detail: "Tạo huy hiệu, điều kiện mở khóa và màu tên", href: "/admin/achievements", icon: <Trophy aria-hidden="true" /> },
    { title: "Gacha", detail: "Banner, thẻ và tỉ lệ rơi", href: "/admin/gacha", icon: <Dices aria-hidden="true" /> },
    { title: "Card Studio", detail: "Tạo thẻ sưu tầm và thẻ chiến đấu PvP", href: "/admin/cards/new", icon: <Swords aria-hidden="true" /> },
    { title: "Quản lý thẻ", detail: "Chỉnh sửa thẻ và chỉ số đã tạo", href: "/admin/cards", icon: <Images aria-hidden="true" /> },
    { title: "Sự kiện thế giới", detail: "Lịch, điều kiện tham gia và phần thưởng", href: "/admin/world", icon: <Globe aria-hidden="true" /> },
    { title: "Mùa lễ", detail: "Lịch sự kiện và chủ đề tự động theo ngày", href: "/admin/seasonal", icon: <Sparkles aria-hidden="true" /> },
  ];

  const today = new Date().toLocaleDateString("vi-VN", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="ds-page ds-admin">
      <header className="ds-chapter ds-admin-head">
        <div className="min-w-0">
          <p className="ds-chapter-mark">
            <strong>Chương 09</strong>
            <span aria-hidden="true">/</span>
            <span>Sổ quản trị</span>
          </p>
          <h1>Bảng điều khiển</h1>
          <p className="ds-chapter-sub">
            Xin chào {user.displayName}. Kiểm duyệt đề, theo dõi hoạt động và mở các
            công cụ quản trị nội dung của A2OJ.
          </p>
        </div>
        <div className="ds-chapter-aside">
          <span className="ds-stamp ds-stamp-accent">Quyền quản trị viên</span>
          <p className="ds-chapter-position">{today}</p>
          <p className="ds-admin-head-note">
            Số liệu bên dưới phản ánh trạng thái hiện tại của hệ thống khi trang được
            mở.
          </p>
        </div>
      </header>

      <section className="ds-index-section" aria-labelledby="admin-stats-heading">
        <div className="ds-section-head">
          <div>
            <p className="ds-eyebrow">Tình hình hiện tại</p>
            <h2 id="admin-stats-heading">Số liệu vận hành</h2>
          </div>
          <span className="ds-section-index">Cập nhật theo yêu cầu</span>
        </div>

        <div className="ds-figures ds-admin-figures">
          {stats.map((stat) => (
            <div key={stat.label} className="ds-figure">
              <span className="ds-figure-label">{stat.label}</span>
              <span className="ds-figure-value">{stat.value.toLocaleString("vi-VN")}</span>
              <span className="ds-figure-meta">{stat.meta}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="ds-index-section" aria-labelledby="admin-pending-heading">
        <div className="ds-section-head">
          <div>
            <p className="ds-eyebrow">Hàng chờ duyệt</p>
            <h2 id="admin-pending-heading">Đề đóng góp chờ duyệt</h2>
          </div>
          <span className="ds-stamp ds-stamp-warning">
            {pendingCount.toLocaleString("vi-VN")} đề
          </span>
        </div>

        <p className="ds-admin-section-note">
          Kiểm tra nội dung và test case trước khi xuất bản. Đề đã duyệt sẽ xuất hiện
          trong problemset dành cho người học.
        </p>

        {pendingProblems.length === 0 ? (
          <div className="ds-empty">
            <div className="ds-empty-mark" aria-hidden="true">
              <ClipboardCheck />
            </div>
            <h3>Không có đề chờ duyệt</h3>
            <p>Hiện không có đề nào cần duyệt.</p>
          </div>
        ) : (
          <AdminProblemReview problems={pendingProblems} />
        )}
      </section>

      <section className="ds-index-section" aria-labelledby="admin-modules-heading">
        <div className="ds-section-head">
          <div>
            <p className="ds-eyebrow">Danh mục</p>
            <h2 id="admin-modules-heading">Công cụ quản trị</h2>
          </div>
          <span className="ds-section-index">
            {modules.length.toLocaleString("vi-VN")} khu vực
          </span>
        </div>

        <ul className="ds-admin-modules">
          {modules.map((module, index) => (
            <li key={module.title}>
              <Link href={module.href} className="ds-admin-module">
                <span className="ds-admin-module-head">
                  <span className="ds-admin-module-icon">{module.icon}</span>
                  <span className="ds-admin-module-ord" aria-hidden="true">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </span>
                <span className="ds-admin-module-title">{module.title}</span>
                <span className="ds-admin-module-detail">{module.detail}</span>
                <ArrowUpRight className="ds-admin-module-arrow" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
