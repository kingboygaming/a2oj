"use client";

import { useEffect, useState } from "react";

function formatDuration(totalSeconds: number): string {
  const isNegative = totalSeconds < 0;
  const absSec = Math.abs(totalSeconds);

  const hours = Math.floor(absSec / 3600);
  const minutes = Math.floor((absSec % 3600) / 60);
  const seconds = absSec % 60;

  const hStr = String(hours).padStart(2, "0");
  const mStr = String(minutes).padStart(2, "0");
  const sStr = String(seconds).padStart(2, "0");

  return `${isNegative ? "-" : ""}${hStr}:${mStr}:${sStr}`;
}

export function ContestCountdownBadge({
  startAt,
  endAt,
}: {
  startAt: string | Date;
  endAt: string | Date;
}) {
  const startMs = new Date(startAt).getTime();
  const endMs = new Date(endAt).getTime();

  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    const update = () => setNow(Date.now());
    const timeout = window.setTimeout(update, 0);
    const interval = window.setInterval(update, 1000);
    return () => {
      window.clearTimeout(timeout);
      window.clearInterval(interval);
    };
  }, []);

  // During SSR or initial mount
  if (now === null) {
    return (
      <span className="ds-badge ds-badge-lg ds-mono">
        <span className="ds-badge-dot text-[var(--ds-muted)]" />
        --:--:--
      </span>
    );
  }

  const isBefore = now < startMs;
  const isRunning = now >= startMs && now <= endMs;

  let timerString = "";
  let statusClass = "";
  let pulsing = false;
  let statusText = "";

  if (isBefore) {
    // Đang đếm ngược tới lúc bắt đầu
    const secUntilStart = Math.floor((startMs - now) / 1000);
    timerString = formatDuration(secUntilStart);
    statusClass = "ds-badge-warning";
    pulsing = true;
    statusText = "Bắt đầu sau:";
  } else if (isRunning) {
    // Đang diễn ra: đếm ngược tới kết thúc (chuẩn Codeforces/Themis: hiển thị số âm tới kết thúc -hh:mm:ss)
    const secUntilEnd = Math.floor((endMs - now) / 1000);
    timerString = `-${formatDuration(secUntilEnd)}`;
    statusClass = "ds-badge-success";
    pulsing = true;
  } else {
    // Đã kết thúc
    timerString = "00:00:00";
    statusClass = "";
    statusText = "Đã kết thúc";
  }

  return (
    <span
      className={`ds-badge ds-badge-lg ds-mono ${statusClass}`}
      title={
        isBefore
          ? `Chưa bắt đầu (còn ${timerString})`
          : isRunning
          ? `Đang diễn ra (còn lại ${timerString.replace("-", "")})`
          : "Kỳ thi đã kết thúc"
      }
    >
      <span className={`ds-badge-dot ${pulsing ? "ds-badge-pulse" : ""}`} />
      {statusText && (
        <span className="font-sans text-[10px] uppercase tracking-wide text-[var(--ds-muted)]">
          {statusText}
        </span>
      )}
      <span className="tracking-wider">{timerString}</span>
    </span>
  );
}
