import React from "react";
import Link from "next/link";
import { blogArticles } from "@/data/articles";
import { injectionsData } from "@/data/injections";
import { relatedArticleSlugs } from "@/data/relatedArticles";
import { getArticleOverrides, getDynamicArticles, getRemovedArticleSlugs } from "@/lib/educationArticles";

interface RelatedReadingProps {
  section: "conditions" | "symptoms" | "treatments" | "injections";
  slug: string;
}

/** Injections whose own page lists this condition, symptom or treatment as related. */
function relatedInjections(href: string) {
  return injectionsData.filter((injection) =>
    [
      ...injection.relatedConditions,
      ...injection.relatedSymptoms,
      ...injection.relatedTreatments,
    ].some((item) => item.href === href)
  );
}

/** Links to the matching injection pages and Education Hub articles. */
export async function RelatedReading({ section, slug }: RelatedReadingProps) {
  const pageId = `${section}/${slug}`;
  // Kneecap pain is treated with exercise, so no injection is suggested for it.
  const injections =
    section === "injections" || pageId === "conditions/patellofemoral-pain" ? [] : relatedInjections(`/${pageId}`);

  const slugs = relatedArticleSlugs[pageId] ?? [];
  const [removed, dynamicArticles, overrides] = slugs.length
    ? await Promise.all([getRemovedArticleSlugs(), getDynamicArticles(), getArticleOverrides()])
    : [[], {}, {}];
  const allArticles = { ...blogArticles, ...dynamicArticles };
  const articles = slugs
    .filter((articleSlug) => allArticles[articleSlug] && !removed.includes(articleSlug))
    .map((articleSlug) => ({
      href: `/education/${allArticles[articleSlug].category}/${articleSlug}`,
      title: overrides[articleSlug]?.title || allArticles[articleSlug].title,
    }));

  const groups = [
    {
      heading: "Injections that may be discussed",
      links: injections.map((i) => ({ href: `/injections/${i.slug}`, title: i.title })),
    },
    { heading: "Further reading", links: articles },
  ].filter((group) => group.links.length > 0);

  if (groups.length === 0) return null;

  return (
    <div className="border-t border-border-clinical/30 pt-6 grid grid-cols-1 sm:grid-cols-2 gap-6">
      {groups.map((group) => (
        <div key={group.heading}>
          <h3 className="font-sans text-sm font-bold text-deep-navy uppercase tracking-wider mb-4">
            {group.heading}
          </h3>
          <ul className="space-y-2.5">
            {group.links.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="text-sm font-semibold text-clinical-teal hover:underline">
                  {link.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
