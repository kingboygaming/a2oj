import { GachaPageClient } from "@/components/GachaPageClient";
import { getCurrentUser } from "@/lib/auth";
import { isBannerAvailable } from "@/lib/gacha";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function GachaPage() {
  const user = await getCurrentUser();
  const now = new Date();
  const [banners, account, ownedCards, pityProgress] = await Promise.all([
    prisma.gachaBanner.findMany({
      where: { active: true },
      orderBy: [{ type: "asc" }, { createdAt: "desc" }],
      include: {
        cards: {
          orderBy: { dropRate: "asc" },
          include: {
            card: {
              select: {
                id: true,
                name: true,
                rarity: true,
                description: true,
                category: true,
                battleType: true,
                attack: true,
                defense: true,
                manaCost: true,
                level: true,
                element: true,
                icon: true,
                imageMimeType: true,
              },
            },
          },
        },
      },
    }),
    user
      ? prisma.user.findUnique({
          where: { id: user.id },
          select: { gachaTickets: true, featuredGachaCardId: true },
        })
      : null,
    user
      ? prisma.userGachaCard.findMany({
          where: { userId: user.id },
          orderBy: { card: { name: "asc" } },
          include: {
            card: {
              select: {
                id: true,
                name: true,
                rarity: true,
                description: true,
                category: true,
                battleType: true,
                attack: true,
                defense: true,
                manaCost: true,
                level: true,
                element: true,
                icon: true,
                imageMimeType: true,
              },
            },
          },
        })
      : [],
    user
      ? prisma.userGachaBannerPity.findMany({
          where: { userId: user.id },
          select: { bannerId: true, failedPulls: true },
        })
      : [],
  ]);
  const availableBanners = banners.filter((banner) => isBannerAvailable(banner, now));
  const featuredCardId = account?.featuredGachaCardId ?? null;

  return (
    <div className="ds-page ds-gacha-page">
      <header className="ds-chapter ds-gacha-head">
        <div className="min-w-0">
          <p className="ds-chapter-mark">
            <strong>Chương 08</strong>
            <span aria-hidden="true">/</span>
            <span>Sổ sưu tầm</span>
          </p>
          <h1>Vòng quay Gacha</h1>
          <p className="ds-chapter-sub">
            Mỗi lượt quay là một dòng mới trong sổ sưu tầm: nhận vé khi giải bài, thử
            vận may ở banner, rồi đưa thẻ chiến đấu vào bộ bài PvP.
          </p>
        </div>
        <div className="ds-chapter-aside">
          <p className="ds-chapter-position">A2OJ · Collectibles register</p>
          <p className="ds-gacha-head-note">
            Vé chỉ tiêu khi bạn chủ động quay. Kết quả và pity được ghi nhận theo
            từng banner.
          </p>
        </div>
      </header>
      <GachaPageClient
        banners={availableBanners.map((banner) => ({
          id: banner.id,
          title: banner.title,
          description: banner.description,
          type: banner.type,
          legendaryPity: banner.legendaryPity,
          startsAt: banner.startsAt?.toISOString() ?? null,
          endsAt: banner.endsAt?.toISOString() ?? null,
          cards: banner.cards.map(({ card, dropRate }) => {
            const { imageMimeType, ...cardData } = card;
            return {
              card: { ...cardData, imageUrl: imageMimeType ? `/api/gacha/cards/${card.id}/image` : null },
              dropRate,
            };
          }),
        }))}
        initialPityProgress={Object.fromEntries(pityProgress.map(({ bannerId, failedPulls }) => [bannerId, failedPulls]))}
        initialTickets={account?.gachaTickets ?? 0}
        initialCollection={ownedCards.map(({ card, count }) => {
          const { imageMimeType, ...cardData } = card;
          return {
            ...cardData,
            imageUrl: imageMimeType ? `/api/gacha/cards/${card.id}/image` : null,
            count,
          };
        })}
        initialFeaturedCardId={featuredCardId}
        signedIn={Boolean(user)}
      />
    </div>
  );
}
