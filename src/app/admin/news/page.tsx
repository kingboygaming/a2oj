import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Newspaper, Pin } from "lucide-react";
import { AdminDeleteButton } from "@/components/AdminDeleteButton";
import { AdminNewsForm } from "@/components/AdminNewsForm";
import { Markdown } from "@/components/Markdown";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Quản lý tin tức | A2OJ",
  description: "Đăng thông báo và quản lý tin hiển thị trên trang chủ A2OJ.",
};

export default async function AdminNewsPage() {
  const user = await getCurrentUser();
  if (user?.role !== "ADMIN") notFound();

  const news = await prisma.news.findMany({
    orderBy: [{ pinned: "desc" }, { createdAt: "desc" }],
    include: { author: { select: { displayName: true } } },
    take: 20,
  });

  return (
    <div className="ds-page">
      <header className="ds-page-header">
        <div>
          <p className="ds-eyebrow">Quản trị nội dung</p>
          <h1>Đăng tin A2OJ</h1>
          <p className="ds-page-subtitle">
            Tin được đăng sẽ hiển thị trên trang chủ. Có thể viết nội dung bằng Markdown.
          </p>
        </div>
        <Link href="/admin" className="ds-btn ds-btn-ghost">
          <ArrowLeft aria-hidden="true" />
          Quay lại quản trị
        </Link>
      </header>

      <AdminNewsForm />

      <section aria-label="Tin đã đăng" className="ds-panel">
        <div className="ds-panel-header">
          <h2>Tin đã đăng gần đây</h2>
          <span className="ds-badge">{news.length} tin</span>
        </div>
        {news.length === 0 ? (
          <div className="ds-empty">
            <div className="ds-empty-mark" aria-hidden="true">
              <Newspaper />
            </div>
            <h3>Chưa có tin nào</h3>
            <p>Tin mới đăng sẽ hiển thị tại đây.</p>
          </div>
        ) : (
          <div className="ds-list">
            {news.map((item) => (
              <article key={item.id} className="ds-row" style={{ alignItems: "flex-start" }}>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--ds-muted)]">
                    {item.pinned && (
                      <span className="ds-badge ds-badge-sm ds-badge-warning">
                        <Pin aria-hidden="true" className="h-3 w-3" />
                        Đã ghim
                      </span>
                    )}
                    <span>{item.author.displayName}</span>
                    <span aria-hidden="true">·</span>
                    <time dateTime={item.createdAt.toISOString()}>
                      {item.createdAt.toLocaleString("vi-VN")}
                    </time>
                  </div>
                  <h3 className="mt-2 font-semibold text-[var(--ds-text-strong)]">{item.title}</h3>
                  <div className="mt-2 text-sm text-[var(--ds-muted)]">
                    <Markdown source={item.body} />
                  </div>
                </div>
                <div className="shrink-0">
                  <AdminDeleteButton
                    endpoint={`/api/admin/news/${item.id}`}
                    confirmation={`Bạn có chắc muốn xóa tin "${item.title}"? Thao tác này không thể hoàn tác.`}
                  />
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
