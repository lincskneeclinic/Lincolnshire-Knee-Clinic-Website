// Server-only: share totals and readers' suggestions for future articles.
// Nothing about the visitor is ever stored with either.
import { blogArticles } from "@/data/articles";
import { getStoreValue, readStoreValueStrict, setStoreValue } from "@/lib/dataStore";
import { getDynamicArticles } from "@/lib/educationArticles";
import type { ShareChannel, ShareTotals } from "@/lib/shares";

const SHARES_KEY = "article-shares";
const IDEAS_KEY = "reader-ideas";

export const MAX_IDEA_LENGTH = 500;
const IDEA_DAYS = 365;
const MAX_IDEAS = 300;
// The box is open to anyone, so a flood of messages can't fill the database
const MAX_IDEAS_PER_DAY = 30;

export interface ReaderIdea {
  id: string;
  text: string;
  date: string;
  slug: string;
}

export async function isArticleSlug(slug: string): Promise<boolean> {
  return Object.hasOwn(blogArticles, slug) || Object.hasOwn(await getDynamicArticles(), slug);
}

// One at a time: each save rewrites the whole list, so two at once would lose one.
let queue: Promise<unknown> = Promise.resolve();

function inTurn<T>(job: () => Promise<T>): Promise<T> {
  const done = queue.then(job);
  queue = done.catch(() => {});
  return done;
}

async function save(key: string, value: unknown) {
  if (!(await setStoreValue(key, value))) throw new Error(`Could not save ${key}`);
}

export function readShareTotals(): Promise<Record<string, ShareTotals>> {
  return getStoreValue<Record<string, ShareTotals>>(SHARES_KEY, {});
}

export function recordShare(slug: string, channel: ShareChannel): Promise<void> {
  return inTurn(async () => {
    const shares = (await readStoreValueStrict<Record<string, ShareTotals>>(SHARES_KEY)) ?? {};
    const totals = (shares[slug] ??= {});
    totals[channel] = (totals[channel] ?? 0) + 1;
    await save(SHARES_KEY, shares);
  });
}

const recent = (ideas: ReaderIdea[]) => {
  const oldest = new Date(Date.now() - IDEA_DAYS * 86_400_000).toISOString().slice(0, 10);
  return ideas.filter((idea) => idea.date >= oldest);
};

export async function readReaderIdeas(): Promise<ReaderIdea[]> {
  return recent(await getStoreValue<ReaderIdea[]>(IDEAS_KEY, []));
}

/** Returns false when today's limit has been reached. */
export function addReaderIdea(slug: string, text: string): Promise<boolean> {
  return inTurn(async () => {
    const ideas = recent((await readStoreValueStrict<ReaderIdea[]>(IDEAS_KEY)) ?? []);
    const date = new Date().toISOString().slice(0, 10);
    if (ideas.filter((idea) => idea.date === date).length >= MAX_IDEAS_PER_DAY) return false;
    await save(IDEAS_KEY, [{ id: crypto.randomUUID(), text, date, slug }, ...ideas].slice(0, MAX_IDEAS));
    return true;
  });
}

export function deleteReaderIdea(id: string): Promise<void> {
  return inTurn(async () => {
    const ideas = (await readStoreValueStrict<ReaderIdea[]>(IDEAS_KEY)) ?? [];
    await save(IDEAS_KEY, ideas.filter((idea) => idea.id !== id));
  });
}
