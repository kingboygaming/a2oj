"use client";

import { Backpack, Box, Crown, Ticket, type LucideIcon } from "lucide-react";
import { Button } from "@/components/Button";

type Pack = {
  id: string;
  tag: string;
  icon: LucideIcon;
  title: string;
  description: string;
  price: number;
};

const PACKS: Pack[] = [
  {
    id: "single_ticket",
    tag: "Gói cơ bản",
    icon: Ticket,
    title: "1 vé quay Gacha",
    description:
      "Dùng để quay thẻ tại bất kỳ banner gacha đang hoạt động.",
    price: 150,
  },
  {
    id: "starter_bundle",
    tag: "Gói ưu đãi",
    icon: Backpack,
    title: "Túi tân thủ · 10 vé",
    description:
      "Mười vé quay gacha, tặng kèm một thẻ hiếm (Rare) ngẫu nhiên vào kho.",
    price: 1200,
  },
  {
    id: "booster_box",
    tag: "Gói master",
    icon: Box,
    title: "Hộp thẻ master",
    description:
      "Ba mươi vé quay, kèm chắc chắn một thẻ sử thi (Epic) cho sàn đấu bài.",
    price: 3200,
  },
  {
    id: "exclusive_legendary",
    tag: "Độc quyền",
    icon: Crown,
    title: "Rương huyền thoại",
    description:
      "Chắc chắn nhận một thẻ huyền thoại (Legendary) với chỉ số cực mạnh.",
    price: 6000,
  },
];

export function ShopTab({
  onPurchase,
}: {
  onPurchase: (packId: string) => void;
}) {
  return (
    <section className="ds-index-section" aria-labelledby="shop-heading">
      <div className="ds-section-head">
        <div>
          <p className="ds-eyebrow">Quầy hàng</p>
          <h2 id="shop-heading">Gói Gacha &amp; thẻ độc quyền</h2>
        </div>
        <span className="ds-section-index">Thanh toán bằng A2 Coin</span>
      </div>

      <div className="ds-market-packs">
        {PACKS.map((pack) => {
          const Icon = pack.icon;
          return (
            <article key={pack.id} className="ds-market-pack">
              <div className="ds-market-pack-head">
                <span className="ds-market-pack-icon" aria-hidden="true">
                  <Icon />
                </span>
                <span className="ds-stamp ds-stamp-accent">{pack.tag}</span>
              </div>

              <h3 className="ds-market-pack-title">{pack.title}</h3>
              <p className="ds-market-pack-desc">{pack.description}</p>

              <div className="ds-market-pack-foot">
                <div className="ds-market-price">
                  <span className="ds-market-price-label">Giá bán</span>
                  <span className="ds-market-price-value">
                    {pack.price.toLocaleString("vi-VN")}
                    <small>A2C</small>
                  </span>
                </div>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => onPurchase(pack.id)}
                >
                  Mua gói
                </Button>
              </div>
            </article>
          );
        })}
      </div>

      <p className="ds-ledger-note">
        Giải bài tập hoặc đổi điểm chuyên cần để có thêm A2 Coin. Gói đã mua được mở
        ngay trong hộp quà, vật phẩm chuyển thẳng vào kho thẻ.
      </p>
    </section>
  );
}
