import {
  Gauge,
  Layers,
  Network,
  Search,
  Sigma,
  Type,
  Workflow,
  type LucideIcon,
} from "lucide-react";

export type SkillCategory = {
  key: string;
  name: string;
  icon: string;
  solvedCount: number;
  totalAvailable: number;
  color: string; // Tailwind color class for progress bar
  bgGradient: string;
};

interface SkillDistributionProps {
  categories: SkillCategory[];
  totalSolved: number;
  className?: string;
}

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  dp: Workflow,
  graph: Network,
  data_structures: Layers,
  math: Sigma,
  search_sort: Search,
  greedy: Gauge,
  string: Type,
};

export function SkillDistribution({
  categories,
  totalSolved,
  className = "",
}: SkillDistributionProps) {
  // Sort by solved count descending
  const sorted = [...categories].sort((a, b) => b.solvedCount - a.solvedCount);

  return (
    <section
      className={`ds-section-block ds-skill-section ${className}`}
      aria-labelledby="skill-heading"
    >
      <div className="ds-section-head">
        <div>
          <p className="ds-eyebrow">Theo chủ đề</p>
          <h2 id="skill-heading">Phân bố kỹ năng thuật toán</h2>
        </div>
        <span className="ds-section-index">{totalSolved} bài đã AC</span>
      </div>

      <div className="ds-skill-ledger">
        {sorted.map((cat) => {
          const percentOfSolved =
            totalSolved > 0
              ? Math.round((cat.solvedCount / totalSolved) * 100)
              : 0;
          const percentOfTopic =
            cat.totalAvailable > 0
              ? Math.min(
                  100,
                  Math.round((cat.solvedCount / cat.totalAvailable) * 100)
                )
              : 0;
          const Icon = CATEGORY_ICONS[cat.key] ?? Layers;

          return (
            <div key={cat.key} className="ds-skill-row">
              <span className="ds-skill-mark" aria-hidden="true">
                <Icon className="size-4" />
              </span>

              <div className="ds-skill-body">
                <div className="ds-skill-line">
                  <span className="ds-skill-name">{cat.name}</span>
                  <span className="ds-skill-count">
                    <strong>{cat.solvedCount}</strong>
                    <span>/{cat.totalAvailable}</span>
                  </span>
                </div>

                <div
                  className="ds-skill-track"
                  role="progressbar"
                  aria-valuemin={0}
                  aria-valuemax={cat.totalAvailable}
                  aria-valuenow={cat.solvedCount}
                  aria-label={`${cat.name}: đã giải ${cat.solvedCount} trên ${cat.totalAvailable} bài`}
                >
                  <span
                    className="ds-skill-bar"
                    style={{ width: `${percentOfTopic}%` }}
                  />
                </div>

                <div className="ds-skill-meta">
                  <span>
                    Hoàn thành{" "}
                    <strong>{percentOfTopic}%</strong>
                  </span>
                  <span>
                    Chiếm <strong>{percentOfSolved}%</strong> tổng bài giải
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
