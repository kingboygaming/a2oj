"use client";

import Link from "next/link";
import { useState } from "react";

export function VerifyEmailForm({ token }: { token: string }) {
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function verifyEmail() {
    setPending(true);
    setError("");
    setMessage("");
    try {
      const response = await fetch("/api/profile/email", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error ?? "Không xác minh được email.");
        return;
      }
      setMessage("Email đã được xác minh và liên kết với tài khoản.");
    } catch {
      setError("Không thể kết nối để xác minh email.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="mt-4 space-y-3">
      <button
        type="button"
        onClick={verifyEmail}
        disabled={pending || !token}
        className="ds-btn ds-btn-primary"
      >
        {pending ? "Đang xác minh..." : "Xác minh email"}
      </button>
      {message && (
        <p role="status" className="text-sm text-[var(--ds-success)]">
          {message}{" "}
          <Link href="/settings/email" className="underline underline-offset-4">
            Về cài đặt email
          </Link>
        </p>
      )}
      {error && <p role="alert" className="text-sm text-[var(--ds-danger)]">{error}</p>}
    </div>
  );
}
