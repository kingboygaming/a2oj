"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, useSyncExternalStore, type CSSProperties } from "react";
import { ArrowRight, BookOpen, Ticket, X } from "lucide-react";
import { Button } from "@/components/Button";

const ANNOUNCE_CARD_NAMES_KEY = "gacha-announce-card-names";
const ANNOUNCE_CARD_NAMES_EVENT = "gacha-announce-card-names-change";

function subscribeToCardNameAnnouncement(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(ANNOUNCE_CARD_NAMES_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(ANNOUNCE_CARD_NAMES_EVENT, callback);
  };
}

function getCardNameAnnouncementSetting() {
  return window.localStorage.getItem(ANNOUNCE_CARD_NAMES_KEY) !== "0";
}

type CardView = {
  id: string;
  name: string;
  rarity: string;
  description: string;
  category?: string;
  battleType?: string;
  attack?: number;
  defense?: number;
  manaCost?: number;
  level?: number;
  element?: string;
  icon?: string;
  imageUrl: string | null;
  count?: number;
  dropRate?: number;
  pityGuaranteed?: boolean;
};

type BannerView = {
  id: string;
  title: string;
  description: string;
  type: string;
  legendaryPity: number;
  startsAt: string | null;
  endsAt: string | null;
  cards: { card: CardView; dropRate: number }[];
};

const rarityNames: Record<string, string> = {
  COMMON: "Thường",
  UNCOMMON: "Không phổ biến",
  R: "Rare",
  SR: "Super Rare",
  SSR: "Super Special Rare",
  RARE: "Hiếm",
  EPIC: "Sử thi",
  LEGENDARY: "Huyền thoại",
  SPECIAL: "Đặc biệt",
};

