import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Dices } from "lucide-react";
import { GachaAdminPanel } from "@/components/GachaAdminPanel";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Quản lý Gacha | A2OJ",
  description: "Cấu hình banner, tỉ lệ rơi thẻ và thẻ đặc biệt trong A2OJ.",
};

export default async function AdminGachaPage() {
  const user = await getCurrentUser();
  if (user?.role !== "ADMIN") notFound();
  const [banners, specialCards, cards] = await Promise.all([
    prisma.gachaBanner.findMany({
      orderBy: { createdAt: "desc" },
      include: { cards: { include: { card: { select: { id: true, name: true, rarity: true, category: true, battleType: true } } } } },
    }),
    prisma.gachaCard.findMany({
      where: { specialOnly: true, category: "DISPLAY" },
      orderBy: { createdAt: "desc" },
      select: { id: true, name: true, rarity: true },
    }),
    prisma.gachaCard.findMany({
      orderBy: [{ category: "asc" }, { name: "asc" }],
      where: {
        OR: [
          { category: "BATTLE" },
          { category: "DISPLAY", specialOnly: false },
        ],
      },
      select: { id: true, slug: true, name: true, rarity: true, specialOnly: true, category: true, battleType: true },
    }),
  ]);

  return (
    <div className="ds-page">
      <header className="ds-page-header">
        <div>
          <p className="ds-eyebrow">Quản trị cộng đồng</p>
          <h1>Gacha và thẻ</h1>
          <p className="ds-page-subtitle">
            Tạo banner thường/giới hạn, đặt tỉ lệ thẻ và quản lý thẻ đặc biệt.
          </p>
        </div>
        <div className="ds-page-actions">
          <span className="ds-badge ds-badge-accent">
            <Dices aria-hidden="true" className="h-3.5 w-3.5" />
            {banners.length} banner
          </span>
          <Link href="/admin" className="ds-btn ds-btn-ghost">
            <ArrowLeft aria-hidden="true" />
            Quay lại quản trị
          </Link>
        </div>
      </header>
      <GachaAdminPanel banners={banners} specialCards={specialCards} cards={cards} />
    </div>
  );
}
