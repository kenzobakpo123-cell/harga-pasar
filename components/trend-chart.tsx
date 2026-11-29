import { formatPrice } from "@/lib/format";
import { trendPoints } from "@/lib/price";

export function TrendChart({
  values,
  labels,
}: {
  values: number[];
  labels: string[];
}) {
  const points = trendPoints(values, 480, 120);
  const min = values.length ? Math.min(...values) : 0;
  const max = values.length ? Math.max(...values) : 0;

  return (
    <div className="trend-chart">
      <svg viewBox="0 0 480 120" role="img" aria-label="Grafik perubahan harga beberapa minggu terakhir">
        <path d="M0 114h480" stroke="var(--line)" strokeWidth="1" />
        <path d="M0 60h480" stroke="var(--line)" strokeWidth="1" strokeDasharray="4 6" />
        <polyline points={points} fill="none" stroke="var(--accent)" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
        {values.map((value, index) => {
          const x = values.length === 1 ? 0 : (index * 480) / (values.length - 1);
          const span = max - min || 1;
          const y = 114 - 6 - ((value - min) / span) * 102;
          return <circle key={`${value}-${index}`} cx={x} cy={y} r="4" fill="var(--paper)" stroke="var(--accent)" strokeWidth="2" />;
        })}
      </svg>
      <div className="trend-labels">
        <span>{labels[0] ?? "—"}</span>
        <span>
          {formatPrice(min)} — {formatPrice(max)}
        </span>
        <span>{labels[labels.length - 1] ?? "—"}</span>
      </div>
    </div>
  );
}
