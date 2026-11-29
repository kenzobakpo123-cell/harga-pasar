export type Trend = "up" | "down" | "flat" | "unknown";

export function average(values: number[]): number | null {
  if (values.length === 0) return null;
  return Math.round(values.reduce((sum, value) => sum + value, 0) / values.length);
}

export function median(values: number[]): number | null {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0
    ? Math.round((sorted[middle - 1] + sorted[middle]) / 2)
    : sorted[middle];
}

export function percentageChange(current: number | null, previous: number | null): number | null {
  if (current === null || previous === null || previous <= 0) return null;
  return Math.round(((current - previous) / previous) * 1000) / 10;
}

export function priceDirection(current: number | null, previous: number | null): Trend {
  const change = percentageChange(current, previous);
  if (change === null || change === 0) return "flat";
  return change > 0 ? "up" : "down";
}

export function formatChange(change: number | null): string {
  if (change === null) return "—";
  if (change === 0) return "Stabil";
  const text = new Intl.NumberFormat("id-ID", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }).format(Math.abs(change));
  return `${change > 0 ? "+" : "−"}${text}%`;
}

export function priceSpread(values: number[]): number {
  if (values.length === 0) return 0;
  return Math.max(...values) - Math.min(...values);
}

export function trendPoints(values: number[], width = 240, height = 64): string {
  if (values.length === 0) return "";
  const points = values.length === 1 ? [values[0], values[0]] : values;
  const min = Math.min(...points);
  const max = Math.max(...points);
  const span = max - min || 1;
  const step = width / (points.length - 1);
  return points
    .map((value, index) => {
      const x = Math.round(index * step * 10) / 10;
      const y = Math.round((height - 6 - ((value - min) / span) * (height - 12)) * 10) / 10;
      return `${x},${y}`;
    })
    .join(" ");
}
