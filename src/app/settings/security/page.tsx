import type { Metadata } from "next";
import { ShieldCheck } from "lucide-react";
import { AccountSecuritySettings } from "@/components/AccountSecuritySettings";

export const metadata: Metadata = {
  title: "Bảo mật tài khoản · A2OJ",
  description: "Đổi mật khẩu và quản lý phiên đăng nhập.",
};

export default function SecuritySettingsPage() {
  return (
    <div className="ds-page max-w-3xl">
      <header className="ds-page-header">
        <div>
          <p className="ds-eyebrow">Cài đặt</p>
          <h2 className="flex items-center gap-2">
            <ShieldCheck className="size-4 text-[var(--ds-accent)]" aria-hidden="true" />
            Bảo mật tài khoản
          </h2>
          <p className="ds-page-subtitle">
            Cập nhật mật khẩu để giữ tài khoản của bạn an toàn.
          </p>
        </div>
      </header>

      <AccountSecuritySettings />
    </div>
  );
}
