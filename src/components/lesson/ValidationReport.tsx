"use client";

import {
  aggregateChecks,
  checkColor,
  checkDetail,
  checkLabel,
  checkLevel,
  checkVerdict,
  LoadingBlocks,
  normalizeStatus,
  StatusStamp,
  VALIDATION_LABELS,
  type ValidationReport as ReportData,
  type ValidationStatus,
} from "./types";

export function ValidationReport({
  status,
  report,
  validating,
  onValidate,
  canValidate = true,
  sandboxConfigured,
}: {
  status: ValidationStatus | string | undefined;
  report: ReportData | null | undefined;
  validating: boolean;
  onValidate: () => void;
  canValidate?: boolean;
  sandboxConfigured?: boolean;
}) {
  const backendStatus = normalizeStatus(status);
  const checks = Array.isArray(report?.checks) ? report.checks : [];
  const aggregate = aggregateChecks(checks, backendStatus);
  const reason = typeof report?.reason === "string" ? report.reason : undefined;
  const summary = typeof report?.summary === "string" ? report.summary : undefined;

  return (
    <section aria-label="Báo cáo kiểm chứng" className="space-y-4">
      <div className="ds-panel-header flex-wrap gap-3">
        <div>
          <span className="ds-eyebrow">KIỂM CHỨNG</span>
          <h3 className="mt-1" style={{ fontFamily: "var(--ds-display)", fontSize: "var(--ds-h3)" }}>
            Báo cáo kiểm tra chất lượng
          </h3>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <StatusStamp status={backendStatus} />
          {checks.length > 0 && aggregate !== backendStatus && <StatusStamp status={aggregate} short />}
        </div>
      </div>

      <div className="ds-panel-body space-y-4">
        <p style={{ color: "var(--ds-muted)" }}>
          Tổng hợp theo <strong style={{ color: "var(--ds-text-strong)" }}>trạng thái yếu nhất</strong> của từng mục
          kiểm tra; không làm tròn lên.{" "}
          {backendStatus === "VERIFIED"
            ? "Bài học đã được kiểm chứng đầy đủ sample và hidden trong sandbox."
            : "Chưa được phép gắn nhãn «Đã kiểm chứng» cho tới khi máy chủ trả VERIFIED."}
        </p>

        {reason && (
          <div
            className="border px-3 py-2 font-mono text-xs"
            style={{
              borderColor: "var(--ds-border-strong)",
              background: "var(--ds-surface)",
              color: reason === "SANDBOX_NOT_CONFIGURED" ? "var(--ds-warning)" : "var(--ds-text)",
            }}
          >
            Lý do: {reason}
          </div>
        )}

        {summary && <p style={{ color: "var(--ds-text)" }}>{summary}</p>}

        {sandboxConfigured === false && (
          <p style={{ color: "var(--ds-warning)" }}>
            Sandbox chưa được cấu hình — hệ thống không thực thi code do máy sinh ra, nên trạng thái tối đa là CHƯA KIỂM
            CHỨNG.
          </p>
        )}

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            className="ds-btn ds-btn-primary min-h-[44px]"
            onClick={onValidate}
            disabled={validating || !canValidate}
            aria-busy={validating}
          >
            {validating ? "Đang kiểm chứng…" : "Chạy kiểm chứng"}
          </button>
          <span style={{ color: "var(--ds-muted)" }}>
            {validating
              ? "Đang chạy validator tĩnh và (nếu có sandbox) validator động."
              : "Chạy lại sau mỗi lần chỉnh tay hoặc tạo lại từng phần."}
          </span>
        </div>

        {validating && (
          <div className="a2-skeleton-panel" aria-hidden="true">
            <div className="a2-skeleton a2-skeleton-line" />
            <div className="a2-skeleton a2-skeleton-line" style={{ width: "85%" }} />
            <div className="a2-skeleton a2-skeleton-line" style={{ width: "70%" }} />
          </div>
        )}

        {!validating && checks.length === 0 && (
          <div className="ds-empty border-t" style={{ borderColor: "var(--ds-border)" }}>
            <h2>Chưa có mục kiểm tra nào</h2>
            <p>{VALIDATION_LABELS[backendStatus]} · Nhấn «Chạy kiểm chứng» để tạo báo cáo chi tiết.</p>
          </div>
        )}

        {!validating && checks.length > 0 && (
          <div className="ds-ledger-wrap">
            <table className="ds-ledger" style={{ width: "100%", minWidth: 540 }}>
              <thead>
                <tr>
                  <th scope="col">Mục</th>
                  <th scope="col">Trạng thái</th>
                  <th scope="col">Chi tiết</th>
                </tr>
              </thead>
              <tbody>
                {checks.map((check, index) => {
                  const level = checkLevel(check.status ?? check.result ?? check.verdict);
                  const verdict = checkVerdict(check);
                  return (
                    <tr key={`${checkLabel(check)}-${index}`}>
                      <td style={{ color: "var(--ds-text-strong)" }}>{checkLabel(check)}</td>
                      <td>
                        <span className="ds-stamp" style={{ color: checkColor(level) }}>
                          {verdict}
                        </span>
                      </td>
                      <td style={{ color: "var(--ds-muted)" }}>{checkDetail(check)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <div className="ds-ledger-foot">
              Tổng hợp: <StatusStamp status={aggregate} short /> · Máy chủ:{" "}
              <StatusStamp status={backendStatus} short />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

export function ValidationLoading() {
  return <LoadingBlocks label="Đang kiểm chứng bài học" />;
}
