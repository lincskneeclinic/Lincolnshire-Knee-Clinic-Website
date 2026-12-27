import { NextResponse } from "next/server";
import { getAllReviewablePages } from "@/lib/clinicalReview";
import { buildEvidenceQueries, selectRelevantResults } from "@/lib/evidenceSearch";
import { publicationYear, rankResults } from "@/lib/evidenceRanking";
import { fetchEnrichedSummary, getHostname, isSerperKeyConfigured, type SerperSearchResult } from "@/lib/webSourceFetch";

export type SearchReferenceResult = SerperSearchResult;

const RESULTS_PER_SEARCH = 10;
const MAX_PAGE_CURSOR = 3;

async function searchWeb(
  query: string,
  page: number,
  apiKey: string,
  years: Map<string, number>
): Promise<SearchReferenceResult[]> {
  const res = await fetch("https://google.serper.dev/search", {
    method: "POST",
    headers: {
      "X-API-KEY": apiKey,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ q: query, num: RESULTS_PER_SEARCH, page }),
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`Search request failed (${res.status})`);

  const json = await res.json();
  const organic: { title?: string; link?: string; snippet?: string; date?: string }[] = Array.isArray(json.organic)
    ? json.organic
    : [];
  return organic.flatMap(({ title, link, snippet, date }) => {
    if (!title || !link) return [];
    const year = publicationYear(date, title, snippet || "");
    if (year) years.set(link, year);
    return [{ title, url: link, source: getHostname(link), summary: snippet || "" }];
  });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { pageId, page } = body;

    if (!pageId || typeof pageId !== "string") {
      return NextResponse.json({ success: false, error: "pageId is required" }, { status: 400 });
    }

    const reviewablePage = getAllReviewablePages().find((p) => p.pageId === pageId);
    if (!reviewablePage) {
      return NextResponse.json({ success: false, error: "Unknown pageId" }, { status: 400 });
    }

    const apiKey = process.env.SERPER_API_KEY;
    if (!isSerperKeyConfigured(apiKey)) {
      return NextResponse.json(
        { success: false, error: "SERPER_API_KEY is not configured. Add a real key from serper.dev to .env.local." },
        { status: 200 }
      );
    }

    const pageCursor = typeof page === "number" && page >= 1 && page <= MAX_PAGE_CURSOR ? page : 1;
    const queries = buildEvidenceQueries(reviewablePage);
    const years = new Map<string, number>();
    const [guidance, research] = await Promise.all(queries.map((query) => searchWeb(query, pageCursor, apiKey, years)));

    // Alternate the two lists so neither guidance nor research is pushed out of view.
    const seenUrls = new Set<string>();
    const found = Array.from({ length: Math.max(guidance.length, research.length) })
      .flatMap((_, i) => [guidance[i], research[i]])
      .filter((result) => {
        if (!result || seenUrls.has(result.url)) return false;
        seenUrls.add(result.url);
        return true;
      });

    // Enrich each result's summary in parallel (bounded per-request timeout above).
    // This runs before filtering because a short search snippet can leave out the knee.
    const enriched: SearchReferenceResult[] = await Promise.all(
      found.map(async (r) => ({
        ...r,
        summary: await fetchEnrichedSummary(r.url, r.summary),
      }))
    );
    const results = rankResults(reviewablePage, selectRelevantResults(reviewablePage, enriched), years);

    return NextResponse.json({ success: true, queries, page: pageCursor, results });
  } catch (error) {
    console.error("Clinical review search-references error:", error);
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ success: false, error: message }, { status: 200 });
  }
}
