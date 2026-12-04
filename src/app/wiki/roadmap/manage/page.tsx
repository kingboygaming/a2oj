import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminDeleteButton } from "@/components/AdminDeleteButton";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { orderRoadmapStages } from "@/lib/roadmap-tree";

export const dynamic = "force-dynamic";

export default async function ManageRoadmapPage() {
  const user = await getCurrentUser();
  if (user?.role !== "ADMIN") notFound();

  const stages = orderRoadmapStages(await prisma.roadmapStage.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
  }));
  return (
    <div className="ds-page">
      <div>
        <Link href="/wiki/roadmap" className="text-sm font-medium text-[var(--ds-accent)] hover:underline">← Xem lộ trình</Link>
      </div>
      <header className="ds-page-header">
        <div>
          <p className="ds-eyebrow">Quản trị Wiki</p>
          <h1>Quản lý lộ trình</h1>
          <p className="ds-page-subtitle">Chỉ quản trị viên có thể thêm, sửa, sắp xếp hoặc xóa chặng và nhánh con.</p>
        </div>
        <Link href="/wiki/roadmap/new" className="ds-btn ds-btn-primary">Thêm chặng</Link>
      </header>
      <section className="space-y-3">
        {stages.length === 0 ? (
          <p className="rounded-xl border border-dashed border-[var(--line)] p-5 text-sm text-[var(--muted)]">Chưa có chặng học nào.</p>
        ) : stages.map((stage) => (
          <article key={stage.id} className={`flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[var(--line)] bg-[var(--paper)] p-4${stage.parentId ? " ml-6 border-l-2 border-l-[var(--teal)] sm:ml-10" : ""}`}>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-[var(--teal)]">{stage.parentId ? "NHÁNH CON" : "CHẶNG LỚN"} · {stage.level} · Thứ tự {stage.sortOrder}</p>
              <h2 className="mt-1 font-semibold text-[var(--navy)]">{stage.parentId ? "↳ " : ""}{stage.title}</h2>
              <p className="mt-1 text-sm text-[var(--muted)]">{stage.description}</p>
            </div>
            <div className="flex items-center gap-2">
              {!stage.parentId && (
                <Link href={`/wiki/roadmap/new?parentId=${encodeURIComponent(stage.id)}`} className="rounded-md border border-[var(--line)] px-3 py-1.5 text-sm hover:border-[var(--teal)]">
                  Thêm nhánh con
                </Link>
              )}
              <Link href={`/wiki/roadmap/${stage.id}/edit`} className="rounded-md border border-[var(--line)] px-3 py-1.5 text-sm hover:border-[var(--teal)]">Sửa</Link>
              <AdminDeleteButton endpoint={`/api/wiki/roadmap/${stage.id}`} confirmation={`Xóa “${stage.title}”?${stage.parentId ? "" : " Các nhánh con bên dưới cũng sẽ bị xóa."}`} />
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}
