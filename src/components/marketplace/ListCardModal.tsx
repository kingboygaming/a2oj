"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { Button } from "@/components/Button";
import { OwnedCardView } from "./types";

export function ListCardModal({
  selectedCardToList,
  listPriceCoins,
  onListPriceChange,
  listNotes,
  onListNotesChange,
  onClose,
  onSubmit,
  isSubmitting,
}: {
  selectedCardToList: OwnedCardView | null;
  listPriceCoins: number;
  onListPriceChange: (val: number) => void;
  listNotes: string;
  onListNotesChange: (val: string) => void;
  onClose: () => void;
  onSubmit: () => void;
  isSubmitting: boolean;
}) {
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);
  const submittingRef = useRef(isSubmitting);
  const isOpen = Boolean(selectedCardToList);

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

  if (!selectedCardToList || !mounted) return null;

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
        aria-labelledby="list-card-title"
        className="ds-modal"
      >
        <div className="ds-modal-head">
          <div className="min-w-0">
            <p className="ds-eyebrow">Niêm yết mới</p>
            <h3 id="list-card-title">Đăng bán: {selectedCardToList.card.name}</h3>
            <p className="ds-modal-sub">
              Thẻ sẽ xuất hiện công khai trên chợ để người khác mua bằng A2 Coin.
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
            <label htmlFor="list-card-price">Giá bán (A2 Coin)</label>
            <input
              id="list-card-price"
              type="number"
              min="1"
              max="1000000"
              value={listPriceCoins}
              onChange={(e) => onListPriceChange(Number(e.target.value))}
              className="ds-input ds-modal-number"
            />
          </div>

          <div className="ds-field">
            <label htmlFor="list-card-notes">
              Ghi chú cho người mua (tuỳ chọn)
            </label>
            <input
              id="list-card-notes"
              type="text"
              maxLength={100}
              placeholder="Thẻ trùng cần bán nhanh…"
              value={listNotes}
              onChange={(e) => onListNotesChange(e.target.value)}
              className="ds-input"
            />
          </div>
        </div>

        <div className="ds-modal-foot">
          <Button variant="ghost" size="sm" onClick={onClose} disabled={isSubmitting}>
            Huỷ
          </Button>
          <Button variant="primary" size="sm" onClick={onSubmit} disabled={isSubmitting}>
            {isSubmitting ? "Đang xử lý…" : "Xác nhận niêm yết"}
          </Button>
        </div>
      </div>
    </div>,
    document.body
  );
}
