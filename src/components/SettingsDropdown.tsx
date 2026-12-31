"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { useClickOutside } from "@/hooks/useClickOutside";
import { BackgroundPicker } from "./BackgroundPicker";
import { LedToggle } from "./LedToggle";
import { SoundToggle } from "./SoundToggle";
import { SeasonalControl } from "./SeasonalControl";
import { Settings as SettingsIcon } from "lucide-react";

export function SettingsDropdown({ isAdmin = false }: { isAdmin?: boolean }) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useClickOutside<HTMLDivElement>({
    enabled: open,
    onClose: () => setOpen(false),
  });

  // Reveal the panel with a spring when opened; move keyboard focus into it.
  useEffect(() => {
    if (!open) return;
    const panel = menuRef.current;
    const first = panel?.querySelector<HTMLButtonElement>('button[role="menuitem"]');
    first?.focus();
  }, [open, menuRef]);

  // SeasonalBadge requests opening the seasonal controls group.
  useEffect(() => {
    const onOpenSeasonal = () => {
      if (!menuRef.current?.getClientRects().length) return;
      setOpen(true);
      window.requestAnimationFrame(() => {
        menuRef.current?.querySelector<HTMLElement>("[data-seasonal-controls]")?.scrollIntoView({ block: "nearest" });
      });
    };
    window.addEventListener("a2oj:open-seasonal-panel", onOpenSeasonal);
    return () => window.removeEventListener("a2oj:open-seasonal-panel", onOpenSeasonal);
  }, [menuRef]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (!open) return;
      const panel = menuRef.current;
      const items = panel?.querySelectorAll<HTMLButtonElement>('button[role="menuitem"]');
      if (!items?.length) return;

      const current = document.activeElement;
      const currentIndex = Array.from(items).indexOf(current as HTMLButtonElement);
      let next = currentIndex;

      switch (e.key) {
        case "ArrowDown":
          e.preventDefault();
          next = Math.min(currentIndex + 1, items.length - 1);
          break;
        case "ArrowUp":
          e.preventDefault();
          next = Math.max(currentIndex - 1, 0);
          break;
        case "Home":
          e.preventDefault();
          next = 0;
          break;
        case "End":
          e.preventDefault();
          next = items.length - 1;
          break;
        case "Escape":
          e.preventDefault();
          setOpen(false);
          triggerRef.current?.focus();
          return;
        default:
          return;
      }

      items[next]?.focus();
    },
    [open, menuRef],
  );

  return (
    <div ref={menuRef} className="relative shrink-0">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        onKeyDown={handleKeyDown}
        aria-expanded={open}
        aria-haspopup="true"
        aria-controls="settings-dropdown"
        className="ds-nav-link"
        data-menu="true"
      >
        <SettingsIcon aria-hidden="true" />
        <span>Cài đặt</span>
      </button>

      {open && (
        <div
          id="settings-dropdown"
          role="menu"
          className="u413-panel ds-mobile-panel"
          style={{ left: 0, right: "auto", width: 280 }}
        >
          <div className="ds-mobile-group-label">Tùy chỉnh trải nghiệm</div>
          
          {/* Background Settings (admin only) */}
          {isAdmin && (
            <div className="mb-4 rounded-lg border border-[var(--line)] bg-[var(--background)] p-3">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-semibold text-[var(--navy)]">🎨 Hình nền</span>
                <BackgroundPicker />
              </div>
            </div>
          )}

          {/* Sound Settings */}
          <div className="mb-4 rounded-lg border border-[var(--line)] bg-[var(--background)] p-3">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-semibold text-[var(--navy)]">🔊 Âm thanh</span>
              <SoundToggle />
            </div>
          </div>

          {/* RGB LED Settings */}
          <div className="rounded-lg border border-[var(--line)] bg-[var(--background)] p-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-[var(--navy)]">💡 LED RGB</span>
              <LedToggle />
            </div>
          </div>

          {/* Seasonal Experience */}
          <div data-seasonal-controls className="mt-4 rounded-lg border border-[var(--line)] bg-[var(--background)] p-3">
            <SeasonalControl />
          </div>
        </div>
      )}
    </div>
  );
}
