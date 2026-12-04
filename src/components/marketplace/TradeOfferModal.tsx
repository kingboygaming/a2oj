"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { Button } from "@/components/Button";
import { MarketListingView, OwnedCardView } from "./types";

export function TradeOfferModal({
  tradeTargetListing,
  myCards,
  offeredCardId,
  onOfferedCardChange,
  offeredCoins,
  onOfferedCoinsChange,
  tradeMessage,
  onTradeMessageChange,
  onClose,
  onSubmit,
  isSubmitting,
  coins,
}: {
  tradeTargetListing: MarketListingView | null;
  myCards: OwnedCardView[];
  offeredCardId: string;
  onOfferedCardChange: (val: string) => void;
  offeredCoins: number;
  onOfferedCoinsChange: (val: number) => void;
  tradeMessage: string;
  onTradeMessageChange: (val: string) => void;
  onClose: () => void;
  onSubmit: () => void;
  isSubmitting: boolean;
  coins: number;
}) {
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);
  const submittingRef = useRef(isSubmitting);
  const isOpen = Boolean(tradeTargetListing);

  useEffect(() => {
    closeRef.current = onClose;
    submittingRef.current = isSubmitting;
  }, [onClose, isSubmitting]);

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
      if (e.key === "Escape" && !submittingRef.current) {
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

  if (!tradeTargetListing || !mounted) return null;

  return createPortal(
    <div
      className="ds-modal-overlay"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isSubmitting) {
          onClose();
        }
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="trade-offer-title"
        className="ds-modal ds-modal-wide"
      >
        <div className="ds-modal-head">
          <div className="min-w-0">
            <p className="ds-eyebrow">Đề nghị trao đổi</p>
            <h3 id="trade-offer-title">
              Đổi lấy: {tradeTargetListing.card.name}
            </h3>
            <p className="ds-modal-sub">
              Chọn một thẻ trong kho của bạn để gửi tới{" "}
              @{tradeTargetListing.seller.username}.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="ds-modal-close"
            aria-label="Đóng"
          >
            <X aria-hidden="true" />
          </button>
        </div>

        <div className="ds-modal-body">
          <div className="ds-field">
            <label htmlFor="trade-offer-card">Thẻ bài của bạn đem đổi</label>
            <select
              id="trade-offer-card"
              value={offeredCardId}
              onChange={(e) => onOfferedCardChange(e.target.value)}
              className="ds-select"
            >
              <option value="">-- Chọn một thẻ bài --</option>
              {myCards.map((item) => (
                <option key={item.card.id} value={item.card.id}>
                  [{item.card.rarity}] {item.card.name} (Có {item.count})
                </option>
              ))}
            </select>
          </div>

          <div className="ds-field">
            <label htmlFor="trade-offer-coins">
              Đính kèm thêm A2 Coin (tuỳ chọn)
            </label>
            <input
              id="trade-offer-coins"
              type="number"
              min="0"
              max={coins}
              value={offeredCoins}
              onChange={(e) => onOfferedCoinsChange(Number(e.target.value))}
              className="ds-input ds-modal-number"
            />
          </div>

          <div className="ds-field">
            <label htmlFor="trade-offer-message">Lời nhắn cho người bán</label>
            <input
              id="trade-offer-message"
              type="text"
              placeholder="Mình đổi thẻ này được không bạn?"
              value={tradeMessage}
              onChange={(e) => onTradeMessageChange(e.target.value)}
              className="ds-input"
            />
          </div>
        </div>

        <div className="ds-modal-foot">
          <Button variant="ghost" size="sm" onClick={onClose} disabled={isSubmitting}>
            Đóng
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={onSubmit}
            disabled={!offeredCardId || isSubmitting}
          >
            {isSubmitting ? "Đang gửi…" : "Gửi đề nghị đổi"}
          </Button>
        </div>
      </div>
    </div>,
    document.body
  );
}
