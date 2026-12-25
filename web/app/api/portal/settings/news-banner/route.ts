import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { blogArticles } from "@/data/articles";
import { clinicLocations, clinicTitle } from "@/data/clinics";
import { getDynamicArticles, getRemovedArticleSlugs } from "@/lib/educationArticles";
import { getNewsletterEditions } from "@/lib/newsletterDistribution";
import { parseNewsBanner, type NewsKind } from "@/lib/newsBanner";
import { readNewsBanner, saveNewsBanner } from "@/lib/newsBannerStore";

// Admin-only — gated behind requireAdminSession via proxy.ts's isDashboardRoute allowlist.

/** A page the banner can link to, with wording to start from. */
export interface NewsPageOption {
  href: string;
  label: string;
  kind: NewsKind;
  text: string;
  linkText: string;
}

async function listPages(): Promise<{ group: string; pages: NewsPageOption[] }[]> {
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
        text: article.description || "",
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

export async function GET() {
  try {
    const [settings, pageGroups] = await Promise.all([readNewsBanner(), listPages()]);
    return NextResponse.json({ success: true, settings, pageGroups });
  } catch (error) {
    console.error("Error loading the news banner:", error);
    return NextResponse.json({ success: false, message: "The banner could not be loaded." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const parsed = parseNewsBanner(await request.json());
    if ("error" in parsed) return NextResponse.json({ success: false, message: parsed.error }, { status: 400 });

    if (!(await saveNewsBanner(parsed.settings))) {
      return NextResponse.json({ success: false, message: "Your changes were not saved. Please try again." }, { status: 500 });
    }
    revalidatePath("/");
    return NextResponse.json({ success: true, settings: parsed.settings });
  } catch (error) {
    console.error("Error saving the news banner:", error);
    return NextResponse.json({ success: false, message: "Your changes were not saved. Please try again." }, { status: 500 });
  }
}
