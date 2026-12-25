// Server-only: the pages the homepage news banner can link to.
import { blogArticles } from "@/data/articles";
import { clinicLocations, clinicTitle } from "@/data/clinics";
import { conditionsData } from "@/data/conditions";
import { injectionsData } from "@/data/injections";
import { treatmentsData } from "@/data/treatments";
import { getDynamicArticles, getRemovedArticleSlugs } from "@/lib/educationArticles";
import { getNewsletterEditions } from "@/lib/newsletterDistribution";
import { NEWS_LIMITS, type NewsKind } from "@/lib/newsBanner";

/** A page the banner can link to, with wording to start from. */
export interface NewsPageOption {
  href: string;
  label: string;
  kind: NewsKind;
  text: string;
  linkText: string;
}

export interface NewsPageGroup {
  group: string;
  pages: NewsPageOption[];
}

/** Cuts at a word, so filled-in wording never ends mid-word. */
function shorten(text: string): string {
  return text.length <= NEWS_LIMITS.text ? text : `${text.slice(0, NEWS_LIMITS.text - 1).replace(/[\s,;:.]*\s\S*$/, "")}…`;
}

export async function listNewsPages(): Promise<NewsPageGroup[]> {
  const [dynamicArticles, removedSlugs, editions] = await Promise.all([
    getDynamicArticles(),
    getRemovedArticleSlugs(),
    getNewsletterEditions(),
  ]);

  const articles = Object.values({ ...blogArticles, ...dynamicArticles })
    .filter((article) => !removedSlugs.includes(article.slug))
    .sort((a, b) => (b.datePublished || "").localeCompare(a.datePublished || ""));

  const newsletters = editions
    .filter((edition) => edition.status === "sent")
    .sort((a, b) => (b.dateSent || "").localeCompare(a.dateSent || ""));

  const announcement = (href: string, label: string, linkText: string): NewsPageOption => ({
    href,
    label,
    kind: "Announcement",
    text: "",
    linkText,
  });

  const information = (href: string, label: string, text: string): NewsPageOption => ({
    href,
    label,
    kind: "News",
    text: shorten(text),
    linkText: "Read more",
  });

  return [
    {
      group: "Clinics and booking",
      pages: [
        ...clinicLocations.map((clinic) =>
          announcement(`/clinics/${clinic.id}`, clinicTitle(clinic), `See the ${clinic.town} clinic`)
        ),
        announcement("/book-appointment", "Book an appointment", "Book an appointment"),
        announcement("/book-appointment#call-me-back", "Call me back form", "Ask us to call you"),
        announcement("/contact", "Contact us", "Contact us"),
      ],
    },
    {
      group: "Articles, newest first",
      pages: articles.map((article) => ({
        href: `/education/${article.category}/${article.slug}`,
        label: article.title,
        kind: "New article",
        text: shorten(article.description || ""),
        linkText: "Read the article",
      })),
    },
    {
      group: "Newsletters",
      pages: [
        { href: "/newsletter", label: "Newsletter sign-up page", kind: "Newsletter", text: "", linkText: "Sign up free" },
        ...newsletters.map((edition) => ({
          href: `/newsletter/archive/${edition.id}`,
          label: edition.subject,
          kind: "Newsletter" as const,
          text: "",
          linkText: "Read the newsletter",
        })),
      ],
    },
    {
      group: "Conditions",
      pages: Object.values(conditionsData).map((page) =>
        information(`/conditions/${page.slug}`, page.name, page.shortDescription)
      ),
    },
    {
      group: "Treatments and injections",
      pages: [
        ...Object.values(treatmentsData).map((page) =>
          information(`/treatments/${page.slug}`, page.name, page.shortDescription)
        ),
        ...injectionsData.map((page) => information(`/injections/${page.slug}`, page.title, page.description)),
      ],
    },
    {
      group: "Other pages",
      pages: [
        announcement("/treatments", "Treatments", "See our treatments"),
        announcement("/injections", "Injections", "See our injections"),
        announcement("/about", "About Mr Pacheco", "About Mr Pacheco"),
        announcement("/patient-reviews", "Patient reviews", "Read the reviews"),
      ],
    },
  ];
}
