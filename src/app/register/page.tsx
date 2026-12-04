import type { Metadata } from "next";
import Link from "next/link";
import { UserPlus } from "lucide-react";
import { RegisterForm } from "@/components/RegisterForm";

export const metadata: Metadata = {
  title: "Đăng ký tài khoản | A2OJ",
  description: "Tạo tài khoản học sinh A2OJ để nộp bài, thi đấu và đóng góp đề.",
};

/* Align the shared form controls with the design tokens without changing the form logic. */
const formSurface =
  "[&_form]:space-y-0 [&_form_input]:rounded-[var(--ds-radius-sm)] [&_form_input]:border-[var(--ds-border)] [&_form_input]:bg-[var(--ds-bg-raised)] [&_form_input]:text-[var(--ds-text)] [&_form_button]:rounded-[var(--ds-radius-sm)] [&_form_button]:border-[var(--ds-accent-strong)] [&_form_button]:bg-[var(--ds-accent)] [&_form_button]:text-[#06131d] [&_form_button]:shadow-none";

export default function RegisterPage() {
  return (
    <div className="ds-auth-shell">
      <div className={`ds-auth-card ${formSurface}`}>
        <div className="ds-auth-mark" aria-hidden="true">
          <UserPlus className="h-5 w-5" strokeWidth={1.8} />
        </div>
        <h1>Đăng ký tài khoản</h1>
        <p>Gia nhập đấu trường lập trình A2OJ dành cho khối chuyên Tin.</p>

        <RegisterForm />

        <p className="mt-5 border-t border-[var(--ds-border)] pt-4 text-center text-xs text-[var(--ds-muted)]">
          Đã có tài khoản?{" "}
          <Link
            href="/login"
            className="font-semibold text-[var(--ds-accent)] hover:underline"
          >
            Đăng nhập ngay
          </Link>
        </p>
      </div>
    </div>
  );
}
