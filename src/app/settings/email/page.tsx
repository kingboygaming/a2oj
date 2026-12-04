import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Mail } from "lucide-react";
import { EmailSettings } from "@/components/EmailSettings";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Email liên kết · A2OJ",
  description: "Liên kết và xác minh địa chỉ email cho tài khoản.",
};

export default async function EmailSettingsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const account = await prisma.user.findUniqueOrThrow({
    where: { id: user.id },
    select: { email: true, emailVerifiedAt: true, pendingEmail: true },
  });

  return (
    <div className="ds-page max-w-3xl">
      <header className="ds-page-header">
        <div>
          <p className="ds-eyebrow">Cài đặt</p>
          <h2 className="flex items-center gap-2">
            <Mail className="size-4 text-[var(--ds-accent)]" aria-hidden="true" />
            Email liên kết
          </h2>
          <p className="ds-page-subtitle">
            Liên kết email để nhận thông báo xác minh và khôi phục tài khoản.
          </p>
        </div>
      </header>

      <EmailSettings
        email={account.email}
        emailVerified={Boolean(account.emailVerifiedAt)}
        pendingEmail={account.pendingEmail}
      />
    </div>
  );
}
