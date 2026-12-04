"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, ChevronDown } from "lucide-react";

type Standing = {
  userId: string;
  username: string;
  displayName: string;
  hasAvatar: boolean;
  solved: number;
  penalty: number;
  rankColorClass?: string;
};

export function GlobalAcmLeaderboard({ standings }: { standings: Standing[] }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <section className="min-w-0" aria-labelledby="global-acm-heading">
      <div className="ds-section-head">
        <div>
          <p className="ds-eyebrow">Sân chơi toàn hệ thống</p>
          <h2 id="global-acm-heading">Bảng xếp hạng ACM</h2>
        </div>
        <span className="ds-section-index">
          {standings.length.toLocaleString("vi-VN")} thí sinh
        </span>
      </div>

      <div
        className="ds-ledger-wrap"
        tabIndex={0}
        role="region"
        aria-label="Danh sách bảng xếp hạng ACM"
      >
        <table className="ds-ledger">
          <thead>
            <tr>
              <th scope="col" className="ord">Hạng</th>
              <th scope="col">Thí sinh</th>
              <th scope="col" className="num">AC</th>
              <th scope="col" className="num">Penalty (phút)</th>
            </tr>
          </thead>
          <tbody>
            {standings.length === 0 ? (
              <tr>
                <td colSpan={4} className="py-8 text-center text-[var(--ds-muted)]">
                  Chưa có thí sinh nào được xếp hạng.
                </td>
              </tr>
            ) : (
              standings.slice(0, 5).map((standing, index) => (
                <StandingRow key={standing.userId} standing={standing} rank={index + 1} />
              ))
            )}
          </tbody>
        </table>
      </div>

      <div
        id="global-acm-full"
        className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
          expanded ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
        }`}
        aria-hidden={!expanded}
        inert={!expanded}
      >
        <div className="min-h-0 overflow-hidden">
          {standings.length > 5 && (
            <div className="max-h-[28rem] overflow-auto border-t border-[var(--ds-border)]">
              <table className="ds-ledger">
                <caption className="sr-only">Bảng xếp hạng ACM toàn hệ thống</caption>
                <tbody>
                  {standings.slice(5).map((standing, index) => (
                    <StandingRow
                      key={standing.userId}
                      standing={standing}
                      rank={index + 6}
                    />
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <div className="ds-ledger-foot">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            disabled={standings.length <= 5}
            aria-expanded={expanded}
            aria-controls="global-acm-full"
            onClick={() => setExpanded((current) => !current)}
            className="ds-btn ds-btn-ghost ds-btn-sm disabled:cursor-default disabled:opacity-60"
          >
            <span>
              {standings.length <= 5
                ? "Đang hiển thị toàn bộ bảng xếp hạng"
                : expanded
                  ? "Thu gọn bảng xếp hạng"
                  : "Xem thêm"}
            </span>
            <ChevronDown
              aria-hidden="true"
              className={`size-4 transition-transform duration-300 ${expanded ? "rotate-180" : ""}`}
            />
          </button>
          <Link
            href="/leaderboard"
            className="ds-btn ds-btn-ghost ds-btn-sm"
          >
            Bảng xếp hạng đầy đủ
            <ArrowUpRight aria-hidden="true" />
          </Link>
        </div>
        <p className="ds-ledger-note">
          Mỗi đề chỉ tính AC đầu tiên; mỗi lần nộp sai trước AC cộng 20 phút penalty. Không tính thời gian giải do không có mốc contest chung.
        </p>
      </div>
    </section>
  );
}

function getInitials(name: string) {
  return name
    .split(" ")
    .map((word) => word[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

function StandingRow({ standing, rank }: { standing: Standing; rank: number }) {
  return (
    <tr>
      <td className={rank <= 3 ? "ord ord-top" : "ord"}>
        {String(rank).padStart(2, "0")}
      </td>
      <td>
        <div className="flex items-center gap-2.5">
          {standing.hasAvatar ? (
            <img
              src={`/api/users/${encodeURIComponent(standing.username)}/avatar`}
              alt=""
              className="size-8 shrink-0 border border-[var(--ds-border)] object-cover"
            />
          ) : (
            <span className="inline-flex size-8 shrink-0 items-center justify-center border border-[var(--ds-border)] bg-[var(--ds-accent-soft)] text-[11px] font-semibold text-[var(--ds-accent)]">
              {getInitials(standing.displayName)}
            </span>
          )}
          <div className="min-w-0">
            <Link
              href={`/users/${encodeURIComponent(standing.username)}`}
              className={`ds-ledger-title ${
                standing.rankColorClass ?? ""
              }`}
            >
              {standing.displayName}
            </Link>
            <span className="ds-ledger-slug">@{standing.username}</span>
          </div>
        </div>
      </td>
      <td className="num font-semibold text-[var(--ds-success)]">
        {standing.solved}
      </td>
      <td className="num text-[var(--ds-muted)]">
        {standing.penalty}
      </td>
    </tr>
  );
}
