"use client";

import { ArrowRight, Coins } from "lucide-react";
import { Button } from "@/components/Button";

export function ConvertTab({
  points,
  pointsToConvert,
  onPointsChange,
  onConvert,
  isConverting,
}: {
  points: number;
  pointsToConvert: number;
  onPointsChange: (val: number) => void;
  onConvert: () => void;
  isConverting: boolean;
}) {
  const receivedCoins = pointsToConvert * 10;
  const invalid = points < 1 || pointsToConvert < 1 || pointsToConvert > points;

  return (
    <section className="ds-index-section" aria-labelledby="convert-heading">
      <div className="ds-section-head">
        <div>
          <p className="ds-eyebrow">Quầy đổi</p>
          <h2 id="convert-heading">Đổi điểm chuyên cần</h2>
        </div>
        <span className="ds-section-index">Tỉ giá cố định 1 : 10</span>
      </div>

      <div className="ds-exchange">
        <div className="ds-exchange-rate">
          <p className="ds-eyebrow">Tỉ giá niêm yết</p>
          <p className="ds-exchange-eq" aria-label="Một điểm chuyên cần đổi mười A2 Coin">
            <span>1</span>
            <small>điểm</small>
            <ArrowRight className="ds-exchange-arrow" aria-hidden="true" />
            <span>10</span>
            <small>A2C</small>
          </p>

          <dl className="ds-exchange-facts">
            <div>
              <dt>Điểm chuyên cần hiện có</dt>
              <dd>{points.toLocaleString("vi-VN")}</dd>
            </div>
            <div>
              <dt>Số dư sau quy đổi</dt>
              <dd>{Math.max(0, points - pointsToConvert).toLocaleString("vi-VN")}</dd>
            </div>
          </dl>

          <p className="ds-exchange-note">
            Điểm chuyên cần sinh ra từ hoạt động giải bài. Quy đổi là một chiều:
            điểm đã đổi không hoàn lại được, nhưng A2 Coin dùng được ở chợ thẻ và
            Gacha Shop.
          </p>
        </div>

        <div className="ds-exchange-form">
          <div className="ds-field">
            <label className="ds-label" htmlFor="convert-points">
              Số điểm muốn quy đổi
            </label>
            <div className="ds-exchange-row">
              <input
                id="convert-points"
                type="number"
                min="1"
                max={points}
                value={pointsToConvert}
                onChange={(e) => onPointsChange(Math.max(1, Number(e.target.value)))}
                className="ds-input ds-exchange-input"
              />
              <Button
                variant="secondary"
                size="sm"
                onClick={() => onPointsChange(Math.max(1, points))}
              >
                Tất cả
              </Button>
            </div>
          </div>

          <div className="ds-exchange-quick" role="group" aria-label="Chọn nhanh số điểm">
            {[10, 50, 100, 500].map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => onPointsChange(value)}
                className="ds-market-filter"
              >
                +{value}
              </button>
            ))}
          </div>

          <div className="ds-exchange-result">
            <span>Nhận được</span>
            <strong>
              <Coins aria-hidden="true" />
              {receivedCoins.toLocaleString("vi-VN")}
              <small>A2C</small>
            </strong>
          </div>

          <Button
            variant="primary"
            size="lg"
            className="ds-exchange-submit"
            disabled={isConverting || invalid}
            onClick={onConvert}
          >
            {isConverting
              ? "Đang quy đổi…"
              : `Xác nhận đổi sang ${receivedCoins.toLocaleString("vi-VN")} A2C`}
          </Button>
        </div>
      </div>
    </section>
  );
}
