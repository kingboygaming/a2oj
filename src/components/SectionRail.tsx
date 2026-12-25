"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

interface RailLink {
  href: string;
  label: string;
  meta?: string;
}

interface RailGroup {
  label: string;
  index: string;
  links: RailLink[];
}

interface SectionRailProps {
  isAdmin?: boolean;
  isAuthed?: boolean;
}

function isLinkActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function SectionRail({ isAdmin = false, isAuthed = false }: SectionRailProps) {
  const pathname = usePathname();

  const groups: RailGroup[] = [
    {
      label: "Tổng quan",
      index: "00",
      links: [
        { href: "/", label: "Bảng điều khiển", meta: "00" },
        { href: "/leaderboard", label: "Bảng xếp hạng", meta: "04" },
      ],
    },
    {
      label: "Học",
      index: "01",
      links: [
        { href: "/problems", label: "Kho bài tập", meta: "01" },
        { href: "/status", label: "Bài nộp", meta: "02" },
        { href: "/wiki", label: "Sổ tay Wiki", meta: "05" },
        { href: "/wiki/roadmap", label: "Lộ trình", meta: "05" },
        { href: "/lessons", label: "Tạo bài học", meta: "05" },
      ],
    },
    {
      label: "Thi đấu",
      index: "02",
      links: [
        { href: "/contests", label: "Kỳ thi", meta: "03" },
        { href: "/contests/practice", label: "Luyện tập", meta: "03" },
      ],
    },
    {
      label: "Cộng đồng",
      index: "03",
      links: [
        { href: "/users", label: "Thành viên", meta: "06" },
        ...(isAuthed
          ? [{ href: "/profile", label: "Hồ sơ của tôi", meta: "07" }]
          : []),
      ],
    },
    {
      label: "Giải trí",
      index: "04",
      links: [
        { href: "/world", label: "Thế giới", meta: "10" },
        { href: "/chess", label: "Chess Arena", meta: "11" },
        { href: "/battle", label: "Đấu bài PvP", meta: "12" },
        { href: "/market", label: "Chợ thẻ", meta: "13" },
        { href: "/gacha", label: "Gacha", meta: "14" },
      ],
    },
  ];

  if (isAdmin) {
    groups.push({
      label: "Quản trị",
      index: "05",
      links: [
        { href: "/admin", label: "Bảng quản trị", meta: "09" },
        { href: "/admin/seasonal", label: "Mùa lễ", meta: "09" },
      ],
    });
  }

  const activeHref = groups
    .flatMap((group) => group.links.map((link) => link.href))
    .filter((href) => isLinkActive(pathname, href))
    .sort((a, b) => b.length - a.length)[0];

  return (
    <aside className="ds-rail" aria-label="Điều hướng khu vực">
      <div className="ds-rail-top">
        <Link href="/" prefetch={true} className="ds-rail-brand">
          <span className="ds-rail-mark" aria-hidden="true">
            A2
          </span>
          <span className="ds-rail-brand-text">
            <span className="ds-rail-brand-name">A2OJ</span>
            <span className="ds-rail-brand-sub">Sổ đăng bộ · Chuyên Tin</span>
          </span>
        </Link>
        <span className="ds-rail-status" aria-hidden="true">
          <span className="ds-rail-dot" />
          Trực tuyến
        </span>
      </div>

      <div className="ds-rail-scroll">
        <nav aria-label="Điều hướng chính" className="ds-rail-nav">
          {groups.map((group) => (
            <div key={group.label} className="ds-rail-group">
              <p className="ds-rail-group-label">
                <span aria-hidden="true">{group.index}</span>
                {group.label}
              </p>
              <ul className="ds-rail-list">
                {group.links.map((link) => {
                  const active = activeHref === link.href;
                  return (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        prefetch={true}
                        className="ds-rail-link"
                        data-active={active}
                        aria-current={active ? "page" : undefined}
                      >
                        <span className="ds-rail-link-index" aria-hidden="true">
                          {link.meta}
                        </span>
                        <span className="ds-rail-link-label">{link.label}</span>
                        <span className="ds-rail-link-tick" aria-hidden="true" />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>
      </div>

      <div className="ds-rail-foot">
        <span className="ds-rail-foot-label">Niên giám</span>
        <span className="ds-rail-foot-value">{new Date().getFullYear()} · A2</span>
      </div>
    </aside>
  );
}
