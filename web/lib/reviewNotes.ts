// Notes the article writer leaves for the consultant, and the wording check run on a draft
// before it is approved or published. Safe to use in the browser and on the server.
import { claimProblems } from "./socialRules";

// The same two shapes that cleanClinicalReviewFlags removes.
const NOTE = /\[NEEDS CLINICAL REVIEW[^\n\r]*|^[ \t>*_-]*Consultant Note\b[^\n\r]*/gim;

export function openReviewNotes(body: string | undefined): string[] {
  return (body || "").match(NOTE) || [];
}

/** Takes one note out of the text once the consultant has checked the point. */
export function removeReviewNote(body: string, note: string): string {
  return body
    .replace(note, "")
    .replace(/[ \t]+$/gm, "")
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
