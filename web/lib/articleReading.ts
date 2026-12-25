// How visitors read an article. Safe to import in the browser; saving and
// reading the totals is in articleReadingStore.ts.
// Totals for each article only: never add anything about the visitor.

export const READING_OUTCOMES = ["left", "part", "end"] as const;
export type ReadingOutcome = (typeof READING_OUTCOMES)[number];

/** Anyone who leaves sooner than this is counted as having left straight away. */
export const MIN_READING_SECONDS = 10;
/** Longest time one report can add, so that one forgotten page can't distort the average. */
export const MAX_READING_SECONDS = 1800;

export interface ReadingReport {
  /** Reading time since the previous report from the same page. */
  seconds: number;
  outcome: ReadingOutcome;
  /** What this page reported last time, if it has already sent a report. */
  previous?: ReadingOutcome;
}

export type ReadingTotals = Record<ReadingOutcome, number> & { seconds: number };

export interface ArticleReading extends ReadingTotals {
  slug: string;
  title: string;
}

const isOutcome = (value: unknown): value is ReadingOutcome => READING_OUTCOMES.includes(value as ReadingOutcome);

export function isReadingReport(value: unknown): value is ReadingReport {
  if (typeof value !== "object" || value === null) return false;
  const { seconds, outcome, previous } = value as Record<string, unknown>;
  return (
    Number.isInteger(seconds) &&
    (seconds as number) >= 0 &&
    (seconds as number) <= MAX_READING_SECONDS &&
    isOutcome(outcome) &&
    (previous === undefined || isOutcome(previous))
  );
}
