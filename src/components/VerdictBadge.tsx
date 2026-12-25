const STYLES: Record<string, { className: string; label: string }> = {
  AC: { className: "ds-badge-success", label: "AC" },
  PAC: { className: "ds-badge-warning", label: "PAC" },
  PARTIAL: { className: "ds-badge-warning", label: "PAC" },
  WA: { className: "ds-badge-danger", label: "WA" },
  TLE: { className: "ds-badge-warning", label: "TLE" },
  RTE: { className: "ds-badge-danger", label: "RE" },
  CE: { className: "ds-badge-warning", label: "CE" },
  MLE: { className: "ds-badge-info", label: "MLE" },
  QUEUED: { className: "ds-badge-info", label: "QUEUED" },
  RUNNING: { className: "ds-badge-accent", label: "..." },
};

export function VerdictBadge({ verdict }: { verdict: string }) {
  const style = STYLES[verdict] ?? { className: "", label: verdict };
  const fx =
    verdict === "AC"
      ? "verdict-fx verdict-fx-ac"
      : verdict === "WA" || verdict === "RTE"
        ? "verdict-fx verdict-fx-wa"
        : verdict === "PAC" || verdict === "PARTIAL"
          ? "verdict-fx verdict-fx-pac"
          : "";
  return (
    <span className={`ds-badge ${style.className} ${fx}`.trim()}>
      <span className="ds-badge-dot" aria-hidden="true" />
      {style.label}
    </span>
  );
}
