"use client";

import { useState } from "react";
import { Card } from "@/components/Card";
import { PostTypeLabel } from "@/components/PostTypeLabel";
import { POST_TYPES, type PostType } from "@/lib/postTypes";

export interface ListedArticle {
  title: string;
  description: string;
  readTime: string;
  href: string;
  imageUrl?: string;
  postType: PostType;
}

const FIRST_SHOWN = 6;

/** Every published article, newest first, with a filter button for each post type in use. */
export function AllArticles({ articles }: { articles: ListedArticle[] }) {
  const [filter, setFilter] = useState<PostType | "all">("all");
  const [showAll, setShowAll] = useState(false);

  const matching = filter === "all" ? articles : articles.filter((a) => a.postType === filter);
  const shown = showAll ? matching : matching.slice(0, FIRST_SHOWN);
  const filters = [
    { value: "all" as const, label: "All", color: "#082F49" },
    ...POST_TYPES.filter((type) => articles.some((a) => a.postType === type.value)),
  ];

  return (
    <section className="my-12">
      <h2 className="font-serif text-2xl font-bold text-deep-navy mb-4">All articles</h2>
      <div className="flex flex-wrap gap-2 mb-6" role="group" aria-label="Show one kind of article">
        {filters.map(({ value, label, color }) => (
          <button
            key={value}
            type="button"
            aria-pressed={filter === value}
            onClick={() => {
              setFilter(value);
              setShowAll(false);
            }}
            className="rounded-full border px-3.5 py-1.5 text-sm font-semibold cursor-pointer transition-colors"
            style={
              filter === value
                ? { backgroundColor: color, borderColor: color, color: "#fff" }
                : { backgroundColor: "#fff", borderColor: `${color}55`, color }
            }
          >
            {label}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {shown.map((article) => (
          <Card
            key={article.href}
            label={<PostTypeLabel type={article.postType} />}
            category={article.readTime}
            title={article.title}
            description={article.description}
            href={article.href}
            imageUrl={article.imageUrl}
            linkText="Read article"
            compactOnPhone
          />
        ))}
      </div>
      {matching.length > shown.length && (
        <div className="text-center mt-6">
          <button
            type="button"
            onClick={() => setShowAll(true)}
            className="bg-white border border-border-clinical hover:border-clinical-teal text-deep-navy text-base font-bold px-5 py-2.5 rounded-lg cursor-pointer"
          >
            Show all {matching.length}
          </button>
        </div>
      )}
    </section>
  );
}
