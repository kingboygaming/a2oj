"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Gamepad2, type LucideIcon } from "lucide-react";

const LINKS: { href: string; label: string; icon?: LucideIcon }[] = [
  { href: "/settings/profile", label: "Thông tin cá nhân" },
  { href: "/settings/security", label: "Mật khẩu" },
  { href: "/settings/email", label: "Email liên kết" },
  { href: "/settings/ui", label: "Giao diện", icon: Gamepad2 },
  { href: "/settings/graphics", label: "Đồ họa 3D", icon: Gamepad2 },
];

export function SettingsNavigation() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Cài đặt tài khoản"
      className="flex gap-1 overflow-x-auto md:flex-col md:overflow-visible"
    >
      {LINKS.map((link) => {
        const active = pathname === link.href;
        const Icon = link.icon;
        return (
          <Link
            key={link.href}
            href={link.href}
            prefetch={true}
            aria-current={active ? "page" : undefined}
            className={`inline-flex min-h-11 items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium ${
              active
                ? "bg-[var(--teal)]/10 text-[var(--teal)]"
                : "text-[var(--muted)] hover:bg-[var(--navy)]/5 hover:text-[var(--navy)]"
            }`}
          >
            {Icon && <Icon className="size-4 shrink-0" aria-hidden="true" />}
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
