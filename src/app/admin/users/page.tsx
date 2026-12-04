import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Info, UsersRound } from "lucide-react";
import { AdminGachaTickets } from "@/components/AdminGachaTickets";
import { AdminDeleteButton } from "@/components/AdminDeleteButton";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Quản lý tài khoản | A2OJ",
  description: "Quản lý vai trò, dữ liệu và lượt quay gacha của thành viên A2OJ.",
};

const ROLE_LABELS = {
  STUDENT: "Học sinh",
  TEACHER: "Giáo viên",
  ADMIN: "Quản trị viên",
} as const;

export default async function AdminUsersPage() {
  const currentUser = await getCurrentUser();
  if (currentUser?.role !== "ADMIN") notFound();

  const users = await prisma.user.findMany({
    orderBy: [{ role: "asc" }, { createdAt: "desc" }],
    select: {
      id: true,
      username: true,
      displayName: true,
      role: true,
      createdAt: true,
      gachaTickets: true,
      _count: {
        select: {
          submissions: true,
          problems: true,
          contests: true,
          registrations: true,
          news: true,
        },
      },
    },
  });
  const adminCount = users.filter((user) => user.role === "ADMIN").length;

  return (
    <div className="ds-page">
      <header className="ds-page-header">
        <div>
          <p className="ds-eyebrow">Quản trị tài khoản</p>
          <h1>Quản lý tài khoản</h1>
          <p className="ds-page-subtitle">
            <span className="ds-mono">{users.length}</span> tài khoản · quản lý vai trò, dữ liệu và
            lượt quay.
          </p>
        </div>
        <Link href="/admin" className="ds-btn ds-btn-ghost">
          <ArrowLeft aria-hidden="true" />
          Quay lại quản trị
        </Link>
      </header>

      <aside className="flex items-start gap-3 border-l-2 border-[var(--ds-warning)] bg-[var(--ds-surface)] px-4 py-3 text-sm text-[var(--ds-muted)]">
        <Info aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-[var(--ds-warning)]" />
        <p>
          Xóa tài khoản sẽ xóa toàn bộ bài nộp và lượt đăng ký của tài khoản; contest do tài khoản
          tạo cùng bài nộp/đăng ký của các thí sinh trong các contest đó; bài, test case và tin tức
          do tài khoản tạo. Bài được dùng trong contest khác sẽ bị gỡ khỏi contest đó. Không thể
          xóa tài khoản admin cuối cùng.
        </p>
      </aside>

      <section aria-label="Danh sách tài khoản" className="ds-panel">
        <div className="ds-panel-header">
          <h2>Danh sách tài khoản</h2>
          <span className="ds-badge ds-badge-accent">
            <UsersRound aria-hidden="true" className="h-3.5 w-3.5" />
            {users.length} người dùng
          </span>
        </div>
        <div className="ds-table-wrap" tabIndex={0} role="region" aria-label="Bảng có thể cuộn ngang">
          <table className="ds-table" style={{ minWidth: 1100 }}>
            <caption className="sr-only">Tài khoản A2OJ và các thao tác quản lý</caption>
            <thead>
              <tr>
                <th scope="col">Tài khoản</th>
                <th scope="col">Vai trò</th>
                <th scope="col">Dữ liệu</th>
                <th scope="col">Lượt quay</th>
                <th scope="col">Ngày tạo</th>
                <th scope="col" style={{ textAlign: "right" }}>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => {
                const isCurrentUser = user.id === currentUser.id;
                const isLastAdmin = user.role === "ADMIN" && adminCount <= 1;
                const confirmation =
                  `Xóa tài khoản @${user.username} (${user.displayName}) và toàn bộ dữ liệu liên quan? ` +
                  `Bài nộp: ${user._count.submissions}, bài đã tạo: ${user._count.problems}, ` +
                  `contest đã tạo: ${user._count.contests}, lượt đăng ký: ${user._count.registrations}, ` +
                  `tin tức: ${user._count.news}. Bài nộp và đăng ký của thí sinh khác trong contest do tài khoản này tạo cũng sẽ bị xóa. ` +
                  "Thao tác này không thể hoàn tác.";

                return (
                  <tr key={user.id}>
                    <td>
                      <span className="font-medium text-[var(--ds-text-strong)]">
                        {user.displayName}
                      </span>
                      <p className="text-xs text-[var(--ds-muted)]">@{user.username}</p>
                      {isCurrentUser && (
                        <span className="ds-badge ds-badge-sm ds-badge-accent mt-1">
                          Tài khoản hiện tại
                        </span>
                      )}
                    </td>
                    <td>
                      <span className="ds-badge">{ROLE_LABELS[user.role]}</span>
                    </td>
                    <td className="text-[var(--ds-muted)]">
                      {user._count.submissions} bài nộp · {user._count.problems} bài ·{" "}
                      {user._count.contests} contest · {user._count.registrations} lượt đăng ký ·{" "}
                      {user._count.news} tin
                    </td>
                    <td>
                      <AdminGachaTickets userId={user.id} initialTickets={user.gachaTickets} />
                    </td>
                    <td className="ds-mono whitespace-nowrap text-xs text-[var(--ds-muted)]">
                      {user.createdAt.toLocaleDateString("vi-VN")}
                    </td>
                    <td>
                      <div className="flex justify-end">
                        {isCurrentUser || isLastAdmin ? (
                          <span className="text-xs text-[var(--ds-muted)]">
                            {isCurrentUser ? "Không thể xóa chính mình" : "Admin cuối cùng"}
                          </span>
                        ) : (
                          <AdminDeleteButton
                            endpoint={`/api/admin/users/${user.id}`}
                            confirmation={confirmation}
                          />
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
