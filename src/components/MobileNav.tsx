"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  BookOpen,
  ChartNoAxesColumn,
  Gamepad2,
  Gift,
  Home,
  Menu,
  Shield,
  ShoppingCart,
  Swords,
  Trophy,
  UserRound,
  Users,
  X,
} from "lucide-react";
import { useClickOutside } from "@/hooks/useClickOutside";
import { SeasonalControl } from "./SeasonalControl";

const groups = [
  {
    label: "Tổng quan",
    links: [
      { href: "/", label: "Bảng điều khiển", icon: Home },
      { href: "/leaderboard", label: "Bảng xếp hạng", icon: Trophy },
    ],
  },
  {
    label: "Học",
    links: [
      { href: "/problems", label: "Kho bài tập", icon: BookOpen },
      { href: "/status", label: "Bài nộp", icon: ChartNoAxesColumn },
      { href: "/lessons", label: "Tạo bài học", icon: BookOpen },
    ],
  },
  {
    label: "Thi đấu",
    links: [
      { href: "/contests", label: "Kỳ thi", icon: Trophy },
      { href: "/contests/practice", label: "Luyện tập", icon: Swords },
    ],
  },
  {
    label: "Cộng đồng",
    links: [
      { href: "/users", label: "Thành viên", icon: Users },
      { href: "/profile", label: "Hồ sơ của tôi", icon: UserRound },
    ],
  },
  {
    label: "Giải trí",
    links: [
      { href: "/world", label: "Thế giới", icon: Gamepad2 },
      { href: "/chess", label: "Chess Arena", icon: Swords },
      { href: "/battle", label: "Đấu bài PvP", icon: Swords },
      { href: "/market", label: "Chợ thẻ", icon: ShoppingCart },
      { href: "/gacha", label: "Gacha", icon: Gift },
    ],
  },
];

const tabBarLinks = [
  { href: "/", label: "Tổng quan", icon: Home },
  { href: "/problems", label: "Bài tập", icon: BookOpen },
  { href: "/status", label: "Bài nộp", icon: ChartNoAxesColumn },
  { href: "/contests", label: "Contest", icon: Trophy },
  { href: "/profile", label: "Hồ sơ", icon: UserRound },
];

interface MobileNavProps {
  tools?: ReactNode;
  auth?: ReactNode;
  isAdmin?: boolean;
}

export function MobileNav({ tools, auth, isAdmin = false }: MobileNavProps) {
  const [openPathname, setOpenPathname] = useState<string | null>(null);
  const pathname = usePathname();
  const open = openPathname === pathname;
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useClickOutside<HTMLDivElement>({
    enabled: open,
    onClose: () => setOpenPathname(null),
  });

  useEffect(() => {
    if (!open) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpenPathname(null);
        buttonRef.current?.focus();
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  useEffect(() => {
    const onOpenSeasonal = () => {
      setOpenPathname(pathname);
      window.requestAnimationFrame(() => {
        menuRef.current
          ?.querySelector<HTMLElement>("[data-mobile-seasonal-controls]")
          ?.scrollIntoView({ block: "nearest" });
      });
    };
    window.addEventListener("a2oj:open-seasonal-panel", onOpenSeasonal);
    return () => window.removeEventListener("a2oj:open-seasonal-panel", onOpenSeasonal);
  }, [menuRef, pathname]);

  const panelGroups = isAdmin
    ? [
        ...groups,
        {
          label: "Quản trị",
          links: [
            { href: "/admin", label: "Bảng quản trị", icon: Shield },
            { href: "/admin/seasonal", label: "Mùa lễ", icon: Shield },
          ],
        },
      ]
    : groups;

  return (
    <div ref={menuRef} className="ds-mobile-nav">
      <button
        ref={buttonRef}
        type="button"
        className="ds-icon-button"
        aria-label={open ? "Đóng menu điều hướng" : "Mở menu điều hướng"}
        aria-expanded={open}
        aria-controls="mobile-nav-panel"
        onClick={() => setOpenPathname((value) => (value === pathname ? null : pathname))}
      >
        {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
      </button>
      {open && (
        <div id="mobile-nav-panel" className="ds-mobile-panel">
          {panelGroups.map((group) => (
            <div key={group.label} className="ds-mobile-group">
              <div className="ds-mobile-group-label">{group.label}</div>
              {group.links.map(({ href, label, icon: Icon }) => {
                const active = href === "/"
                  ? pathname === "/"
                  : pathname === href || pathname.startsWith(`${href}/`);
                return (
                  <Link
                    key={href}
                    href={href}
                    className="ds-mobile-link"
                    data-active={active}
                    aria-current={active ? "page" : undefined}
                  >
                    <Icon aria-hidden="true" />
                    {label}
                  </Link>
                );
              })}
            </div>
          ))}
          {tools && <div className="ds-mobile-tools">{tools}</div>}
          <div className="ds-mobile-seasonal" data-mobile-seasonal-controls>
            <SeasonalControl />
          </div>
          {auth && <div className="ds-mobile-auth">{auth}</div>}
        </div>
      )}
    </div>
  );
}

export function MobileTabBar() {
  const pathname = usePathname();

  return (
    <nav aria-label="Điều hướng nhanh" className="ds-bottom-nav">
      {tabBarLinks.map(({ href, label, icon: Icon }) => {
        const active = href === "/"
          ? pathname === "/"
          : pathname === href || pathname.startsWith(`${href}/`);
        return (
          <Link
            key={href}
            href={href}
            className="ds-tab"
            data-active={active}
            aria-current={active ? "page" : undefined}
          >
            <Icon aria-hidden="true" />
            <span>{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
