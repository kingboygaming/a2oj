const STYLES: Record<string, { className: string; label: string }> = {
  AC: { className: "ds-badge-success", label: "AC" },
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
  return (
    <span className={`ds-badge ${style.className}`.trim()}>
      <span className="ds-badge-dot" aria-hidden="true" />
      {style.label}
    </span>
  );
}
