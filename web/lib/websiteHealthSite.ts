// Checks of the public website, made the way a visitor or Google would see it.
import type { HealthItem } from "./websiteHealthTypes";

const PAGE_TIMEOUT_MS = 8000;
/** The whole crawl must finish well inside the web host's request time limit. */
const CRAWL_BUDGET_MS = 30_000;
const MAX_LINKS = 400;
const CONCURRENCY = 6;

interface Page {
  status: number; // 0 = no answer
  ms: number;
  html: string;
  noindex: boolean;
}

async function load(url: string): Promise<Page> {
  const started = Date.now();
  try {
    const res = await fetch(url, {
      cache: "no-store",
      headers: { "User-Agent": "LKC-website-health-check" },
      signal: AbortSignal.timeout(PAGE_TIMEOUT_MS),
    });
    const isHtml = (res.headers.get("content-type") || "").includes("text/html");
    const html = isHtml ? await res.text() : "";
    if (!isHtml) await res.body?.cancel();
    const noindex = /noindex/i.test(res.headers.get("x-robots-tag") || "") || /<meta[^>]+name="robots"[^>]+noindex/i.test(html);
    return { status: res.status, ms: Date.now() - started, html, noindex };
  } catch {
    return { status: 0, ms: Date.now() - started, html: "", noindex: false };
  }
}

async function loadAll(urls: string[], deadline: number, into: Map<string, Page>): Promise<void> {
  let next = 0;
  await Promise.all(
    Array.from({ length: CONCURRENCY }, async () => {
      while (next < urls.length && Date.now() < deadline) {
        const url = urls[next++];
        into.set(url, await load(url));
      }
    })
  );
}

/** Links on a page that point at this website, without the part after #. */
function internalLinks(html: string, pageUrl: string, origin: string): string[] {
  const links: string[] = [];
  for (const match of html.matchAll(/<a\s[^>]*?href="([^"]+)"/g)) {
    try {
      const url = new URL(match[1].replace(/&amp;/g, "&"), pageUrl);
      url.hash = "";
      // Staff and sign-in addresses, and Cloudflare-style hidden email links, are not public pages
      if (url.origin !== origin || /^\/(portal|api|cdn-cgi)\b/.test(url.pathname)) continue;
      links.push(url.href);
    } catch {
      // not an address
    }
  }
  return links;
}

const tag = (html: string, pattern: RegExp) => html.match(pattern)?.[1]?.trim() || "";

function examples(list: string[]): string[] {
  return list.length > 15 ? [...list.slice(0, 15), `and ${list.length - 15} more`] : list;
}

