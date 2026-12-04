import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";

const learnGroup = {
  label: "Học tập",
  links: [
    { href: "/problems", label: "Kho bài tập" },
    { href: "/status", label: "Bài nộp" },
    { href: "/contests", label: "Kỳ thi" },
    { href: "/contests/practice", label: "Luyện tập" },
    { href: "/wiki", label: "Sổ tay Wiki" },
    { href: "/wiki/roadmap", label: "Lộ trình" },
  ],
};

const communityGroup = {
  label: "Cộng đồng",
  links: [
    { href: "/leaderboard", label: "Bảng xếp hạng" },
    { href: "/users", label: "Thành viên" },
    { href: "/gacha", label: "Gacha" },
    { href: "/market", label: "Chợ thẻ & Shop" },
    { href: "/world", label: "Thế giới" },
    { href: "/chess", label: "Chess Arena" },
    { href: "/battle", label: "Đấu bài PvP" },
  ],
};

const accountGroup = {
  label: "Tài khoản",
  links: [
    { href: "/profile", label: "Hồ sơ" },
    { href: "/settings", label: "Cài đặt" },
    { href: "/settings/profile", label: "Hồ sơ cá nhân" },
    { href: "/settings/security", label: "Bảo mật" },
    { href: "/settings/email", label: "Email" },
    { href: "/settings/graphics", label: "Giao diện & đồ họa" },
  ],
};

const contributeGroup = {
  label: "Đóng góp",
  links: [{ href: "/problems/new", label: "Gửi đề mới" }],
};

export async function SiteFooter() {
  const user = await getCurrentUser();
  const year = new Date().getFullYear();

  const groups = [learnGroup, communityGroup];

  if (user) {
    groups.push(accountGroup);
  }

  const contributeLinks = [...contributeGroup.links];
  if (user?.role === "ADMIN") {
    contributeLinks.push({ href: "/admin", label: "Quản trị" });
  }
  if (!user) {
    contributeLinks.push({ href: "/login", label: "Đăng nhập" });
    contributeLinks.push({ href: "/register", label: "Đăng ký" });
  }

  const footerGroups = [
    ...groups,
    { ...contributeGroup, links: contributeLinks },
  ];

  return (
    <div className="a2-footer">
      <div className="a2-footer-brand">
        <Link href="/" className="ds-brand" aria-label="A2OJ - Trang chủ">
          <span className="ds-brand-mark" aria-hidden="true">
            A2
          </span>
          <span className="flex flex-col">
            <span className="ds-brand-name">A2OJ</span>
            <span className="ds-brand-sub">Online Judge · Chuyên Tin</span>
          </span>
        </Link>
        <p className="a2-footer-note">
          Sân chơi thuật toán dành cho học sinh chuyên Tin: luyện đề, thi đấu,
          học hỏi và ghi lại tiến bộ của mỗi người.
        </p>
      </div>

      {footerGroups.map((group) => (
        <nav key={group.label} className="a2-footer-group" aria-label={group.label}>
          <h2>{group.label}</h2>
          <ul className="a2-footer-links">
            {group.links.map((link) => (
              <li key={link.href}>
                <Link href={link.href}>{link.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
      ))}

      <p className="a2-footer-base">
        <span>A2OJ · Chuyên Tin · Niên giám {year}</span>
        <span>Next.js + Prisma · Dữ liệu thật từ cộng đồng</span>
      </p>
    </div>
  );
}
