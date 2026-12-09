import React, { useMemo, useState } from "react";
import type { ClickStat } from "../../types";
import { BarChartIcon } from "../ui/Icons";
import { EmptyState } from "../ui/EmptyState";

export function formatUtcDate(isoDate: string, style: "short" | "full" = "short"): string {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "UTC",
    month: "short",
    day: "numeric",
    ...(style === "full" ? { year: "numeric" } : {}),
  }).format(parsed);
}

interface SparklineProps {
  stats?: ClickStat[];
}

export const Sparkline: React.FC<SparklineProps> = ({ stats = [] }) => {
  const bars = useMemo(() => {
    const recent = stats.slice(-7);
    const max = Math.max(...recent.map((s) => s.count), 1);
    const padded = Array.from({ length: 7 }, (_, idx) => {
      const offset = 7 - recent.length;
      if (idx < offset) return { count: 0, ratio: 0.12 };
      const count = recent[idx - offset].count;
      return { count, ratio: Math.max(0.14, count / max) };
    });
    return padded;
  }, [stats]);

  return (
    <div
      aria-hidden="true"
      style={{
        display: "inline-flex",
        alignItems: "flex-end",
        gap: 3,
        height: 22,
        width: 48,
      }}
      title={stats.length ? `${stats.length} active day(s)` : "No click history yet"}
    >
      {bars.map((bar, idx) => (
        <span
          key={idx}
          style={{
            flex: 1,
            height: `${Math.round(bar.ratio * 100)}%`,
            borderRadius: 2,
            backgroundColor: bar.count > 0 ? "var(--accent)" : "var(--border)",
            opacity: bar.count > 0 ? 0.85 : 0.6,
          }}
        />
      ))}
    </div>
  );
};

interface DailyClicksChartProps {
  stats: ClickStat[];
  totalClicks: number;
}

export const DailyClicksChart: React.FC<DailyClicksChartProps> = ({ stats, totalClicks }) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const summary = useMemo(() => {
    if (stats.length === 0) {
      return { peakDay: "—", peakCount: 0, avgPerDay: "0" };
    }
    let peak = stats[0];
    for (const item of stats) {
      if (item.count > peak.count) peak = item;
    }
    const avg = totalClicks / stats.length;
    return {
      peakDay: formatUtcDate(peak.date, "short"),
      peakCount: peak.count,
      avgPerDay: avg % 1 === 0 ? String(avg) : avg.toFixed(1),
    };
  }, [stats, totalClicks]);

  if (stats.length === 0) {
    return (
      <EmptyState
        icon={<BarChartIcon size={22} />}
        title="No clicks recorded yet"
        description="Once visitors open this short link, daily click counts will appear here."
      />
    );
  }

  const maxCount = Math.max(...stats.map((s) => s.count), 1);
  const chartHeight = 176;
  const chartWidth = Math.max(360, stats.length * 56);
  const barSlot = chartWidth / stats.length;
  const barWidth = Math.min(34, Math.max(14, barSlot * 0.54));

  return (
    <div>
      <div className="chart-summary">
        <div className="chart-summary__item">
          <div className="chart-summary__label">Total clicks</div>
          <div className="chart-summary__val tabular">{totalClicks}</div>
        </div>
        <div className="chart-summary__item">
          <div className="chart-summary__label">Peak day ({summary.peakDay})</div>
          <div className="chart-summary__val tabular">{summary.peakCount}</div>
        </div>
        <div className="chart-summary__item">
          <div className="chart-summary__label">Avg / active day</div>
          <div className="chart-summary__val tabular">{summary.avgPerDay}</div>
        </div>
      </div>

      <div className="chart-box">
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 10,
            fontSize: 12.5,
            color: "var(--ink-secondary)",
          }}
        >
          <span style={{ fontWeight: 600 }}>Clicks per day (UTC)</span>
          {hoveredIdx !== null && stats[hoveredIdx] ? (
            <span className="mono" style={{ color: "var(--ink-primary)", fontWeight: 600 }}>
              {formatUtcDate(stats[hoveredIdx].date, "full")}: {stats[hoveredIdx].count} click
              {stats[hoveredIdx].count === 1 ? "" : "s"}
            </span>
          ) : (
            <span>{stats.length} active day{stats.length === 1 ? "" : "s"}</span>
          )}
        </div>

        <div style={{ width: "100%", overflowX: "auto" }}>
          <svg
            viewBox={`0 0 ${chartWidth} ${chartHeight + 30}`}
            style={{ width: "100%", minWidth: Math.min(chartWidth, 420), height: 206, display: "block" }}
            role="img"
            aria-label="Daily clicks bar chart"
          >
            {[0.25, 0.5, 0.75, 1].map((step) => {
              const y = chartHeight - step * (chartHeight - 24);
              return (
                <line
                  key={step}
                  x1={0}
                  y1={y}
                  x2={chartWidth}
                  y2={y}
                  stroke="var(--border)"
                  strokeDasharray="3 4"
                />
              );
            })}

            {stats.map((stat, idx) => {
              const height = Math.max(6, (stat.count / maxCount) * (chartHeight - 28));
              const x = idx * barSlot + (barSlot - barWidth) / 2;
              const y = chartHeight - height;
              const isHovered = hoveredIdx === idx;

              return (
                <g
                  key={stat.date}
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                  style={{ cursor: "pointer" }}
                >
                  <rect
                    x={x}
                    y={y}
                    width={barWidth}
                    height={height}
                    rx={5}
                    fill={isHovered ? "var(--accent-hover)" : "var(--accent)"}
                    opacity={hoveredIdx === null || isHovered ? 1 : 0.65}
                  />
                  <text
                    x={x + barWidth / 2}
                    y={y - 6}
                    textAnchor="middle"
                    fontSize={11}
                    fontFamily="var(--font-mono)"
                    fontWeight={600}
                    fill="var(--ink-primary)"
                  >
                    {stat.count}
                  </text>
                  <text
                    x={x + barWidth / 2}
                    y={chartHeight + 18}
                    textAnchor="middle"
                    fontSize={11}
                    fill="var(--ink-secondary)"
                  >
                    {formatUtcDate(stat.date, "short")}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      <table className="daily-table">
        <thead>
          <tr>
            <th>Date (UTC)</th>
            <th>Clicks</th>
            <th>Share</th>
          </tr>
        </thead>
        <tbody>
          {[...stats].reverse().map((stat) => {
            const pct = totalClicks > 0 ? Math.round((stat.count / totalClicks) * 100) : 0;
            return (
              <tr key={stat.date}>
                <td>{formatUtcDate(stat.date, "full")}</td>
                <td className="mono" style={{ fontWeight: 600 }}>
                  {stat.count}
                </td>
                <td className="tabular" style={{ color: "var(--ink-secondary)" }}>
                  {pct}%
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};
