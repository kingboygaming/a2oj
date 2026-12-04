import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CreditCard, Gem, Pencil, Plus, Swords } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Quản lý thẻ | A2OJ",
  description: "Chỉnh sửa thông tin, chỉ số, hiệu ứng và ảnh của thẻ đã tạo.",
};

const cardTypeLabels: Record<string, string> = {
  DISPLAY: "Trưng bày",
  MONSTER: "Quái vật",
  SPELL: "Phép",
  TRAP: "Bẫy",
};

export default async function AdminCardsPage() {
  const user = await getCurrentUser();
  if (user?.role !== "ADMIN") notFound();

  const cards = await prisma.gachaCard.findMany({
    orderBy: [{ category: "asc" }, { name: "asc" }],
    select: {
      id: true,
      name: true,
      rarity: true,
      category: true,
      battleType: true,
      attack: true,
      defense: true,
      manaCost: true,
      requiredTributes: true,
      imageMimeType: true,
    },
  });

  return (
    <div className="ds-page">
      <header className="ds-page-header">
        <div>
          <p className="ds-eyebrow">A2OJ Card Studio</p>
          <h1>Quản lý thẻ</h1>
          <p className="ds-page-subtitle">
            Chỉnh sửa thông tin, chỉ số, hiệu ứng và ảnh của thẻ đã tạo.
          </p>
        </div>
        <div className="ds-page-actions">
          <Link href="/admin" className="ds-btn ds-btn-ghost">
            <ArrowLeft aria-hidden="true" />
            Quản trị
          </Link>
          <Link href="/admin/cards/new" className="ds-btn ds-btn-primary">
            <Plus aria-hidden="true" />
            Tạo thẻ mới
          </Link>
        </div>
      </header>

      {cards.length === 0 ? (
        <div className="ds-panel">
          <div className="ds-empty">
            <div className="ds-empty-mark" aria-hidden="true">
              <CreditCard />
            </div>
            <h3>Chưa có thẻ nào</h3>
            <p>Tạo thẻ đầu tiên để bắt đầu.</p>
            <Link href="/admin/cards/new" className="ds-btn ds-btn-primary mt-2">
              <Plus aria-hidden="true" />
              Tạo thẻ mới
            </Link>
          </div>
        </div>
      ) : (
        <section aria-label="Danh sách thẻ" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {cards.map((card) => {
            const type = card.category === "BATTLE" ? card.battleType : "DISPLAY";
            return (
              <article key={card.id} className="ds-panel flex items-center gap-3 p-3">
                <div
                  className="grid size-16 shrink-0 place-items-center rounded-[var(--ds-radius-sm)] border border-[var(--ds-border)] bg-[var(--ds-bg-raised)] bg-cover bg-center text-[var(--ds-muted)]"
                  style={card.imageMimeType ? { backgroundImage: `url("/api/gacha/cards/${card.id}/image")` } : undefined}
                  role={card.imageMimeType ? "img" : undefined}
                  aria-label={card.imageMimeType ? card.name : undefined}
                >
                  {!card.imageMimeType && <CreditCard aria-hidden="true" className="h-7 w-7" />}
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="m-0 truncate font-semibold text-[var(--ds-text-strong)]">
                    {card.name}
                  </h3>
                  <p className="mt-1 flex flex-wrap items-center gap-1.5">
                    <span className="ds-badge ds-badge-sm">{cardTypeLabels[type] ?? type}</span>
                    <span className="ds-badge ds-badge-sm ds-badge-accent">{card.rarity}</span>
                  </p>
                  {card.category === "BATTLE" && (
                    <p className="ds-mono mt-1 flex flex-wrap items-center gap-2 text-[var(--ds-muted)]">
                      {card.battleType === "MONSTER" && (
                        <span className="inline-flex items-center gap-1">
                          <Swords aria-hidden="true" className="h-3.5 w-3.5" />
                          ATK {card.attack} · DEF {card.defense}
                          {card.requiredTributes != null ? ` · Hiến tế ${card.requiredTributes}` : ""}
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1">
                        <Gem aria-hidden="true" className="h-3.5 w-3.5" />
                        {card.manaCost}
                      </span>
                    </p>
                  )}
                </div>
                <Link
                  href={`/admin/cards/${card.id}/edit`}
                  className="ds-btn ds-btn-sm shrink-0"
                >
                  <Pencil aria-hidden="true" />
                  Chỉnh sửa
                </Link>
              </article>
            );
          })}
        </section>
      )}
    </div>
  );
}
