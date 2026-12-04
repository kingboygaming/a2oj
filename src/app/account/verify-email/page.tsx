import Link from "next/link";
import { VerifyEmailForm } from "@/components/VerifyEmailForm";

export default async function VerifyEmailPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;

  return (
    <div className="ds-page">
      <section className="ds-panel mx-auto w-full max-w-lg">
        <div className="ds-panel-body space-y-3">
          <p className="ds-eyebrow">Tài khoản</p>
          <h1>Xác minh email</h1>
          <p className="ds-page-subtitle">
            Xác nhận email này để liên kết với tài khoản A2OJ. Liên kết chỉ dùng được một lần.
          </p>
          {token ? (
            <VerifyEmailForm token={token} />
          ) : (
            <p role="alert" className="pt-2 text-sm text-[var(--ds-danger)]">
              Liên kết không có mã xác minh. Hãy yêu cầu gửi lại trong{" "}
              <Link href="/settings/email" className="underline underline-offset-4 hover:text-[var(--ds-text-strong)]">
                cài đặt email
              </Link>
              .
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
