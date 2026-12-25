"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useRef, useEffect } from "react";
import { BarChart3, BookMarked, Trophy, BookOpen } from "lucide-react";
import { EntertainmentMenu } from "./EntertainmentMenu";
import { SettingsDropdown } from "./SettingsDropdown";

const mainLinks = [
  { href: "/problems", label: "Bài tập", icon: BookOpen },
  { href: "/status", label: "Bài nộp", icon: BarChart3 },
  { href: "/contests", label: "Kỳ thi", icon: Trophy },
  { href: "/leaderboard", label: "Xếp hạng", icon: BarChart3 },
];

export function PrimaryNav({ isAdmin = false }: { isAdmin?: boolean }) {
  const pathname = usePathname();
  const [pending, setPending] = useState<{ href: string; pathname: string } | null>(null);
  const navRef = useRef<HTMLDivElement>(null);
  const [indicator, setIndicator] = useState({ x: 0, w: 0 });

  const pendingHref = pending?.pathname === pathname ? pending.href : null;
  const activeHref = mainLinks
    .filter(({ href }) => pathname === href || pathname.startsWith(`${href}/`))
    .sort((a, b) => b.href.length - a.href.length)[0]?.href;

  // Slide the active indicator to the current link (transform only).
  useEffect(() => {
    const nav = navRef.current;
    if (!nav) return;
    const active = nav.querySelector<HTMLElement>('[data-active="true"]');
    if (active) {
      setIndicator({ x: active.offsetLeft, w: active.offsetWidth });
    } else {
      setIndicator({ x: 0, w: 0 });
    }
  }, [pathname, pendingHref]);

  return (
    <nav aria-label="Điều hướng chính" className="u417-nav ds-primary-nav text-sm" ref={navRef}>
      {mainLinks.map(({ href, label, icon: Icon }) => (
        <Link
          key={href}
          href={href}
          prefetch={true}
          className="ds-nav-link"
          data-active={activeHref === href && pendingHref === null}
          data-pending={pendingHref === href}
          onClick={() => {
            if (href !== pathname) setPending({ href, pathname });
          }}
        >
          <Icon aria-hidden="true" />
          <span>{label}</span>
        </Link>
      ))}
      <SettingsDropdown isAdmin={isAdmin} />
      <div
        className="u417-indicator"
        style={{
          "--u417-x": `${indicator.x}px`,
          "--u417-w": `${indicator.w}px`,
        } as React.CSSProperties}
        aria-hidden="true"
      />
      <EntertainmentMenu />
    </nav>
  );
}
