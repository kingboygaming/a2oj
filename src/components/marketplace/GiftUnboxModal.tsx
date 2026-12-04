"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import Link from "next/link";
import { Gift, Sparkles, Ticket, X } from "lucide-react";
import { Button } from "@/components/Button";

export type UnboxResult = {
  itemName: string;
  packId?: string;
  ticketsAwarded: number;
  awardedCards: Array<{
    id: string;
    name: string;
    rarity: string;
    description?: string;
    attack?: number;
    defense?: number;
    element?: string;
    icon?: string;
    imageUrl?: string | null;
  }>;
};

export function GiftUnboxModal({
  result,
  onClose,
  onGoToInventory,
}: {
  result: UnboxResult | null;
  onClose: () => void;
  onGoToInventory: () => void;
}) {
  const resultKey = result
    ? `${result.itemName}|${result.packId ?? ""}|${result.ticketsAwarded}|${result.awardedCards.map((card) => card.id).join(",")}`
    : "";
  const [openedResultKey, setOpenedResultKey] = useState<string | null>(null);
  const isOpened = openedResultKey === resultKey;
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);
  const isOpen = Boolean(result);

  useEffect(() => {
    closeRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!isOpen || !mounted) return;
    const trigger = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const dialog = dialogRef.current;
    const getFocusable = () =>
      Array.from(
        dialog?.querySelectorAll<HTMLElement>(
          'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href], [tabindex="0"]:not([tabindex="-1"])'
        ) ?? [],
      ).filter((element) => element.getClientRects().length > 0);
    getFocusable()[0]?.focus();

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        closeRef.current();
        return;
      }
      if (e.key !== "Tab") return;
      const focusable = getFocusable();
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (!dialog?.contains(document.activeElement)) {
        e.preventDefault();
        (e.shiftKey ? last : first).focus();
      } else if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      if (trigger?.isConnected) trigger.focus();
    };
  }, [isOpen, mounted]);

  useEffect(() => {
    if (!isOpen || !mounted) return;
    dialogRef.current?.querySelector<HTMLElement>("button:not([disabled]), a[href]")?.focus();
  }, [isOpened, isOpen, mounted]);

  if (!result || !mounted) return null;

  return createPortal(
    <div
      className="ds-modal-overlay"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="gift-unbox-title"
        className="ds-modal ds-modal-wide ds-unbox"
      >
        <button
          type="button"
          onClick={onClose}
          className="ds-modal-close ds-unbox-close"
          aria-label="Đóng"
        >
          <X aria-hidden="true" />
        </button>

        {!isOpened ? (
          <div className="ds-unbox-cover">
            <p className="ds-stamp ds-stamp-warning">
              <Sparkles aria-hidden="true" /> Phần thưởng mới đổi
            </p>
            <h2 id="gift-unbox-title" className="ds-unbox-title">
              {result.itemName}
            </h2>
            <p className="ds-unbox-deck">
              Gói quà đã về tới tài khoản. Mở niêm phong để xem vật phẩm bên trong.
            </p>

            <div className="ds-unbox-seal" aria-hidden="true">
              <span className="ds-unbox-seal-ring" />
              <Gift />
            </div>

            <Button
              variant="primary"
              size="lg"
              className="ds-unbox-open"
              onClick={() => setOpenedResultKey(resultKey)}
            >
              Mở niêm phong
            </Button>
          </div>
        ) : (
          renderOpenedView()
        )}
      </div>
    </div>,
    document.body
  );

  function renderOpenedView() {
    if (!result) return null;
    return (
      <div className="ds-unbox-opened">
        <div className="ds-unbox-heading">
          <p className="ds-stamp ds-stamp-success">
            <Sparkles aria-hidden="true" /> Đã khui
          </p>
          <h2 id="gift-unbox-title" className="ds-unbox-title">
            Khui quà thành công
          </h2>
          <p className="ds-unbox-deck">
            Vật phẩm đã được chuyển thẳng vào tài khoản của bạn.
          </p>
        </div>

        {result.ticketsAwarded > 0 && (
          <div className="ds-unbox-ticket-row">
            <span className="ds-unbox-ticket-mark" aria-hidden="true">
              <Ticket />
            </span>
            <div>
              <span className="ds-unbox-ticket-label">Vé vòng quay</span>
              <strong>+{result.ticketsAwarded} vé quay Gacha</strong>
            </div>
            <Link href="/gacha" className="ds-btn ds-btn-sm ds-btn-secondary">
              Quay ngay
            </Link>
          </div>
        )}

        {result.awardedCards && result.awardedCards.length > 0 && (
          <div className="ds-unbox-cards">
            <p className="ds-eyebrow">Thẻ bài nhận được</p>
            <ul>
              {result.awardedCards.map((card) => (
                <li key={card.id} className="ds-unbox-card">
                  <div className="ds-unbox-card-art">
                    {card.imageUrl ? (
                      <Image
                        src={card.imageUrl}
                        alt={card.name}
                        fill
                        unoptimized
                        className="object-cover"
                      />
                    ) : (
                      <span aria-hidden="true">{card.icon || "🎴"}</span>
                    )}
                  </div>
                  <div className="ds-unbox-card-body">
                    <span className={`ds-stamp ${rarityTone(card.rarity)}`}>
                      {card.rarity}
                    </span>
                    <h3>{card.name}</h3>
                    {card.attack !== undefined && card.defense !== undefined && (
                      <p className="ds-market-stats">
                        <span>ATK <strong>{card.attack}</strong></span>
                        <span>DEF <strong>{card.defense}</strong></span>
                        {card.element && <span>Hệ {card.element}</span>}
                      </p>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="ds-unbox-foot">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              onClose();
              onGoToInventory();
            }}
          >
            Xem trong kho thẻ
          </Button>
          {result.ticketsAwarded > 0 ? (
            <Button variant="primary" size="sm" href="/gacha">
              Đi đến vòng quay Gacha
            </Button>
          ) : (
            <Button variant="primary" size="sm" onClick={onClose}>
              Hoàn tất
            </Button>
          )}
        </div>
      </div>
    );
  }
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
