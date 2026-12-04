"use client";

import Image from "next/image";
import { Hammer, Store } from "lucide-react";
import { Button } from "@/components/Button";
import { OwnedCardView } from "./types";

const RARITY_FILTERS = ["ALL", "COMMON", "UNCOMMON", "RARE", "EPIC", "LEGENDARY"] as const;

export function InventoryTab({
  myCards,
  inventoryRarity,
  onRarityChange,
  onSelectListCard,
  onDismantleCard,
  dismantlingCardId,
}: {
  myCards: OwnedCardView[];
  inventoryRarity: string;
  onRarityChange: (r: string) => void;
  onSelectListCard: (item: OwnedCardView) => void;
  onDismantleCard: (cardId: string) => void;
  dismantlingCardId: string | null;
}) {
  const filteredInventory = myCards.filter((item) => {
    return inventoryRarity === "ALL" || item.card.rarity === inventoryRarity;
  });
  const totalCards = myCards.reduce((acc, item) => acc + item.count, 0);

  return (
    <section className="ds-index-section" aria-labelledby="inventory-heading">
      <div className="ds-section-head">
        <div>
          <p className="ds-eyebrow">Sổ sở hữu</p>
          <h2 id="inventory-heading">Kho thẻ của bạn</h2>
        </div>
        <span className="ds-section-index">
          {totalCards.toLocaleString("vi-VN")} thẻ ·{" "}
          {myCards.length.toLocaleString("vi-VN")} loại
        </span>
      </div>

      <div className="ds-market-toolbar ds-market-toolbar-filters">
        <p className="ds-market-toolbar-note">
          Niêm yết thẻ lên chợ để lấy A2 Coin, hoặc tách thẻ trùng thành coin ngay.
        </p>
        <div className="ds-market-filters" role="group" aria-label="Lọc kho thẻ theo độ hiếm">
          {RARITY_FILTERS.map((rarity) => (
            <button
              key={rarity}
              type="button"
              onClick={() => onRarityChange(rarity)}
              aria-pressed={inventoryRarity === rarity}
              data-active={inventoryRarity === rarity}
              className="ds-market-filter"
            >
              {rarity === "ALL" ? "Tất cả" : rarity}
            </button>
          ))}
        </div>
      </div>

      {filteredInventory.length === 0 ? (
        <div className="ds-empty">
          <div className="ds-empty-mark" aria-hidden="true">
            <Store />
          </div>
          <h3>Chưa có thẻ bài trong kho</h3>
          <p>
            Ghé Gacha để thử vận may, mua gói từ Gacha Shop, hoặc nhận thẻ từ một
            giao dịch trên chợ.
          </p>
        </div>
      ) : (
        <div className="ds-market-catalogue">
          {filteredInventory.map(({ card, count }) => (
            <article key={card.id} className="ds-market-card">
              <div className="ds-market-plate">
                {card.imageUrl ? (
                  <Image
                    src={card.imageUrl}
                    alt={card.name}
                    fill
                    unoptimized
                    sizes="(max-width: 680px) 50vw, (max-width: 1100px) 33vw, 25vw"
                    className="ds-market-art"
                  />
                ) : (
                  <div className="ds-market-fallback">
                    <span aria-hidden="true">{card.icon}</span>
                    <span>{card.name}</span>
                  </div>
                )}

                <span className={`ds-stamp ds-market-rarity ${rarityTone(card.rarity)}`}>
                  {card.rarity}
                </span>
                <span className="ds-market-count" aria-label={`Số lượng ${count}`}>
                  ×{count}
                </span>
              </div>

              <div className="ds-market-card-body">
                <div className="ds-market-card-head">
                  <h3 className="ds-market-card-title">{card.name}</h3>
                  <span className="ds-market-element">{card.element}</span>
                </div>

                <p className="ds-market-stats">
                  <span>ATK <strong>{card.attack}</strong></span>
                  <span>DEF <strong>{card.defense}</strong></span>
                </p>

                <p className="ds-market-desc">
                  {card.description || "Thẻ bài chiến thuật A2OJ."}
                </p>
              </div>

              <div className="ds-market-card-foot ds-market-card-foot-stack">
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => onSelectListCard({ card, count })}
                >
                  <Store aria-hidden="true" />
                  Đăng bán lên chợ
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={dismantlingCardId === card.id}
                  className="ds-market-dismantle"
                  onClick={() => onDismantleCard(card.id)}
                >
                  <Hammer aria-hidden="true" />
                  {dismantlingCardId === card.id
                    ? "Đang tách…"
                    : "Tách lấy A2 Coin"}
                </Button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

function rarityTone(rarity: string) {
  switch (rarity) {
    case "UNCOMMON":
      return "ds-stamp-success";
    case "RARE":
      return "ds-stamp-accent";
    case "EPIC":
    case "LEGENDARY":
      return "ds-stamp-warning";
    case "SPECIAL":
      return "ds-stamp-danger";
    default:
      return "";
  }
}
