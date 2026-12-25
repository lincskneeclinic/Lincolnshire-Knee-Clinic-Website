// Server-only: saves and reads how long each article is read for.
import type { ReadingReport, ReadingTotals } from "@/lib/articleReading";
import { readStoreValueStrict, setStoreValue } from "@/lib/dataStore";

const READING_KEY = "article-reading";

export async function readReadingTotals(): Promise<Record<string, ReadingTotals>> {
  return (await readStoreValueStrict<Record<string, ReadingTotals>>(READING_KEY)) ?? {};
}

async function save(slug: string, { seconds, outcome, previous }: ReadingReport) {
  const articles = await readReadingTotals();
  const totals = (articles[slug] ??= { left: 0, part: 0, end: 0, seconds: 0 });
  // A later report from the same page replaces its earlier one
  if (previous) totals[previous] = Math.max(0, totals[previous] - 1);
  totals[outcome] += 1;
  totals.seconds += seconds;
  if (!(await setStoreValue(READING_KEY, articles))) throw new Error("Could not save the reading totals");
}

// One at a time: each save rewrites the whole list, so two at once would lose one.
let queue: Promise<unknown> = Promise.resolve();

export function recordReading(slug: string, report: ReadingReport): Promise<void> {
  const saved = queue.then(() => save(slug, report));
  queue = saved.catch(() => {});
  return saved;
}
