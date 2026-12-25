"use client";

import React, { useState } from "react";
import { PortalCard, PortalEmptyState } from "@/components/portal/ui";

// Small graphs for the staff pages, drawn with plain HTML so that they follow
// the portal's dark and light themes.

const SERIES_COLOURS = ["bg-portal-chart-1", "bg-portal-chart-2", "bg-portal-chart-3", "bg-portal-chart-4"];
const MAX_TICKS = 5;

export interface ChartSeries {
  label: string;
  /** One per column; null where there is nothing to show yet. */
  values: (number | null)[];
}

/** Whole-number axis values from 0 to just past the largest value. */
function axisTicks(largest: number): number[] {
  const rough = Math.max(largest, 1) / (MAX_TICKS - 1);
  const power = 10 ** Math.floor(Math.log10(Math.max(rough, 1)));
  const step = [1, 2, 5, 10].map((n) => n * power).find((n) => n >= rough) ?? 10 * power;
  return Array.from({ length: Math.ceil(Math.max(largest, 1) / step) + 1 }, (_, i) => i * step);
}

interface ChartCardProps {
  title: string;
  note: string;
  /** Shown in place of the graph when there is nothing to draw. */
  empty?: string | false;
  className?: string;
  children: React.ReactNode;
}

export function ChartCard({ title, note, empty, className = "", children }: ChartCardProps) {
  return (
    <PortalCard className={`space-y-4 min-w-0 ${className}`}>
      <div>
        <h3 className="text-base font-bold text-portal-text">{title}</h3>
        <p className="text-sm text-portal-text/70 mt-1">{note}</p>
      </div>
      {empty ? <PortalEmptyState message={empty} /> : children}
    </PortalCard>
  );
}

function Legend({ labels }: { labels: string[] }) {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1 mb-4 text-sm">
      {labels.map((label, i) => (
        <li key={label} className="flex items-center gap-2">
          <span aria-hidden="true" className={`w-3 h-3 rounded-sm ${SERIES_COLOURS[i]}`} />
          {label}
        </li>
      ))}
    </ul>
  );
}

export interface SplitBarItem {
  label: string;
  /** Short figure shown to the right of the label. */
  note: string;
  /** One per part, in the order of the legend. */
  values: number[];
}

