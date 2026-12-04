import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { CardStudio, type EditableCard } from "@/components/CardStudio";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Chỉnh sửa thẻ bài | A2OJ",
  description: "Cập nhật nội dung, chỉ số, hiệu ứng hoặc ảnh của thẻ trong A2OJ Card Studio.",
};

export default async function EditAdminCardPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getCurrentUser();
  if (user?.role !== "ADMIN") notFound();
  const { id } = await params;
  const card = await prisma.gachaCard.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
      category: true,
      battleType: true,
      rarity: true,
      attack: true,
      defense: true,
      manaCost: true,
      level: true,
      requiredTributes: true,
      element: true,
      icon: true,
      critRate: true,
      evasionRate: true,
      counterRate: true,
      lifeStealRate: true,
      specialEffect: true,
      bugPart: true,
      specialOnly: true,
      imageMimeType: true,
    },
  });
  if (!card) notFound();

  const initialCard: EditableCard = {
    ...card,
    specialEffect: card.specialEffect === "OBELISK" ? "STONE_WARDEN" : card.specialEffect,
    category: card.category === "BATTLE" ? "BATTLE" : "DISPLAY",
    battleType: card.battleType === "SPELL" || card.battleType === "TRAP" ? card.battleType : "MONSTER",
    bugPart: card.bugPart === "CE" || card.bugPart === "TLE" || card.bugPart === "MLE" || card.bugPart === "WA" || card.bugPart === "PE"
      ? card.bugPart
      : "",
    imageUrl: card.imageMimeType ? `/api/gacha/cards/${card.id}/image` : null,
  };

  return (
    <div className="ds-page">
      <header className="ds-page-header">
        <div>
          <p className="ds-eyebrow">A2OJ Card Studio</p>
          <h1>Chỉnh sửa: {card.name}</h1>
          <p className="ds-page-subtitle max-w-2xl">
            Cập nhật nội dung, chỉ số, hiệu ứng hoặc ảnh. ATK/DEF cơ bản tối đa 5000; hiệu ứng buff
            trong trận vẫn có thể vượt mức này.
          </p>
        </div>
        <Link href="/admin/cards" className="ds-btn ds-btn-ghost">
          <ArrowLeft aria-hidden="true" />
          Quay lại quản lý thẻ
        </Link>
      </header>
      <CardStudio key={card.id} initialCard={initialCard} />
    </div>
  );
}
