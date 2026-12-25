import React from "react";
import { MIN_READING_SECONDS, type ArticleReading } from "@/lib/articleReading";
import { londonToday } from "@/lib/newsBanner";
import { SITE_ACTIONS, type MonthlyActions, type SiteAction } from "@/lib/siteActions";
import { BarList, ChartCard, ColumnChart, SplitBars } from "./charts";
import { clinicNames, monthName } from "./VisitorActionsCard";

const MONTHS_SHOWN = 6;
const ARTICLES_SHOWN = 8;
const NOT_LOADED = "These figures could not be loaded. Please refresh the page to try again.";

const CONTACT_GROUPS: { label: string; actions: SiteAction[] }[] = [
  { label: "Forms sent", actions: ["callback_request", "contact_message", "scan_enquiry"] },
  { label: "Phone clicks", actions: ["call_now"] },
  { label: "WhatsApp clicks", actions: ["whatsapp_click"] },
  { label: "Email clicks", actions: ["email_click"] },
];

export interface ArticleViews {
  slug: string;
  title: string;
  views: number;
}

export interface Contact {
  marketingConsent?: boolean;
  consentGivenAt?: string;
  consentSource?: string;
}

function addMonths(month: string, count: number): string {
  const date = new Date(`${month}-01T12:00:00Z`);
  date.setUTCMonth(date.getUTCMonth() + count);
  return date.toISOString().slice(0, 7);
}

function monthsBetween(first: string, last: string): string[] {
  const months: string[] = [];
  for (let month = first; month <= last; month = addMonths(month, 1)) months.push(month);
  return months;
}

function sourceLabel(source: string | undefined, articleTitles: Record<string, string>): string {
  if (!source || source === "newsletter-signup-component") return "Sign-up box on the website";
  if (source === "newsletter-page-detailed-form") return "Newsletter page";
  if (source.startsWith("community-")) return "Forum account";
  if (source.startsWith("page-context-prompt:")) return `Pop-up on ${source.slice("page-context-prompt:".length)}`;
  if (source.startsWith("education-article:")) {
    return `Article: ${articleTitles[source.slice("education-article:".length)] ?? "no longer on the website"}`;
  }
  return "Other";
}

const visits = ({ left, part, end }: ArticleReading) => left + part + end;

function averageTime(article: ArticleReading): string {
  const average = Math.round(article.seconds / visits(article));
  const minutes = Math.floor(average / 60);
  return `Average ${minutes > 0 ? `${minutes} min ` : ""}${average % 60} sec`;
}

/** Adds up repeated labels, largest first, leaving out zeros. */
function ranked(entries: [string, number][]) {
  const totals = new Map<string, number>();
  for (const [label, value] of entries) totals.set(label, (totals.get(label) ?? 0) + value);
  return [...totals]
    .map(([label, value]) => ({ label, value }))
    .filter(({ value }) => value > 0)
    .sort((a, b) => b.value - a.value);
}

interface OverviewChartsProps {
  /** Newest first; null when the totals could not be loaded. */
  months: MonthlyActions[] | null;
  articleViews: ArticleViews[] | null;
  articleReading: ArticleReading[] | null;
  contacts: Contact[];
}

