"use client";

import { RefreshCw } from "lucide-react";

type MarketTabId = "market" | "inventory" | "shop" | "convert" | "history";

export function MarketplaceHeader({
  coins,
  points,
  listingsCount,
  inventoryCount,
  activeTab,
  onTabChange,
  onOpenConvert,
}: {
  coins: number;
  points: number;
  listingsCount: number;
  inventoryCount: number;
  activeTab: MarketTabId;
  onTabChange: (tab: MarketTabId) => void;
  onOpenConvert: () => void;
}) {
  const tabs = [
    { id: "market", label: "Chợ thẻ", count: listingsCount },
    { id: "inventory", label: "Kho thẻ", count: inventoryCount },
    { id: "shop", label: "Gacha Shop", count: null },
    { id: "convert", label: "Đổi điểm", count: null },
    { id: "history", label: "Lịch sử", count: null },
  ] as const;

  return (
    <>
      <header className="ds-chapter ds-market-head">
        <div className="min-w-0">
          <p className="ds-chapter-mark">
            <strong>Chương 07</strong>
            <span aria-hidden="true">/</span>
            <span>Sổ mậu dịch</span>
          </p>
          <h1>Chợ thẻ &amp; tiền tệ</h1>
          <p className="ds-chapter-sub">
            Nơi điểm chuyên cần thành A2 Coin, thẻ trùng thành niêm yết và mỗi giao
            dịch được ghi lại như một dòng trong sổ.
          </p>
        </div>

        <div className="ds-chapter-aside ds-market-aside">
          <div className="ds-market-wallet">
            <div data-kind="coin">
              <span className="ds-market-wallet-label">Ví A2 Coin</span>
              <span className="ds-market-wallet-value">
                {coins.toLocaleString("vi-VN")}
              </span>
            </div>
            <div data-kind="point">
              <span className="ds-market-wallet-label">Điểm chuyên cần</span>
              <span className="ds-market-wallet-value">
                {points.toLocaleString("vi-VN")}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenConvert}
            className="ds-btn ds-btn-primary ds-btn-sm"
          >
            <RefreshCw aria-hidden="true" />
            Đổi sang A2C
          </button>
        </div>
      </header>

      <nav className="ds-market-tabs" aria-label="Khu vực chợ thẻ">
        {tabs.map((tab, index) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onTabChange(tab.id)}
              aria-pressed={isActive}
              data-active={isActive}
              className="ds-market-tab"
            >
              <span className="ds-market-tab-ord" aria-hidden="true">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span>{tab.label}</span>
              {tab.count !== null && (
                <span className="ds-market-tab-count">
                  {tab.count.toLocaleString("vi-VN")}
                </span>
              )}
            </button>
          );
        })}
      </nav>
    </>
  );
}
