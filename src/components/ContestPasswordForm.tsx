"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function ContestPasswordForm({ contestId }: { contestId: string }) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function unlock(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setPending(true);
    try {
      const response = await fetch(`/api/contests/${encodeURIComponent(contestId)}/password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const result = await response.json();
      if (!response.ok) {
        setError(result.error ?? "Không mở được contest.");
        return;
      }
      setPassword("");
      router.refresh();
    } catch {
      setError("Không thể kết nối để xác nhận mật khẩu.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={unlock} className="ds-field mt-4 max-w-md rounded-[var(--ds-radius)] border border-[var(--ds-border)] bg-[var(--ds-surface)] p-4">
      <label className="block text-sm font-medium text-[var(--ds-text)]">
        Contest này cần mật khẩu
        <input
          required
          type="password"
          autoComplete="current-password"
          maxLength={128}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className="ds-input mt-1"
        />
      </label>
      {error && <p role="alert" className="text-sm text-[var(--ds-danger)]">{error}</p>}
      <button
        type="submit"
        disabled={pending || !password}
        className="ds-btn ds-btn-primary self-start disabled:opacity-60"
      >
        {pending ? "Đang xác nhận..." : "Mở contest"}
      </button>
    </form>
  );
}
