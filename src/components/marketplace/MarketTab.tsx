"use client";

import { Search } from "lucide-react";
import { MarketListingView } from "./types";
import { ListingCard } from "./ListingCard";

const RARITY_FILTERS = ["ALL", "COMMON", "UNCOMMON", "RARE", "EPIC", "LEGENDARY"] as const;

export function MarketTab({
  listings,
  searchQuery,
  onSearchChange,
  selectedRarity,
  onRarityChange,
  currentUserId,
  onBuyNow,
  onTradeOffer,
  onCancelListing,
}: {
  listings: MarketListingView[];
  searchQuery: string;
  onSearchChange: (q: string) => void;
  selectedRarity: string;
  onRarityChange: (r: string) => void;
  currentUserId: string | null;
  onBuyNow: (listing: MarketListingView) => void;
  onTradeOffer: (listing: MarketListingView) => void;
  onCancelListing: (id: string) => void;
}) {
  const filteredListings = listings.filter((item) => {
    const matchSearch =
      !searchQuery ||
      item.card.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.seller.displayName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchRarity = selectedRarity === "ALL" || item.card.rarity === selectedRarity;
    return matchSearch && matchRarity;
  });

  return (
    <section className="ds-index-section" aria-labelledby="market-listings-heading">
      <div className="ds-section-head">
        <div>
          <p className="ds-eyebrow">Niêm yết đang mở</p>
          <h2 id="market-listings-heading">Sổ rao bán</h2>
        </div>
        <span className="ds-section-index">
          {filteredListings.length.toLocaleString("vi-VN")} /{" "}
          {listings.length.toLocaleString("vi-VN")} niêm yết
        </span>
      </div>

      <div className="ds-market-toolbar">
        <div className="ds-field">
          <label className="ds-label" htmlFor="market-search">
            Tìm theo tên thẻ hoặc người bán
          </label>
          <div className="ds-search-wrap">
            <Search aria-hidden="true" />
            <input
              id="market-search"
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Ví dụ: Dragon, hoặc tên người bán…"
              className="ds-input"
            />
          </div>
        </div>

        <div className="ds-market-filters" role="group" aria-label="Lọc theo độ hiếm">
          {RARITY_FILTERS.map((rarity) => (
            <button
              key={rarity}
              type="button"
              onClick={() => onRarityChange(rarity)}
              aria-pressed={selectedRarity === rarity}
              data-active={selectedRarity === rarity}
              className="ds-market-filter"
            >
              {rarity === "ALL" ? "Tất cả" : rarity}
            </button>
          ))}
        </div>
      </div>

      {filteredListings.length === 0 ? (
        <div className="ds-empty">
          <div className="ds-empty-mark" aria-hidden="true">
            <Search />
          </div>
          <h3>Chưa có thẻ nào phù hợp</h3>
          <p>
            Hãy nới điều kiện lọc, hoặc mở kho thẻ của bạn và đăng bán mục đầu tiên
            lên chợ.
          </p>
        </div>
      ) : (
        <div className="ds-market-catalogue">
          {filteredListings.map((listing) => (
            <ListingCard
              key={listing.id}
              listing={listing}
              currentUserId={currentUserId}
              onBuyNow={onBuyNow}
              onTradeOffer={onTradeOffer}
              onCancelListing={onCancelListing}
            />
          ))}
        </div>
      )}

      <p className="ds-ledger-note">
        Người bán niêm yết thẻ bằng A2 Coin; người mua có thể trả thẳng hoặc gửi đề
        nghị đổi bằng thẻ khác. Mọi giao dịch hoàn tất sẽ được ghi vào lịch sử.
      </p>
    </section>
  );
}