export async function checkPublicSite(siteUrl: string): Promise<HealthItem[]> {
  const origin = new URL(siteUrl).origin;
  const path = (url: string) => url.slice(origin.length) || "/";
  const deadline = Date.now() + CRAWL_BUDGET_MS;
  const items: HealthItem[] = [];

  const home = await load(`${origin}/`);
  const seconds = (home.ms / 1000).toFixed(1);
  items.push(
    home.status !== 200
      ? {
          id: "home",
          group: "working",
          label: "Homepage",
          status: "bad",
          detail: home.status ? `The homepage answered with error ${home.status}.` : "The homepage did not answer.",
        }
      : {
          id: "home",
          group: "working",
          label: "Homepage and speed",
          status: home.ms > 6000 ? "bad" : home.ms > 2500 ? "warn" : "ok",
          detail: `Loaded in ${seconds} seconds, timed from the website's own server, not from a patient's phone.`,
        }
  );

  const sitemap = await fetch(`${origin}/sitemap.xml`, { cache: "no-store", signal: AbortSignal.timeout(PAGE_TIMEOUT_MS) })
    .then((res) => (res.ok ? res.text() : ""))
    .catch(() => "");
  const listed = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => {
    // The list may name the live address even when another address is being checked
    const url = new URL(m[1].trim());
    return origin + (url.pathname === "/" ? "/" : url.pathname);
  });

  const pages = new Map<string, Page>();
  await loadAll(listed, deadline, pages);

  const foundOn = new Map<string, string>();
  for (const [url, page] of [[`${origin}/`, home] as const, ...pages]) {
    for (const link of internalLinks(page.html, url, origin)) {
      if (!foundOn.has(link)) foundOn.set(link, url);
    }
  }
  const unlisted = [...foundOn.keys()].filter((url) => !pages.has(url)).slice(0, MAX_LINKS);
  const linked = new Map<string, Page>();
  await loadAll(unlisted, deadline, linked);

  const all = [...pages, ...linked];
  const where = (url: string) => (foundOn.has(url) ? `, linked from ${path(foundOn.get(url)!)}` : "");
  // 429 means "too many requests", which says nothing about the link itself
  const broken = all.filter(([, p]) => p.status >= 400 && p.status !== 429).map(([url, p]) => `${path(url)} (error ${p.status}${where(url)})`);
  const silent = all.filter(([, p]) => p.status === 0 || p.status === 429).map(([url]) => `${path(url)}${where(url)}`);
  const missed = listed.length + unlisted.length - all.length;

  if (!listed.length) {
    items.push({ id: "links", group: "working", label: "Broken links", status: "bad", detail: "The website's list of pages (sitemap) could not be read." });
  } else if (broken.length) {
    items.push({ id: "links", group: "working", label: "Broken links", status: "bad", detail: `${broken.length} broken ${broken.length === 1 ? "address" : "addresses"} found.`, list: examples(broken) });
  } else if (silent.length || missed) {
    items.push({
      id: "links",
      group: "working",
      label: "Broken links",
      status: "warn",
      detail: `No errors, but ${silent.length + missed} of ${listed.length + unlisted.length} addresses could not be checked in time.`,
      list: examples(silent),
    });
  } else {
    items.push({ id: "links", group: "working", label: "Broken links", status: "ok", detail: `None in ${all.length} pages and links on this website. Links to other websites are not checked.` });
  }

  // What Google needs to be able to list the pages
  const robots = await fetch(`${origin}/robots.txt`, { cache: "no-store", signal: AbortSignal.timeout(PAGE_TIMEOUT_MS) })
    .then((res) => (res.ok ? res.text() : null))
    .catch(() => null);
  const blocked = robots !== null && /^Disallow:\s*\/\s*$/im.test(robots);
  const hidden = [...pages].filter(([, p]) => p.noindex).map(([url]) => path(url));
  if (robots === null || !listed.length) {
    items.push({ id: "search-access", group: "google", label: "Google can read the site", status: "warn", detail: "The instructions for search engines or the list of pages could not be read." });
  } else if (blocked || home.noindex || hidden.length) {
    items.push({
      id: "search-access",
      group: "google",
      label: "Google can read the site",
      status: "bad",
      detail: blocked || home.noindex ? "The website is telling Google to stay away." : `${hidden.length} listed ${hidden.length === 1 ? "page is" : "pages are"} hidden from Google.`,
      list: examples(hidden),
    });
  } else {
    items.push({ id: "search-access", group: "google", label: "Google can read the site", status: "ok", detail: `Nothing blocks it, and ${listed.length} pages are listed for it.` });
  }

  const good = [...pages].filter(([, p]) => p.status === 200 && p.html);
  const missing: string[] = [];
  const titles = new Map<string, string[]>();
  for (const [url, page] of good) {
    const title = tag(page.html, /<title[^>]*>([^<]*)<\/title>/i);
    if (!title || !tag(page.html, /<meta\s+name="description"\s+content="([^"]*)"/i)) missing.push(path(url));
    if (title) titles.set(title, [...(titles.get(title) || []), path(url)]);
  }
  const repeated = [...titles.values()].filter((urls) => urls.length > 1).map((urls) => `Same title: ${urls.join(", ")}`);
  if (good.length) {
    items.push({
      id: "search-titles",
      group: "google",
      label: "Page titles and descriptions",
      status: missing.length || repeated.length ? "warn" : "ok",
      detail: missing.length || repeated.length ? "Some pages are harder to find or tell apart in Google." : "Every page has its own title and a description.",
      list: examples([...missing.map((url) => `No title or description: ${url}`), ...repeated]),
    });
  } else {
    items.push({ id: "search-titles", group: "google", label: "Page titles and descriptions", status: "unknown", detail: "No pages could be read." });
  }

  return items;
}