export function OverviewCharts({ months, articleViews, articleReading, contacts }: OverviewChartsProps) {
  const thisMonth = londonToday().slice(0, 7);
  const recorded = months ?? [];

  // Starts at the first month counted, so the graph fills from left to right
  const oldest = recorded.at(-1)?.month ?? thisMonth;
  const latestStart = addMonths(thisMonth, 1 - MONTHS_SHOWN);
  const firstMonth = oldest > latestStart ? oldest : latestStart;
  const contactMonths = monthsBetween(firstMonth, addMonths(firstMonth, MONTHS_SHOWN - 1));
  const countsByMonth = Object.fromEntries(recorded.map(({ month, counts }) => [month, counts]));
  const contactSeries = CONTACT_GROUPS.map(({ label, actions }) => ({
    label,
    values: contactMonths.map((month) =>
      month > thisMonth ? null : actions.reduce((sum, action) => sum + (countsByMonth[month]?.[action] ?? 0), 0)
    ),
  }));

  const allCounts = recorded.flatMap(({ counts }) => Object.entries(counts));
  const actionTotals = ranked(
    allCounts.filter(([key]) => Object.hasOwn(SITE_ACTIONS, key)).map(([key, n]) => [SITE_ACTIONS[key as SiteAction], n])
  );
  const callsByClinic = ranked(
    allCounts
      .filter(([key]) => key.startsWith("call_now:"))
      .map(([key, n]) => [clinicNames[key.slice("call_now:".length)] ?? "Other", n])
  );
  const since = `Since ${monthName(oldest)}, including your own test clicks.`;
  const noActions = months === null ? NOT_LOADED : "Nothing counted yet. This fills in as visitors use the website.";

  const subscribers = contacts.filter((contact) => contact.marketingConsent === true);
  const joinedMonths = subscribers.flatMap(({ consentGivenAt }) => (consentGivenAt ? [consentGivenAt.slice(0, 7)] : [])).sort();
  const subscriberMonths = joinedMonths.length
    ? monthsBetween(joinedMonths[0], thisMonth).slice(-MONTHS_SHOWN)
    : [];
  const subscriberTotals = subscriberMonths.map((month) => joinedMonths.filter((joined) => joined <= month).length);

  const articleTitles = Object.fromEntries((articleViews ?? []).map(({ slug, title }) => [slug, title]));
  const signupSources = ranked(subscribers.map(({ consentSource }) => [sourceLabel(consentSource, articleTitles), 1]));
  const topArticles = (articleViews ?? [])
    .filter(({ views }) => views > 0)
    .slice(0, ARTICLES_SHOWN)
    .map(({ title, views }) => ({ label: title, value: views }));

  const readArticles = (articleReading ?? [])
    .filter((article) => visits(article) > 0)
    .sort((a, b) => visits(b) - visits(a))
    .slice(0, ARTICLES_SHOWN)
    .map((article) => ({
      label: article.title,
      note: averageTime(article),
      values: [article.left, article.part, article.end],
    }));

  return (
    <section aria-label="Graphs" className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <ChartCard
        title="How people got in touch each month"
        note="Forms sent, and clicks on your phone, WhatsApp and email links. A click does not always lead to a call or message."
        empty={recorded.length === 0 && noActions}
      >
        <ColumnChart columns={contactMonths.map(monthName)} series={contactSeries} />
      </ChartCard>

      <ChartCard
        title="Newsletter subscribers"
        note="Today's subscribers, added up by the month each one joined. People who have unsubscribed are left out."
        empty={subscriberMonths.length === 0 && "No newsletter subscribers yet."}
      >
        <ColumnChart columns={subscriberMonths.map(monthName)} series={[{ label: "Subscribers", values: subscriberTotals }]} />
      </ChartCard>

      <ChartCard
        title="Most-opened articles"
        note="How many times each article has been opened, counted once for each browser. Includes you and your team."
        empty={topArticles.length === 0 && (articleViews === null ? NOT_LOADED : "No article has been opened yet.")}
        className="lg:row-span-2"
      >
        <BarList items={topArticles} />
      </ChartCard>

      <ChartCard title="What visitors do most" note={since} empty={actionTotals.length === 0 && noActions}>
        <BarList items={actionTotals} />
      </ChartCard>

      <ChartCard title="Phone clicks by clinic" note={since} empty={callsByClinic.length === 0 && noActions}>
        <BarList items={callsByClinic} />
      </ChartCard>

      <ChartCard
        title="Do people read the articles, or leave?"
        note="Only visitors who accept analytics cookies. Time stops when the page is hidden or nothing has moved for a minute. Includes you and your team."
        empty={
          readArticles.length === 0 &&
          (articleReading === null ? NOT_LOADED : "Nothing measured yet. This fills in as visitors read your articles.")
        }
        className="lg:col-span-2"
      >
        <SplitBars
          parts={[`Left within ${MIN_READING_SECONDS} seconds`, "Read part", "Reached the end"]}
          items={readArticles}
        />
      </ChartCard>

      <ChartCard
        title="Where subscribers signed up"
        note="The part of the website each of today's subscribers used to join."
        empty={signupSources.length === 0 && "No newsletter subscribers yet."}
        className="lg:col-span-2"
      >
        <BarList items={signupSources} />
      </ChartCard>
    </section>
  );
}