export function GachaPageClient({
  banners,
  initialTickets,
  initialCollection,
  initialPityProgress,
  initialFeaturedCardId,
  signedIn,
}: {
  banners: BannerView[];
  initialTickets: number;
  initialCollection: CardView[];
  initialPityProgress: Record<string, number>;
  initialFeaturedCardId: string | null;
  signedIn: boolean;
}) {
  const [tickets, setTickets] = useState(initialTickets);
  const [collection, setCollection] = useState(initialCollection);
  const [pityProgress, setPityProgress] = useState(initialPityProgress);
  const [featuredCardId, setFeaturedCardId] = useState(initialFeaturedCardId);
  const [bannerId, setBannerId] = useState(banners[0]?.id ?? "");
  const [pulling, setPulling] = useState(false);
  const [revealed, setRevealed] = useState<CardView[]>([]);
  const [revealSkipped, setRevealSkipped] = useState(false);
  const announceCardNames = useSyncExternalStore(
    subscribeToCardNameAnnouncement,
    getCardNameAnnouncementSetting,
    () => true,
  );
  const [message, setMessage] = useState("");
  const [error, setError] = useState(false);
  const selectedBanner = banners.find((banner) => banner.id === bannerId);
  const featuredCard = collection.find((card) => card.id === featuredCardId) ?? null;
  const totalCards = collection.reduce((total, card) => total + (card.count ?? 1), 0);
  const battleCards = collection.filter((card) => card.category === "BATTLE").length;
  const legendaryCards = collection
    .filter((card) => ["LEGENDARY", "SSR", "SPECIAL"].includes(card.rarity))
    .reduce((total, card) => total + (card.count ?? 1), 0);

  useEffect(() => {
    if (revealed.length === 0) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setRevealed([]);
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [revealed.length]);

  function toggleCardNameAnnouncement() {
    const nextSetting = !announceCardNames;
    try {
      window.localStorage.setItem(ANNOUNCE_CARD_NAMES_KEY, nextSetting ? "1" : "0");
      window.dispatchEvent(new Event(ANNOUNCE_CARD_NAMES_EVENT));
    } catch {
      setError(true);
      setMessage("Không thể lưu cài đặt thông báo tên thẻ.");
    }
  }

  async function pull(quantity: 1 | 10) {
    if (!selectedBanner || tickets < quantity) return;
    setPulling(true);
    setMessage("");
    setError(false);
    setRevealed([]);
    setRevealSkipped(false);
    try {
      const response = await fetch("/api/gacha/pull", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bannerId: selectedBanner.id, quantity }),
      });
      const result = await response.json();
      if (!response.ok) {
        setError(true);
        setMessage(result.error ?? "Không thể quay thẻ.");
        return;
      }
      setTickets(result.tickets);
      setRevealed(result.cards);
      setPityProgress((current) => ({ ...current, [selectedBanner.id]: result.pity.failedPulls }));
      setCollection((current) => {
        const next = new Map(current.map((card) => [card.id, card]));
        for (const card of result.cards as CardView[]) {
          const existing = next.get(card.id);
          next.set(card.id, { ...card, count: (existing?.count ?? 0) + 1 });
        }
        return [...next.values()].sort((a, b) => a.name.localeCompare(b.name));
      });
    } catch {
      setError(true);
      setMessage("Không thể kết nối máy chủ.");
    } finally {
      setPulling(false);
    }
  }

  async function featureCard(cardId: string | null) {
    setMessage("");
    try {
      const response = await fetch("/api/gacha/featured", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cardId }),
      });
      const result = await response.json();
      if (!response.ok) {
        setError(true);
        setMessage(result.error ?? "Không thể cập nhật thẻ nổi bật.");
        return;
      }
      setError(false);
      setFeaturedCardId(cardId);
      setMessage(cardId ? "Đã đặt thẻ trưng bày trên hồ sơ." : "Đã bỏ thẻ trưng bày.");
    } catch {
      setError(true);
      setMessage("Không thể kết nối máy chủ.");
    }
  }

  const pity = selectedBanner ? (pityProgress[selectedBanner.id] ?? 0) : 0;
  const pityTarget = selectedBanner?.legendaryPity ?? 0;
  const pityRemaining = Math.max(0, pityTarget - pity);

  return (
    <div className="ds-gacha">
      <section className="ds-gacha-desk" aria-labelledby="gacha-ticket-heading">
        <div className="ds-gacha-counter">
          <h2 className="ds-eyebrow" id="gacha-ticket-heading">
            Lượt quay còn lại
          </h2>
          <p className="ds-gacha-ticket">
            <span className="ds-gacha-ticket-value">{tickets.toLocaleString("vi-VN")}</span>
            <span className="ds-gacha-ticket-unit">
              <Ticket aria-hidden="true" />
              vé
            </span>
          </p>
          <p className="ds-gacha-ticket-note">
            Mỗi lượt quay tiêu một vé. Giải bài tập hoặc mua gói ở Gacha Shop để bổ
            sung vé vào sổ.
          </p>
          {!signedIn ? (
            <Link href="/login" className="ds-btn ds-btn-primary ds-gacha-signin">
              Đăng nhập để quay
            </Link>
          ) : (
            <p className="ds-gacha-ticket-state">
              <span aria-hidden="true">●</span> Sẵn sàng quay
            </p>
          )}
        </div>

        <nav className="ds-gacha-banner-index" aria-labelledby="gacha-banners-heading">
          <div className="ds-gacha-banner-index-head">
            <h2 className="ds-eyebrow" id="gacha-banners-heading">
              Banner đang mở
            </h2>
            <span className="ds-gacha-banner-count">
              {banners.length.toLocaleString("vi-VN")} kỳ
            </span>
          </div>

          {banners.length === 0 ? (
            <p className="ds-gacha-banner-empty">
              Chưa có banner nào đang mở. Quay lại sau khi ban tổ chức phát hành kỳ
              mới.
            </p>
          ) : (
            <div className="ds-gacha-banner-list" role="group" aria-label="Chọn banner">
              {banners.map((banner, index) => {
                const isActive = banner.id === bannerId;
                const endsAt = banner.endsAt
                  ? new Date(banner.endsAt).toLocaleDateString("vi-VN")
                  : null;
                return (
                  <button
                    key={banner.id}
                    type="button"
                    onClick={() => {
                      setBannerId(banner.id);
                      setRevealed([]);
                    }}
                    aria-pressed={isActive}
                    data-active={isActive}
                    className="ds-gacha-banner-tab"
                  >
                    <span className="ds-gacha-banner-ord" aria-hidden="true">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="ds-gacha-banner-copy">
                      <span className="ds-gacha-banner-title">{banner.title}</span>
                      <span className="ds-gacha-banner-meta">
                        {banner.type === "LIMITED" ? "Giới hạn" : "Thường"}
                        {endsAt ? ` · đến ${endsAt}` : ""}
                      </span>
                    </span>
                    <span className="ds-gacha-banner-mark" aria-hidden="true">
                      {isActive ? "◆" : "◇"}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </nav>
      </section>

      {selectedBanner && (
        <section className="ds-gacha-stage" aria-labelledby="gacha-stage-title">
          <div className="ds-gacha-stage-head">
            <div className="min-w-0">
              <p className="ds-eyebrow">
                {selectedBanner.type === "LIMITED" ? "Banner giới hạn" : "Banner thường"}
              </p>
              <h2 id="gacha-stage-title">{selectedBanner.title}</h2>
              <p className="ds-gacha-stage-desc">
                {selectedBanner.description || "Thu thập những thẻ yêu thích của bạn."}
              </p>
            </div>

            <div className="ds-gacha-stage-aside">
              <span
                className={`ds-stamp ${
                  selectedBanner.type === "LIMITED" ? "ds-stamp-warning" : "ds-stamp-accent"
                }`}
              >
                {selectedBanner.type === "LIMITED" ? "Giới hạn" : "Thường"}
              </span>
              {selectedBanner.endsAt && (
                <p className="ds-gacha-stage-date">
                  Kết thúc{" "}
                  <strong>
                    {new Date(selectedBanner.endsAt).toLocaleString("vi-VN", {
                      day: "2-digit",
                      month: "2-digit",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </strong>
                </p>
              )}
            </div>
          </div>

          <div className="ds-gacha-stage-body">
            <div className="ds-gacha-draw">
              {pityTarget > 0 && (
                <div className="ds-gacha-pity">
                  <div className="ds-progress-meta">
                    <span>Pity huyền thoại</span>
                    <span>
                      {pity}/{pityTarget}
                    </span>
                  </div>
                  <div
                    className="ds-progress"
                    role="progressbar"
                    aria-label="Tiến độ pity huyền thoại"
                    aria-valuemin={0}
                    aria-valuemax={pityTarget}
                    aria-valuenow={Math.min(pity, pityTarget)}
                  >
                    <span
                      style={{ width: `${Math.min(100, (pity / pityTarget) * 100)}%` }}
                    />
                  </div>
                  <p className="ds-progress-note">
                    Còn {pityRemaining} lượt đến lần bảo đảm huyền thoại.
                  </p>
                </div>
              )}

              <div className="ds-gacha-actions">
                <Button
                  variant="primary"
                  size="lg"
                  disabled={!signedIn || pulling || tickets < 1}
                  onClick={() => pull(1)}
                >
                  {pulling ? "Đang quay…" : "Quay 1 lần"}
                  <span className="ds-gacha-cost">1 vé</span>
                </Button>
                <Button
                  variant="secondary"
                  size="lg"
                  disabled={!signedIn || pulling || tickets < 10}
                  onClick={() => pull(10)}
                >
                  {pulling ? "Đang quay…" : "Quay 10 lần"}
                  <span className="ds-gacha-cost">10 vé</span>
                </Button>
              </div>

              {!signedIn && (
                <p className="ds-gacha-draw-note">
                  Bạn cần <Link href="/login">đăng nhập</Link> để dùng vé và lưu thẻ
                  vào sổ sưu tầm.
                </p>
              )}

              <label className="ds-gacha-setting">
                <input
                  type="checkbox"
                  checked={announceCardNames}
                  onChange={toggleCardNameAnnouncement}
                />
                <span>Thông báo tên thẻ sau khi quay</span>
              </label>
            </div>

            <aside className="ds-gacha-rates" aria-labelledby="gacha-rates-title">
              <div className="ds-gacha-rates-head">
                <h3 id="gacha-rates-title">Tỉ lệ trong banner</h3>
                <span>{selectedBanner.cards.length.toLocaleString("vi-VN")} thẻ</span>
              </div>
              <ul className="ds-gacha-rate-list">
                {selectedBanner.cards.map(({ card, dropRate }) => (
                  <li key={card.id}>
                    <span className="ds-gacha-rate-name">{card.name}</span>
                    <span className="ds-gacha-rate-rarity">
                      {card.category === "BATTLE"
                        ? card.battleType === "SPELL"
                          ? "Phép"
                          : card.battleType === "TRAP"
                            ? "Bẫy"
                            : "Quái vật"
                        : "Sưu tầm"}
                      {" · "}
                      {rarityNames[card.rarity] ?? card.rarity}
                    </span>
                    <span className="ds-gacha-rate-value">{dropRate}%</span>
                  </li>
                ))}
              </ul>
            </aside>
          </div>
        </section>
      )}

      {pulling && (
        <section aria-live="polite" className="gacha-pull-stage ds-gacha-pulling">
          <div className="gacha-pull-aura" aria-hidden="true" />
          <div className="ds-gacha-sigil">
            <span className="gacha-pull-sigil" aria-hidden="true">
              ✦
            </span>
          </div>
          <p className="ds-gacha-pulling-title">Đang mở thẻ…</p>
          <p className="ds-gacha-pulling-note">Vận may đang đến.</p>
        </section>
      )}

      {message && (
        <p
          role={error ? "alert" : "status"}
          className="ds-gacha-message"
          data-kind={error ? "error" : "success"}
        >
          {message}
        </p>
      )}

      {revealed.length > 0 && (
        <div
          className="gacha-reveal-backdrop ds-gacha-reveal-overlay"
          onClick={(event) => {
            if (event.target === event.currentTarget) setRevealed([]);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="gacha-reveal-title"
            className="gacha-reveal-dialog ds-gacha-reveal"
          >
            <div className="ds-gacha-reveal-head">
              <div className="min-w-0">
                <p className="ds-eyebrow">Kết quả vòng quay</p>
                <h2 id="gacha-reveal-title">Thẻ vừa nhận</h2>
                <p className="ds-gacha-reveal-sub">
                  {revealed.length} thẻ đã được ghi vào sổ sưu tầm của bạn.
                </p>
              </div>
              <div className="ds-gacha-reveal-actions">
                {!revealSkipped && (
                  <Button variant="ghost" size="sm" onClick={() => setRevealSkipped(true)}>
                    Bỏ qua hiệu ứng
                  </Button>
                )}
                <button
                  type="button"
                  autoFocus
                  onClick={() => setRevealed([])}
                  className="ds-modal-close"
                  aria-label="Đóng kết quả quay"
                >
                  <X aria-hidden="true" />
                </button>
              </div>
            </div>

            {announceCardNames && (
              <p role="status" aria-live="polite" className="ds-gacha-reveal-announce">
                Bạn nhận được: {revealed.map((card) => card.name).join(", ")}
              </p>
            )}

            <div className="ds-gacha-reveal-grid">
              {revealed.map((card, index) => (
                <CardTile
                  key={`${card.id}-${index}`}
                  card={card}
                  revealIndex={revealSkipped ? undefined : index}
                />
              ))}
            </div>
          </section>
        </div>
      )}

      <section className="ds-index-section" aria-labelledby="gacha-collection-heading">
        <div className="ds-section-head">
          <div>
            <p className="ds-eyebrow">Sổ sưu tầm</p>
            <h2 id="gacha-collection-heading">Bộ sưu tập</h2>
          </div>
          <div className="ds-gacha-collection-actions">
            {featuredCard && (
              <span className="ds-stamp ds-stamp-accent">
                Trưng bày: {featuredCard.name}
              </span>
            )}
            {battleCards > 0 && (
              <Link href="/battle/deck" className="ds-gacha-deck-link">
                Xây bộ bài PvP
                <ArrowRight aria-hidden="true" />
              </Link>
            )}
            {featuredCardId && (
              <button
                type="button"
                onClick={() => featureCard(null)}
                className="ds-gacha-text-action"
              >
                Bỏ thẻ nổi bật
              </button>
            )}
          </div>
        </div>

        <div className="ds-figures ds-gacha-figures">
          <div className="ds-figure">
            <span className="ds-figure-label">Tổng thẻ</span>
            <span className="ds-figure-value">{totalCards.toLocaleString("vi-VN")}</span>
            <span className="ds-figure-meta">bản sao trong sổ</span>
          </div>
          <div className="ds-figure">
            <span className="ds-figure-label">Loại thẻ</span>
            <span className="ds-figure-value">{collection.length.toLocaleString("vi-VN")}</span>
            <span className="ds-figure-meta">mục sưu tầm riêng</span>
          </div>
          <div className="ds-figure">
            <span className="ds-figure-label">Thẻ chiến đấu</span>
            <span className="ds-figure-value">{battleCards.toLocaleString("vi-VN")}</span>
            <span className="ds-figure-meta">dùng được trong PvP</span>
          </div>
          <div className="ds-figure">
            <span className="ds-figure-label">Huyền thoại</span>
            <span className="ds-figure-value">{legendaryCards.toLocaleString("vi-VN")}</span>
            <span className="ds-figure-meta">thẻ cấp cao nhất</span>
          </div>
        </div>

        {collection.length === 0 ? (
          <div className="ds-empty ds-gacha-empty">
            <div className="ds-empty-mark" aria-hidden="true">
              <BookOpen />
            </div>
            <h3>Chưa có thẻ trong sổ</h3>
            <p>
              Hoàn thành bài tập hoặc quay banner để bắt đầu sưu tập. Thẻ chiến đấu
              mở khóa bộ bài PvP.
            </p>
          </div>
        ) : (
          <ul className="ds-gacha-collection">
            {collection.map((card) => (
              <li key={card.id} className="ds-gacha-set">
                <CardTile card={card} />
                {card.category !== "BATTLE" && (
                  <Button
                    variant={featuredCardId === card.id ? "primary" : "ghost"}
                    size="sm"
                    className="ds-gacha-feature"
                    onClick={() => featureCard(card.id)}
                  >
                    {featuredCardId === card.id
                      ? "Đang trưng bày"
                      : "Trưng bày trên hồ sơ"}
                  </Button>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function CardTile({ card, revealIndex }: { card: CardView; revealIndex?: number }) {
  const isRare = ["EPIC", "LEGENDARY", "SPECIAL", "SSR"].includes(card.rarity);
  const tile = (
    <article
      className={`ds-gacha-card ${revealIndex !== undefined && isRare ? "gacha-card-rare" : ""}`}
    >
      <div className="ds-gacha-plate">
        {card.imageUrl ? (
          <Image
            src={card.imageUrl}
            alt={card.name}
            fill
            unoptimized
            sizes="(max-width: 640px) 45vw, 180px"
            className="ds-gacha-art"
          />
        ) : (
          <div className="ds-gacha-fallback" aria-label={card.name}>
            <span aria-hidden="true">{card.icon || "🃏"}</span>
          </div>
        )}
        <span className={`ds-stamp ds-gacha-rarity ${rarityTone(card.rarity)}`}>
          {rarityNames[card.rarity] ?? card.rarity}
        </span>
        {card.count && card.count > 1 && (
          <span className="ds-gacha-count" aria-label={`Số lượng ${card.count}`}>
            ×{card.count}
          </span>
        )}
        {card.pityGuaranteed && (
          <span className="ds-stamp ds-stamp-warning ds-gacha-pity-stamp">
            Pity bảo đảm
          </span>
        )}
      </div>

      <div className="ds-gacha-card-body">
        <h3 className="ds-gacha-card-title">{card.name}</h3>
        <p className="ds-gacha-card-line">
          {card.category === "BATTLE"
            ? card.battleType === "SPELL"
              ? "Thẻ phép"
              : card.battleType === "TRAP"
                ? "Thẻ bẫy"
                : `Quái vật · ATK ${card.attack ?? 0} / DEF ${card.defense ?? 0}`
            : "Thẻ sưu tầm"}
          {card.category === "BATTLE" && ` · ${card.manaCost ?? 0} mana`}
        </p>
        {card.description && (
          <p className="ds-gacha-card-desc">{card.description}</p>
        )}
      </div>
    </article>
  );

  if (revealIndex === undefined) return tile;

  return (
    <div
      className="gacha-card-perspective"
      style={{ "--gacha-reveal-delay": `${Math.min(revealIndex, 9) * 100}ms` } as CSSProperties}
    >
      <div className="gacha-card-flip">
        <div className="gacha-card-back" aria-hidden="true">
          <span className="ds-gacha-card-back-sigil">✦</span>
          <span className="ds-gacha-card-back-mark">A2OJ</span>
        </div>
        {tile}
      </div>
    </div>
  );
}

function rarityTone(rarity: string) {
  switch (rarity) {
    case "UNCOMMON":
    case "R":
      return "ds-stamp-success";
    case "RARE":
    case "SR":
      return "ds-stamp-accent";
    case "EPIC":
    case "LEGENDARY":
    case "SSR":
      return "ds-stamp-warning";
    case "SPECIAL":
      return "ds-stamp-danger";
    default:
      return "";
  }
}
