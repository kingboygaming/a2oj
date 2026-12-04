import type { Metadata } from "next";
import Link from "next/link";
import { SquareTerminal } from "lucide-react";
import { LoginForm } from "@/components/LoginForm";

export const metadata: Metadata = {
  title: "Đăng nhập | A2OJ",
  description: "Đăng nhập A2OJ để nộp bài, theo dõi tiến độ và tham gia contest.",
};

/* Align the shared form controls with the design tokens without changing the form logic. */
const formSurface =
  "[&_form]:space-y-0 [&_form_input]:rounded-[var(--ds-radius-sm)] [&_form_input]:border-[var(--ds-border)] [&_form_input]:bg-[var(--ds-bg-raised)] [&_form_input]:text-[var(--ds-text)] [&_form_button]:rounded-[var(--ds-radius-sm)] [&_form_button]:border-[var(--ds-accent-strong)] [&_form_button]:bg-[var(--ds-accent)] [&_form_button]:text-[#06131d] [&_form_button]:shadow-none";

export default function LoginPage() {
  return (
    <div className="ds-auth-shell">
      <div className={`ds-auth-card ${formSurface}`}>
        <div className="ds-auth-mark" aria-hidden="true">
          <SquareTerminal className="h-5 w-5" strokeWidth={1.8} />
        </div>
        <h1>Đăng nhập A2OJ</h1>
        <p>Chào mừng quay trở lại. Đăng nhập để nộp bài và thi đấu.</p>

        <LoginForm />

        <p className="mt-5 border-t border-[var(--ds-border)] pt-4 text-center text-xs text-[var(--ds-muted)]">
          Chưa có tài khoản?{" "}
          <Link
            href="/register"
            className="font-semibold text-[var(--ds-accent)] hover:underline"
          >
            Đăng ký tài khoản học sinh
          </Link>
        </p>
      </div>
    </div>
  );
}
