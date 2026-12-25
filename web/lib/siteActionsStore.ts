// Server-only: saves and reads the monthly totals of visitor actions.
import { readStoreValueStrict, setStoreValue } from "@/lib/dataStore";
import { londonToday } from "@/lib/newsBanner";
import type { MonthlyActions, SiteAction } from "@/lib/siteActions";

const MONTHLY_KEY = "site-actions-by-month";
// All-time totals of the three oldest actions, shown at the top of the staff overview
const ALL_TIME_KEY = "event-counters";
const ALL_TIME_ACTIONS: SiteAction[] = ["call_now", "book_appointment", "whatsapp_click"];

type Counts = Record<string, number>;

const addOne = (counts: Counts, key: string) => {
  counts[key] = (counts[key] || 0) + 1;
};

async function save(action: SiteAction, detail?: string) {
  const months = (await readStoreValueStrict<Record<string, Counts>>(MONTHLY_KEY)) ?? {};
  const counts = (months[londonToday().slice(0, 7)] ??= {});
  addOne(counts, action);
  if (detail) addOne(counts, `${action}:${detail}`);
  if (!(await setStoreValue(MONTHLY_KEY, months))) throw new Error("Could not save the monthly totals");

  if (ALL_TIME_ACTIONS.includes(action)) {
    const totals = (await readStoreValueStrict<Counts>(ALL_TIME_KEY)) ?? {};
    addOne(totals, action);
    await setStoreValue(ALL_TIME_KEY, totals);
  }
}

// One at a time: each save rewrites the whole list, so two at once would lose one.
let queue: Promise<unknown> = Promise.resolve();

export function recordSiteAction(action: SiteAction, detail?: string): Promise<void> {
  const saved = queue.then(() => save(action, detail));
  queue = saved.catch(() => {});
  return saved;
}

/** Newest month first. */
export async function readMonthlyActions(): Promise<MonthlyActions[]> {
  const months = (await readStoreValueStrict<Record<string, Counts>>(MONTHLY_KEY)) ?? {};
  return Object.entries(months)
    .map(([month, counts]) => ({ month, counts }))
    .sort((a, b) => b.month.localeCompare(a.month));
}
