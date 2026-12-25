"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const SECTIONS = [
  { prefix: "/admin", href: "/admin", index: "09", label: "Quản trị" },
  { prefix: "/settings", href: "/settings", index: "08", label: "Cài đặt" },
  { prefix: "/profile", href: "/profile", index: "07", label: "Hồ sơ" },
  { prefix: "/users", href: "/users", index: "06", label: "Thành viên" },
  { prefix: "/lessons", href: "/lessons", index: "05", label: "Tạo bài học" },
  { prefix: "/wiki/roadmap", href: "/wiki/roadmap", index: "05", label: "Lộ trình" },
  { prefix: "/wiki", href: "/wiki", index: "05", label: "Sổ tay Wiki" },
  { prefix: "/leaderboard", href: "/leaderboard", index: "04", label: "Bảng xếp hạng" },
  { prefix: "/contests", href: "/contests", index: "03", label: "Đấu trường" },
  { prefix: "/submissions", href: "/status", index: "02", label: "Bài nộp" },
  { prefix: "/status", href: "/status", index: "02", label: "Bài nộp" },
  { prefix: "/problems", href: "/problems", index: "01", label: "Kho đề" },
  { prefix: "/world", href: "/world", index: "10", label: "Thế giới" },
  { prefix: "/chess", href: "/chess", index: "11", label: "Chess Arena" },
  { prefix: "/battle", href: "/battle", index: "12", label: "Đấu bài PvP" },
  { prefix: "/market", href: "/market", index: "13", label: "Chợ thẻ" },
  { prefix: "/gacha", href: "/gacha", index: "14", label: "Gacha" },
];

export function SectionContext() {
  const pathname = usePathname();
  const section = pathname === "/"
    ? { href: "/", index: "00", label: "Tổng quan" }
    : SECTIONS.find((item) => pathname.startsWith(item.prefix));

  if (!section) {
    return (
      <nav aria-label="Breadcrumb" className="ds-context">
        <span className="ds-context-index">A2</span>
        <span className="ds-context-label">Sổ đăng bộ</span>
      </nav>
    );
  }

  const isRoot = pathname === section.href;
  const leaf = isRoot ? null : getLeafLabel(pathname);

  return (
    <nav aria-label="Breadcrumb" className="ds-context">
      <span className="ds-context-index" aria-hidden="true">
        CH.{section.index}
      </span>
      {isRoot ? (
        <span className="ds-context-label" aria-current="page">
          {section.label}
        </span>
      ) : (
        <>
          <Link href={section.href} className="ds-context-link">
            {section.label}
          </Link>
          <span className="ds-context-sep" aria-hidden="true">
            /
          </span>
          <span className="ds-context-leaf" aria-current="page">
            {leaf}
          </span>
        </>
      )}
    </nav>
  );
}

function getLeafLabel(pathname: string) {
  const parts = pathname.split("/").filter(Boolean);
  const [root, second, third] = parts;

  switch (root) {
    case "problems":
      if (second === "new") return "Góp đề";
      if (third === "edit") return "Biên tập";
      if (third === "submissions") return "Bài nộp";
      return "Đề bài";
    case "lessons":
      if (second === "generate") return "Tạo nhanh";
      return second ? "Bản nháp" : "Lịch sử";
    case "contests":
      if (second === "new") return "Tạo kỳ thi";
      if (second === "practice") return "Luyện tập";
      if (third === "edit") return "Biên tập";
      if (third === "problems") return "Đề thi";
      if (third === "submissions") return "Bài nộp";
      if (third === "leaderboard") return "Bảng xếp hạng";
      return "Kỳ thi";
    case "wiki":
      if (second === "new") return "Soạn bài";
      if (second === "roadmap") return third ? (third === "manage" ? "Quản lý" : "Bài học") : "Lộ trình";
      return third === "edit" ? "Biên tập" : "Bài viết";
    case "users":
      return "Hồ sơ";
    case "submissions":
      return "Chi tiết";
    case "settings":
      return second ? "Tuỳ chọn" : "Cài đặt";
    case "admin":
      if (second === "seasonal") return "Mùa lễ";
      return second ? "Quản trị" : "Bảng quản trị";
    default:
      return "Chi tiết";
  }
}

