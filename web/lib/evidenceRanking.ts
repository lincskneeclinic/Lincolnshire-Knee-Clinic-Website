// Scores and orders the portal's suggested evidence sources, so the strongest and
// best-fitting ones are listed first. The score is built from what can be read in a
// search result (kind of source, fit to the page, year). It does not judge how well
// a study was done, so the reviewer still has to read a source before using it.
import type { ReviewablePage } from "@/lib/clinicalReview";
import { isTrustedSite, subjectOf } from "@/lib/evidenceSearch";
import type { SerperSearchResult } from "@/lib/webSourceFetch";

export interface RankedResult extends SerperSearchResult {
  /** Out of 100. */
  score: number;
  /** Why it scored that, in plain words. */
  reasons: string[];
  /** Something the reviewer should know before adding it. */
  warning?: string;
}

/** Treatments the clinic does not offer (robotic surgery: not yet). */
const NOT_OFFERED: { pattern: RegExp; warning: string }[] = [
  {
    pattern: /autologous chondrocyte|\bM?ACI\b|chondrosphere|\bta477\b|\bta508\b/i,
    warning: "About chondrocyte implantation (ACI), which the clinic doesn't offer.",
  },
  { pattern: /robot/i, warning: "About robotic surgery, which the clinic doesn't offer yet." },
];

/** A neighbouring subject that a page's searches often bring up. */
const OTHER_SUBJECT: Record<string, { pattern: RegExp; warning: string }> = {
  "treatments/cartilage-procedures": { pattern: /menisc/i, warning: "Mainly about the meniscus, not this page's subject." },
  "conditions/cartilage-injury": { pattern: /menisc/i, warning: "Mainly about the meniscus, not this page's subject." },
};

const isSite = (source: string, site: string) => source === site || source.endsWith(`.${site}`);

/** The kind of source, strongest first. A title says more than the text, which may only mention other studies. */
function kindOf({ title, url, source, summary }: SerperSearchResult): { label: string; points: number } {
  const start = summary.slice(0, 300);
  const says = (pattern: RegExp) => pattern.test(title) || pattern.test(start);
  if (isSite(source, "nice.org.uk")) return { label: "NICE guidance", points: 55 };
  if (says(/systematic review|meta-?analysis|cochrane/i) || isSite(source, "cochrane.org") || isSite(source, "cochranelibrary.com")) {
    return { label: "Systematic review", points: 50 };
  }
  // Title only: a study's text often mentions the guidelines it is compared with.
  if (/guidelines?\b|consensus|recommendations/i.test(title)) return { label: "Guideline or consensus", points: 45 };
  if (["boa.ac.uk", "baskonline.com", "rcseng.ac.uk"].some((site) => isSite(source, site))) {
    return { label: "Professional body", points: 45 };
  }
  if (isSite(source, "nhs.uk") || isSite(source, "nhsinform.scot")) return { label: "NHS patient information", points: 40 };
  if (says(/randomi[sz]ed|\btrial\b/i) && !/nhs|arthritis/i.test(url)) return { label: "Clinical trial", points: 35 };
  if (isSite(source, "arthritis-uk.org") || isSite(source, "versusarthritis.org")) {
    return { label: "Charity patient information", points: 25 };
  }
  return { label: "Research article", points: 20 };
}

function scoreResult(
  page: Pick<ReviewablePage, "pageId" | "name">,
  result: SerperSearchResult,
  year: number | undefined,
  thisYear: number,
  noMatch = "page subject only in the text"
): RankedResult {
  const kind = kindOf(result);
  const reasons = [kind.label];
  let score = kind.points;

  const subject = subjectOf(page);
  if (subject.test(result.title)) {
    score += 30;
    reasons.push("title matches this page");
  } else {
    reasons.push(noMatch);
  }
  if (/knee|patell|menisc|cruciate/i.test(result.title)) score += 5;

  if (year) {
    const age = thisYear - year;
    score += age <= 5 ? 10 : age <= 10 ? 5 : -10;
    reasons.push(age > 10 ? `${year}, may be out of date` : String(year));
  }

  const mentioned = `${result.title} ${result.url}`;
  const warning =
    NOT_OFFERED.find(({ pattern }) => pattern.test(mentioned))?.warning ??
    (OTHER_SUBJECT[page.pageId]?.pattern.test(result.title) ? OTHER_SUBJECT[page.pageId].warning : undefined);
  if (warning) score -= 45;

  return { ...result, score: Math.max(0, Math.min(100, score)), reasons, ...(warning ? { warning } : {}) };
}

/** Highest score first; equal scores keep the order the search gave them. */
export function rankResults(
  page: Pick<ReviewablePage, "pageId" | "name">,
  results: SerperSearchResult[],
  years: Map<string, number>,
  thisYear: number = new Date().getFullYear()
): RankedResult[] {
  return results.map((result) => scoreResult(page, result, years.get(result.url), thisYear)).sort((a, b) => b.score - a.score);
}

/** Publishers not searched for suggestions, but fine to keep if a page already cites them. */
const ALSO_RECOGNISED = [
  "ncbi.nlm.nih.gov",
  "springer.com",
  "sciencedirect.com",
  "sagepub.com",
  "wiley.com",
  "cartilagejournal.org",
  "aaos.org",
  "gov.uk",
  "healthdirect.gov.au",
  "safetyandquality.gov.au",
  "health.nsw.gov.au",
  "nhsaaa.net",
  "csp.org.uk",
  "racgp.org.au",
  "acep.org",
  "ifspt.org",
  "doi.org",
  "research.regionh.dk",
];

/**
 * Scores a reference a page already has, to show which ones may need removing. Only
 * its wording and address are known, so there is no page text to look through.
 */
export function scoreReference(
  page: Pick<ReviewablePage, "pageId" | "name">,
  { text, url }: { text: string; url?: string },
  thisYear: number = new Date().getFullYear()
): { score: number; reasons: string[]; warning?: string } {
  const address = url ?? text.match(/\b(?:[a-z0-9-]+\.)+(?:uk|org|com|net|au|gov|scot|edu)\b/i)?.[0] ?? "";
  let source = address
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/^www\./, "")
    .split("/")[0];
  // A typed citation may name NICE or the NHS without giving an address.
  if (!source) {
    if (/^NICE\b|National Institute for Health and Care Excellence/.test(text)) source = "nice.org.uk";
    else if (/^NHS\b/.test(text)) source = "nhs.uk";
  }

  const title = text.replace(/ \([^()]+\.[^()]+\)$/, "");
  const scored = scoreResult(
    page,
    { title, url: url ?? "", source, summary: "" },
    publicationYear(undefined, title, ""),
    thisYear,
    "title doesn't name this page's subject"
  );
  const recognised =
    !source || isTrustedSite(source) || ALSO_RECOGNISED.some((site) => isSite(source, site));
  if (recognised) return { score: scored.score, reasons: scored.reasons, warning: scored.warning };
  return {
    score: Math.max(0, scored.score - 30),
    reasons: scored.reasons,
    warning: scored.warning ?? "Not an NHS, NICE, professional body or journal website.",
  };
}

/** The publication year, where the search result states one. */
export function publicationYear(date: string | undefined, title: string, snippet: string): number | undefined {
  const stated = date?.match(/\b(19|20)\d{2}\b/) ?? snippet.match(/· ((?:19|20)\d{2}) ·/) ?? title.match(/\(((?:19|20)\d{2})\)/);
  if (!stated) return undefined;
  return Number(stated[0].match(/(19|20)\d{2}/)![0]);
}
