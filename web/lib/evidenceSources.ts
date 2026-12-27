// Reading the free-text evidence sources saved for a page. Shared by the public
// References list and the portal's Clinical Review screen, so both see the same entries.

export interface EvidenceReference {
  text: string;
  url?: string;
}

/**
 * Typed citations leave out "www.", but some NHS sites do not answer without
 * it. The NCBI hosts (pubmed, pmc) are the exception: they have no "www." form.
 */
function toPageUrl(address: string): string {
  const needsWww = !address.startsWith("www.") && !/^[^/]*ncbi\.nlm\.nih\.gov\//.test(address);
  return `https://${needsWww ? "www." : ""}${address}`;
}

const TITLED_LINK = /^(.+) — (https?:\/\/\S+)$/;

/**
 * Splits the saved text into single entries. A line is either one "Title — https://…"
 * entry (added from the portal's reference search) or typed citations separated by ";".
 */
export function splitEvidenceEntries(evidenceSource: string): string[] {
  return evidenceSource
    .split("\n")
    .map((line) => line.trim())
    .flatMap((line) => (TITLED_LINK.test(line) ? [line] : line.split(/;\s+/)))
    .filter(Boolean);
}

/**
 * Typed citations, such as "NHS — Arthroscopy, nhs.uk/arthroscopy/", are linked only
 * when they end in the address of a specific page. A bare domain stays as plain text,
 * so citation wording is never used as a link address.
 */
export function parseEvidenceEntry(entry: string): EvidenceReference {
  const titled = entry.match(TITLED_LINK);
  if (titled) return { text: titled[1].trim(), url: titled[2] };

  const page = entry.match(/^(.+), ((?:[a-z0-9-]+\.)+[a-z]{2,}\/[^\s]*[^\s.])\.?$/i);
  return page ? { text: page[1], url: toPageUrl(page[2]) } : { text: entry };
}

export function parseEvidenceSource(evidenceSource: string): EvidenceReference[] {
  return splitEvidenceEntries(evidenceSource).map(parseEvidenceEntry);
}

/** The same page can be saved with or without "www." or a final slash. */
export function comparableUrl(url: string): string {
  return url.toLowerCase().replace(/^https?:\/\/(?:www\.)?/, "").replace(/\/$/, "");
}

/** Keeps the first of any references that link to the same page, or have the same text and no link. */
export function withoutRepeats(references: EvidenceReference[]): EvidenceReference[] {
  const seen = new Set<string>();
  return references.filter(({ text, url }) => {
    const key = url ? comparableUrl(url) : text;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/**
 * A reference the reviewer types in, as the single line that gets saved. The link
 * may be a web address or a DOI, and may be left out.
 */
export function buildOwnReference(title: string, link: string): { line: string } | { error: string } {
  const text = title.replace(/\s+/g, " ").trim();
  if (!text) return { error: "Type the title of the reference." };

  const typed = link.trim().replace(/^doi:\s*/i, "");
  // "; " separates two typed citations, so it cannot stay inside one that has no link
  if (!typed) return { line: text.replace(/;\s+/g, ", ") };

  const address = /^10\.\d{4,}\//.test(typed) ? `https://doi.org/${typed}` : /^https?:\/\//i.test(typed) ? typed : `https://${typed}`;
  if (/\s/.test(typed) || !/^https?:\/\/[^/]+\.[a-z]{2,}(\/|$|\?)/i.test(address)) {
    return { error: "That link does not look like a web address or DOI." };
  }
  return { line: `${text} — ${address.replace(/^https?/i, (scheme) => scheme.toLowerCase())}` };
}
