import Link from "next/link";
import { ArrowRight, ArrowUpRight, BookOpen, Map, PenLine } from "lucide-react";
import { getCurrentUser, canManageContests } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { wikiResources } from "@/lib/wiki-resources";
import { Badge } from "@/components/Badge";

export const dynamic = "force-dynamic";

export default async function WikiPage() {
  const user = await getCurrentUser();
  const canWrite = !!user && canManageContests(user.role);
  const articles = await prisma.wikiArticle.findMany({
    where: canWrite
      ? user.role === "ADMIN"
        ? {}
        : { OR: [{ published: true }, { authorId: user.id }] }
      : { published: true },
    orderBy: [{ updatedAt: "desc" }],
    include: { author: { select: { displayName: true } } },
  });

  return (
    <div className="ds-page">
      <header className="ds-page-header">
        <div>
          <p className="ds-eyebrow">Thư viện kiến thức</p>
          <h1>A2OJ Wiki</h1>
          <p className="ds-page-subtitle">
            Tài liệu thuật toán, cấu trúc dữ liệu và kinh nghiệm lập trình thi đấu do cộng đồng chuyên Tin biên soạn.
          </p>
        </div>
        {canWrite && (
          <Link href="/wiki/new" className="ds-btn ds-btn-primary">
            <PenLine className="size-4" aria-hidden="true" />
            Soạn bài mới
          </Link>
        )}
      </header>

      <Link href="/wiki/roadmap" className="ds-panel block transition-colors hover:border-[var(--ds-accent)]/50">
        <div className="ds-panel-body flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-[var(--ds-accent-soft)] text-[var(--ds-accent)]" aria-hidden="true">
              <Map className="size-6" />
            </div>
            <div>
              <Badge variant="teal" size="sm" className="mb-1 font-semibold">
                LỘ TRÌNH HỌC TẬP
              </Badge>
              <h2 className="text-lg font-bold text-[var(--ds-text-strong)]">
                Lộ trình học thuật toán từ cơ bản đến nâng cao
              </h2>
              <p className="mt-1 text-sm text-[var(--ds-muted)]">
                Khám phá các giai đoạn, chủ đề trọng tâm, mốc kiểm tra và bài tập tuyển chọn.
              </p>
            </div>
          </div>
          <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-[var(--ds-accent-soft)] text-[var(--ds-accent)]" aria-hidden="true">
            <ArrowRight className="size-4" />
          </span>
        </div>
      </Link>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-[var(--ds-text-strong)]">Bài viết trong A2OJ</h2>
            <p className="text-xs text-[var(--ds-muted)]">Các bài chia sẻ thuật toán và lời giải từ giáo viên & học sinh</p>
          </div>
          <span className="ds-badge ds-badge-neutral">
            {articles.length} bài viết
          </span>
        </div>

        {articles.length ? (
          <div className="grid gap-4 md:grid-cols-2">
            {articles.map((a) => (
              <article key={a.id} className="ds-panel transition-colors hover:border-[var(--ds-border-strong)]">
                <Link href={`/wiki/${a.slug}`} className="ds-panel-body block">
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <Badge variant="teal" size="sm">
                      {a.category}
                    </Badge>
                    {!a.published && (
                      <Badge variant="warning" size="sm">
                        Bản nháp
                      </Badge>
                    )}
                  </div>
                  <h3 className="text-base font-bold text-[var(--ds-text-strong)]">
                    {a.title}
                  </h3>
                  <p className="mt-2 line-clamp-2 text-sm text-[var(--ds-muted)]">
                    {a.summary || "Chưa có tóm tắt nội dung bài viết."}
                  </p>
                  <div className="mt-4 flex items-center justify-between border-t border-[var(--ds-border)] pt-3 text-xs text-[var(--ds-muted)]">
                    <span className="font-medium">{a.author.displayName}</span>
                    <span className="font-medium text-[var(--ds-accent)]">Đọc tiếp →</span>
                  </div>
                </Link>
              </article>
            ))}
          </div>
        ) : (
          <div className="ds-panel">
            <div className="ds-empty">
              <div className="ds-empty-mark" aria-hidden="true">
                <BookOpen />
              </div>
              <h3>Chưa có bài viết nội bộ</h3>
              <p>Giáo viên và quản trị viên có thể bắt đầu soạn bài.</p>
            </div>
          </div>
        )}
      </section>

      <div className="space-y-8 pt-2">
        {wikiResources.map((group) => (
          <section key={group.category} className="space-y-3">
            <div>
              <h2 className="flex items-center gap-2 text-lg font-bold text-[var(--ds-text-strong)]">
                <BookOpen className="size-4 text-[var(--ds-accent)]" aria-hidden="true" />
                {group.category}
              </h2>
              <p className="text-xs text-[var(--ds-muted)]">{group.description}</p>
            </div>
            <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
              {group.items.map((item) => (
                <article key={item.url} className="ds-panel transition-colors hover:border-[var(--ds-border-strong)]">
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noreferrer"
                    className="ds-panel-body group block"
                  >
                    <h3 className="flex items-center justify-between text-sm font-semibold text-[var(--ds-text-strong)] group-hover:text-[var(--ds-accent)]">
                      <span>{item.title}</span>
                      <ArrowUpRight aria-hidden="true" className="size-4 shrink-0 opacity-60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[var(--ds-muted)]">
                      {item.detail}
                    </p>
                    <p
                      className="mt-3 break-all font-mono text-[11px] text-[var(--ds-accent)] group-hover:underline"
                      title={item.url}
                    >
                      {item.url}
                    </p>
                  </a>
                </article>
              ))}
            </div>
          </section>
        ))}
      </div>

      <p className="ds-panel ds-panel-body text-center text-xs text-[var(--ds-muted)]">
        Tài liệu tham khảo thuộc VNOI Wiki và các nguồn mở; các liên kết sẽ mở trang gốc để tôn trọng bản quyền tác giả.
      </p>
    </div>
  );
}
