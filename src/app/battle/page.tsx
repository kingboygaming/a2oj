"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Layers, Swords, Users } from "lucide-react";

export default function BattleLobbyPage() {
  const router = useRouter();
  const [roomCode, setRoomCode] = useState("");
  const [error, setError] = useState("");

  function enterRoom(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalizedCode = roomCode.trim().toLowerCase();
    if (!/^[a-z0-9_-]{3,48}$/.test(normalizedCode)) {
      setError("Mã phòng cần từ 3–48 ký tự, chỉ gồm chữ, số, gạch ngang hoặc gạch dưới.");
      return;
    }

    router.push(`/battle/${encodeURIComponent(normalizedCode)}`);
  }

  function createRoom() {
    const code = crypto.randomUUID().replaceAll("-", "").slice(0, 10).toLowerCase();
    router.push(`/battle/${code}`);
  }

  return (
    <div className="ds-page">
      <header className="ds-page-header">
        <div>
          <p className="ds-eyebrow">A2OJ · Giải trí</p>
          <h1>Đấu bài PvP</h1>
          <p className="ds-page-subtitle">
            Tạo một phòng rồi chia sẻ mã cho đối thủ, hoặc nhập mã phòng bạn bè gửi để tham gia.
          </p>
        </div>
      </header>

      <section className="grid gap-4 sm:grid-cols-2">
        <article className="ds-panel">
          <div className="ds-panel-body flex h-full flex-col justify-between gap-4">
            <div className="space-y-2">
              <div className="inline-flex size-10 items-center justify-center rounded-lg bg-[var(--ds-accent-soft)] text-[var(--ds-accent)]" aria-hidden="true">
                <Swords className="size-5" />
              </div>
              <h2 className="text-lg font-semibold text-[var(--ds-text-strong)]">Tạo phòng mới</h2>
              <p className="text-sm text-[var(--ds-muted)]">
                Bắt đầu một bàn đấu riêng và gửi đường dẫn phòng cho đối thủ.
              </p>
            </div>
            <button
              type="button"
              onClick={createRoom}
              className="ds-btn ds-btn-primary w-full"
            >
              Tạo phòng
            </button>
          </div>
        </article>

        <article className="ds-panel">
          <div className="ds-panel-body flex h-full flex-col justify-between gap-4">
            <div className="space-y-2">
              <div className="inline-flex size-10 items-center justify-center rounded-lg bg-[var(--ds-accent-soft)] text-[var(--ds-accent)]" aria-hidden="true">
                <Users className="size-5" />
              </div>
              <h2 className="text-lg font-semibold text-[var(--ds-text-strong)]">Tham gia phòng</h2>
              <p className="text-sm text-[var(--ds-muted)]">
                Nhập mã phòng được chia sẻ để vào cùng bàn đấu.
              </p>
            </div>
            <form onSubmit={enterRoom} className="space-y-2">
              <label htmlFor="battle-room-code" className="sr-only">Mã phòng</label>
              <input
                id="battle-room-code"
                value={roomCode}
                onChange={(event) => {
                  setRoomCode(event.target.value);
                  setError("");
                }}
                maxLength={48}
                placeholder="Ví dụ: a2oj123456"
                className="ds-input"
              />
              {error && <p role="alert" className="text-xs text-[var(--ds-danger)]">{error}</p>}
              <button
                type="submit"
                className="ds-btn ds-btn-secondary w-full"
              >
                Vào phòng
              </button>
            </form>
          </div>
        </article>

        <article className="ds-panel sm:col-span-2">
          <div className="ds-panel-body flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="inline-flex size-10 shrink-0 items-center justify-center rounded-lg bg-[var(--ds-accent-soft)] text-[var(--ds-accent)]" aria-hidden="true">
                <Layers className="size-5" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-[var(--ds-text-strong)]">Bộ bài của bạn</h2>
                <p className="mt-1 text-sm text-[var(--ds-muted)]">
                  Dùng thẻ Battle Ready đã quay được trong Gacha để xây và lưu deck PvP của riêng bạn.
                </p>
              </div>
            </div>
            <Link href="/battle/deck" className="ds-btn ds-btn-secondary">
              Quản lý bộ bài
            </Link>
          </div>
        </article>
      </section>

      <p className="ds-panel ds-panel-body text-xs text-[var(--ds-muted)]">
        Hai người chơi cần mở cùng một mã phòng. Để đồng bộ online, hệ thống cần cấu hình Supabase Realtime.
      </p>
    </div>
  );
}
