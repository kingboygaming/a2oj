"use client";

import { ScrollText } from "lucide-react";
import { TransactionView } from "./types";

export function HistoryTab({
  transactions,
}: {
  transactions: TransactionView[];
}) {
  return (
    <section className="ds-index-section" aria-labelledby="history-heading">
      <div className="ds-section-head">
        <div>
          <p className="ds-eyebrow">Sao kê</p>
          <h2 id="history-heading">Lịch sử biến động số dư</h2>
        </div>
        <span className="ds-section-index">
          {transactions.length.toLocaleString("vi-VN")} bút toán gần nhất
        </span>
      </div>

      {transactions.length === 0 ? (
        <div className="ds-empty">
          <div className="ds-empty-mark" aria-hidden="true">
            <ScrollText />
          </div>
          <h3>Chưa có giao dịch nào</h3>
          <p>
            Các lần đổi điểm, mua bán thẻ và tách thẻ sẽ được ghi vào sổ này ngay khi
            hoàn tất.
          </p>
        </div>
      ) : (
        <div
          className="ds-ledger-wrap"
          role="region"
          tabIndex={0}
          aria-label="Lịch sử giao dịch, cuộn ngang"
        >
          <table className="ds-ledger ds-ledger-history">
            <caption className="sr-only">
              Biến động A2 Coin và điểm chuyên cần theo thời gian
            </caption>
            <thead>
              <tr>
                <th scope="col">Thời gian</th>
                <th scope="col">Loại</th>
                <th scope="col">Chi tiết</th>
                <th scope="col" className="num">Biến động</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((tx) => (
                <tr key={tx.id}>
                  <td className="ds-history-time">
                    {new Date(tx.createdAt).toLocaleDateString("vi-VN", {
                      hour: "2-digit",
                      minute: "2-digit",
                      day: "2-digit",
                      month: "2-digit",
                    })}
                  </td>
                  <td>
                    <span className="ds-stamp ds-stamp-accent">{tx.type}</span>
                  </td>
                  <td className="ds-history-desc">{tx.description}</td>
                  <td
                    className={
                      tx.amount > 0 ? "num ds-history-plus" : "num ds-history-minus"
                    }
                  >
                    {tx.amount > 0
                      ? `+${tx.amount.toLocaleString("vi-VN")}`
                      : tx.amount.toLocaleString("vi-VN")}{" "}
                    {tx.currency === "A2_COIN" ? "A2C" : "pts"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
