// Notes the article writer leaves for the consultant, and the wording check run on a draft
// before it is approved or published. Safe to use in the browser and on the server.
import { claimProblems } from "./socialRules";

// The same two shapes that cleanClinicalReviewFlags removes, plus any marks around them.
const NOTE = /(?:^[ \t>*_-]*)?\[NEEDS CLINICAL REVIEW[^\n\r]*|^[ \t>*_-]*Consultant Note\b[^\n\r]*/gim;

export interface ReviewItem {
  start: number;
  end: number;
  /** Exactly what sits in the article. */
  raw: string;
  /** The writer's question without the markers. Empty if none was given. */
  note: string;
  /** The text just above, which the note is usually about. Empty under a heading or picture. */
  paragraph: string;
  paragraphStart: number;
}

/** A marker and the note on the next line count as one item. */
export function reviewItems(body: string | undefined): ReviewItem[] {
  const text = body || "";
  const spans: Array<[number, number]> = [];
  for (const match of text.matchAll(NOTE)) {
    const start = match.index;
    const end = start + match[0].length;
    const last = spans[spans.length - 1];
    if (last && !text.slice(last[1], start).trim()) last[1] = end;
    else spans.push([start, end]);
  }
  return spans.map(([start, end], i) => {
    const raw = text.slice(start, end);
    const from = i > 0 ? spans[i - 1][1] : 0;
    const above = text.slice(from, start).trimEnd();
    const blank = above.lastIndexOf("\n\n");
    const block = above.slice(blank < 0 ? 0 : blank + 2).replace(/^\s+/, "");
    const paragraph = /^(#|!\[|\[(FEATURED )?IMAGE)/i.test(block) ? "" : block;
    const note = raw
      .replace(/\[NEEDS CLINICAL REVIEW(\]|:)?/gi, " ")
      .replace(/Consultant Note\s*:?/gi, " ")
      .replace(/[*_>\]]+/g, " ")
      .replace(/\s+/g, " ")
      .replace(/^[\s:-]+/, "")
      .trim();
    return { start, end, raw, note, paragraph, paragraphStart: from + above.length - block.length };
  });
}

export function openReviewNotes(body: string | undefined): string[] {
  return reviewItems(body).map((item) => item.raw);
}

/**
 * Takes a note out of the text. New wording goes where the note was, or, when
 * rewrite is set, takes the place of the paragraph above it as well.
 */
export function resolveReviewItem(body: string, item: ReviewItem, wording = "", rewrite = false): string {
  const from = rewrite && item.paragraph ? item.paragraphStart : item.start;
  return `${body.slice(0, from).trimEnd()}\n\n${wording.trim()}\n\n${body.slice(item.end).replace(/^\s+/, "")}`
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export interface DraftWords {
  title?: string;
  excerpt?: string;
  body?: string;
  faqs?: Array<{ question: string; answer: string }>;
}

export interface WordingWarning {
  problem: string;
  sentence: string;
}

/** Sentences that claim more than the evidence shows, or mention a treatment not offered. */
export function wordingWarnings({ title, excerpt, body, faqs }: DraftWords): WordingWarning[] {
  const text = [title, excerpt, (body || "").replace(NOTE, ""), ...(faqs || []).flatMap((f) => [f.question, f.answer])]
    .filter(Boolean)
    .join("\n");
  const seen = new Set<string>();
  const warnings: WordingWarning[] = [];
  for (const sentence of text.split(/(?<=[.!?])\s+|\n+/)) {
    for (const problem of claimProblems([sentence])) {
      if (seen.has(problem)) continue;
      seen.add(problem);
      warnings.push({ problem, sentence: sentence.replace(/^[#>*\s-]+/, "").trim() });
    }
  }
  return warnings;
}
