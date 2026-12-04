"use client";

import { useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Eye, EyeOff, Loader2 } from "lucide-react";

export function LoginForm() {
  const router = useRouter();
  const formId = useId();
  const usernameId = `${formId}-username`;
  const passwordId = `${formId}-password`;
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [success, setSuccess] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [shake, setShake] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (pending) return;
    setPending(true);
    setError("");
    setSuccess(false);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error ?? "Đăng nhập thất bại.");
        setShake(true);
        window.setTimeout(() => setShake(false), 400);
        return;
      }
      setSuccess(true);
      router.push("/");
      router.refresh();
    } catch {
      setError("Không thể kết nối máy chủ. Vui lòng thử lại.");
      setShake(true);
      window.setTimeout(() => setShake(false), 400);
    } finally {
      setPending(false);
    }
  }

  return (
    <form
      ref={formRef}
      onSubmit={onSubmit}
      className={`mt-5 space-y-4 ${shake ? "a2-login-shake" : ""}`}
      noValidate={false}
    >
      <div className="a2-login-field" data-error={Boolean(error)}>
        <input
          id={usernameId}
          name="username"
          type="text"
          required
          placeholder=" "
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          autoComplete="username"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${formId}-error` : undefined}
        />
        <label htmlFor={usernameId}>Tên tài khoản</label>
        <span className="a2-login-field-underline" aria-hidden="true" />
      </div>

      <div className="a2-login-field" data-error={Boolean(error)}>
        <input
          id={passwordId}
          name="password"
          type={showPassword ? "text" : "password"}
          required
          placeholder=" "
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="current-password"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${formId}-error` : undefined}
        />
        <label htmlFor={passwordId}>Mật khẩu</label>
        <button
          type="button"
          className="a2-eye"
          data-open={showPassword}
          aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
          aria-pressed={showPassword}
          onClick={() => setShowPassword((v) => !v)}
        >
          {showPassword ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
        </button>
        <span className="a2-login-field-underline" aria-hidden="true" />
      </div>

      {error ? (
        <div id={`${formId}-error`} role="alert" className="rounded-lg border border-[var(--ds-danger,#c02525)]/30 bg-[var(--ds-danger,#c02525)]/10 p-3 text-xs text-[var(--ds-danger,#c02525)]">
          {error}
        </div>
      ) : null}

      <button
        type="submit"
        disabled={pending || success}
        data-state={success ? "success" : pending ? "loading" : "idle"}
        className="a2-login-submit min-h-11 w-full rounded-xl bg-[var(--teal)] py-2.5 text-sm font-semibold text-white shadow-lg shadow-[var(--teal)]/25 transition-[transform,opacity] hover:opacity-95 active:scale-[0.99] disabled:opacity-60"
      >
        {success ? (
          <span className="inline-flex items-center justify-center gap-2"><Check aria-hidden="true" />Đã đăng nhập</span>
        ) : pending ? (
          <span className="inline-flex items-center justify-center gap-2"><Loader2 aria-hidden="true" className="animate-spin" />Đang xử lý...</span>
        ) : (
          "Đăng nhập"
        )}
      </button>
    </form>
  );
}