/** One full-width bar per item, split by share, with the counts written underneath. */
export function SplitBars({ parts, items }: { parts: string[]; items: SplitBarItem[] }) {
  return (
    <div className="text-portal-text">
      <Legend labels={parts} />
      <ul className="space-y-5">
        {items.map(({ label, note, values }) => (
          <li key={label} className="text-sm">
            <span className="flex flex-wrap justify-between gap-x-4 mb-1">
              <span>{label}</span>
              <span className="font-semibold">{note}</span>
            </span>
            <span aria-hidden="true" className="flex gap-0.5 h-3 rounded overflow-hidden">
              {values.map((value, i) =>
                value > 0 ? <span key={parts[i]} className={SERIES_COLOURS[i]} style={{ flex: `${value} 0 0` }} /> : null
              )}
            </span>
            <span className="block mt-1 text-portal-text/70">
              {values.map((value, i) => `${parts[i]}: ${value}`).join(" · ")}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Ranked bars with the number at the end of each. */
export function BarList({ items }: { items: { label: string; value: number }[] }) {
  const largest = Math.max(...items.map((item) => item.value), 1);
  return (
    <ul className="space-y-3">
      {items.map(({ label, value }) => (
        <li key={label} className="text-sm text-portal-text">
          <span className="block mb-1">{label}</span>
          <span className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className="h-3 rounded-r bg-portal-chart-1"
              style={{ width: `${(value / largest) * 88}%` }}
            />
            <span className="font-semibold">{value}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

/** One column per month ("Dec 2026"). Several series are stacked, with a legend. */
export function ColumnChart({ columns, series }: { columns: string[]; series: ChartSeries[] }) {
  const [active, setActive] = useState<number | null>(null);
  const totals = columns.map((_, i) =>
    series.every(({ values }) => values[i] === null) ? null : series.reduce((sum, { values }) => sum + (values[i] ?? 0), 0)
  );
  const ticks = axisTicks(Math.max(...totals.map((total) => total ?? 0)));
  const top = ticks[ticks.length - 1];
  const stacked = series.length > 1;

  return (
    <div className="text-portal-text">
      {stacked && <Legend labels={series.map(({ label }) => label)} />}

      {/* The space on top holds the number above a column that reaches the top line */}
      <div className="flex gap-2 pt-5">
        <div aria-hidden="true" className="relative h-52 w-7 shrink-0 text-xs text-portal-text/70 tabular-nums">
          {ticks.map((tick) => (
            <span key={tick} className="absolute right-0 translate-y-1/2 text-xs" style={{ bottom: `${(tick / top) * 100}%` }}>
              {tick}
            </span>
          ))}
        </div>

        <div className="relative flex-1 min-w-0">
          <div aria-hidden="true" className="absolute inset-x-0 top-0 h-52">
            {ticks.map((tick) => (
              <span
                key={tick}
                className={`absolute inset-x-0 border-t ${tick === 0 ? "border-portal-text/40" : "border-portal-text/10"}`}
                style={{ bottom: `${(tick / top) * 100}%` }}
              />
            ))}
          </div>

          <ul className="relative flex">
            {columns.map((column, i) => {
              const total = totals[i];
              const drawn = series.map(({ values }, s) => ({ s, value: values[i] ?? 0 })).filter(({ value }) => value > 0);
              const summary =
                total === null
                  ? `${column}: nothing to show yet`
                  : `${column}: ${total}${stacked ? `. ${series.map(({ label, values }) => `${label} ${values[i] ?? 0}`).join(", ")}` : ""}`;
              return (
                <li key={column} className="relative flex-1 min-w-0">
                  <div
                    role="img"
                    aria-label={summary}
                    tabIndex={total === null ? undefined : 0}
                    onMouseEnter={() => setActive(i)}
                    onMouseLeave={() => setActive(null)}
                    onFocus={() => setActive(i)}
                    onBlur={() => setActive(null)}
                    className={`h-52 flex flex-col-reverse items-center rounded-t ${
                      active === i && total !== null ? "bg-portal-text/5" : ""
                    }`}
                  >
                    {drawn.map(({ s, value }, position) => (
                      <span
                        key={s}
                        className={`w-6 shrink-0 ${SERIES_COLOURS[s]} ${
                          position === drawn.length - 1 ? "rounded-t" : "border-t-2 border-portal-surface"
                        }`}
                        style={{ height: `${(value / top) * 100}%` }}
                      />
                    ))}
                    {total !== null && total > 0 && <span className="shrink-0 text-sm font-semibold leading-5">{total}</span>}
                  </div>
                  <span aria-hidden="true" className="block pt-2 text-center text-xs text-portal-text/70">
                    {column.split(" ").map((word) => (
                      <span key={word} className="block text-xs leading-4">
                        {word}
                      </span>
                    ))}
                  </span>

                  {stacked && active === i && total !== null && (
                    <div
                      aria-hidden="true"
                      className={`absolute z-10 top-2 w-48 p-3 rounded-xl border border-portal-border/20 bg-portal-surface-alt shadow-lg text-xs space-y-1 pointer-events-none ${
                        i < columns.length / 2 ? "left-full" : "right-full"
                      }`}
                    >
                      <p className="font-bold">{column}</p>
                      {series.map(({ label, values }, s) => (
                        <p key={label} className="flex items-center gap-2">
                          <span className={`w-2.5 h-2.5 rounded-sm shrink-0 ${SERIES_COLOURS[s]}`} />
                          <span className="flex-1">{label}</span>
                          <span className="font-semibold">{values[i] ?? 0}</span>
                        </p>
                      ))}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}
