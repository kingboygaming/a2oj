"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useRef, useCallback, useEffect } from "react";
import { ChevronDown, Compass, Gift, Globe2, ShoppingBag, Swords } from "lucide-react";
import { useClickOutside } from "@/hooks/useClickOutside";

const entertainmentLinks = [
  {
    href: "/world",
    label: "Thế giới",
    description: "Xây căn cứ và tham gia sự kiện",
    icon: Globe2,
  },
  {
    href: "/chess",
    label: "Chess Arena",
    description: "Đấu cờ vua trực tiếp",
    icon: Swords,
  },
  {
    href: "/battle",
    label: "Đấu bài PvP",
    description: "Tạo phòng hoặc tham gia",
    icon: Swords,
  },
  {
    href: "/market",
    label: "Chợ thẻ & Shop",
    description: "Trao đổi thẻ và điểm AC",
    icon: ShoppingBag,
  },
  {
    href: "/gacha",
    label: "Gacha",
    description: "Quay thưởng và bộ sưu tập thẻ",
    icon: Gift,
  },
];

export function EntertainmentMenu() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const hasActiveLink = entertainmentLinks.some(
    ({ href }) => pathname === href || pathname.startsWith(`${href}/`),
  );

  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useClickOutside<HTMLDivElement>({
    enabled: open,
    onClose: () => setOpen(false),
  });

  // Reveal the panel with a spring when opened; move keyboard focus into it.
  useEffect(() => {
    if (!open) return;
    const panel = menuRef.current;
    const first = panel?.querySelector<HTMLAnchorElement>('a[role="menuitem"]');
    first?.focus();
  }, [open, menuRef]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (!open) return;
      const panel = menuRef.current;
      const items = panel?.querySelectorAll<HTMLAnchorElement>('a[role="menuitem"]');
      if (!items?.length) return;

      const current = document.activeElement;
      const currentIndex = Array.from(items).indexOf(current as HTMLAnchorElement);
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
        aria-controls="entertainment-dropdown"
        className="ds-nav-link"
        data-menu="true"
        data-active={hasActiveLink}
      >
        <Compass aria-hidden="true" />
        <span>Khám phá</span>
        <ChevronDown
          aria-hidden="true"
          data-open={open}
          className="u413-chevron"
        />
      </button>

      {open && (
        <div
          id="entertainment-dropdown"
          role="menu"
          className="u413-panel ds-mobile-panel"
          style={{ left: 0, right: "auto", width: 280 }}
        >
          <div className="ds-mobile-group-label">Khu vực giải trí</div>
          {entertainmentLinks.map(({ href, label, description, icon: Icon }, index) => (
            <Link
              key={href}
              href={href}
              prefetch={true}
              onClick={() => setOpen(false)}
              className="u413-item ds-mobile-link"
              role="menuitem"
              aria-current={pathname === href ? "page" : undefined}
              style={{
                "--u413-item-duration": "140ms",
                "--u413-item-delay": `${index * 60}ms`,
              } as React.CSSProperties}
            >
              <Icon aria-hidden="true" />
              <span className="min-w-0">
                <span className="block font-semibold">{label}</span>
                <span className="block text-xs text-[var(--ds-muted)]">{description}</span>
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
