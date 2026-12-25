"use client";

import React from "react";
import { PortalButton, PortalCard } from "@/components/portal/ui";
import type { NewsIdea } from "@/lib/newsIdeas";

interface NewsIdeasCardProps {
  /** The banner already holds as many items as it can. */
  full: boolean;
  onAdd: (idea: NewsIdea) => void;
}

export function NewsIdeasCard({ full, onAdd }: NewsIdeasCardProps) {
  const [topic, setTopic] = React.useState("");
  const [ideas, setIdeas] = React.useState<NewsIdea[] | null>(null);
  const [added, setAdded] = React.useState<string[]>([]);
  const [searching, setSearching] = React.useState(false);
  const [error, setError] = React.useState("");

  const search = async (event: React.FormEvent) => {
    event.preventDefault();
    setSearching(true);
    setError("");
    try {
      const res = await fetch("/api/portal/settings/news-banner/ideas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic }),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.message);
      setIdeas(data.ideas);
      setAdded([]);
    } catch (err) {
      setError((err instanceof Error && err.message) || "No ideas this time. Please try again in a few minutes.");
    } finally {
      setSearching(false);
    }
  };

  return (
    <PortalCard className="space-y-4">
      <div>
        <h3 className="!text-base font-bold text-portal-text">Find ideas in the news</h3>
        <p className="!text-sm text-portal-text/70 mt-1">
          Searches recent knee news and the questions people ask Google, then suggests banner items that lead to your own pages.
        </p>
      </div>

      <form onSubmit={search} className="flex flex-wrap items-end gap-3">
        <label className="flex-1 min-w-[220px] space-y-1">
          <span className="block !text-xs font-semibold text-portal-text/80">Topic, or leave empty for the latest news</span>
          <input
            value={topic}
            maxLength={100}
            onChange={(event) => setTopic(event.target.value)}
            placeholder="For example: ski injuries"
            className="w-full bg-portal-surface-alt border border-portal-border/20 rounded-lg px-3 py-2 text-sm text-portal-text placeholder:text-portal-text/50 focus:outline-none focus:border-clinical-teal"
          />
        </label>
        <PortalButton type="submit" disabled={searching} className="!text-sm">
          {searching ? "Searching..." : "Find ideas"}
        </PortalButton>
      </form>

      <div role="status" className="!text-sm">
        {searching && <p className="!text-sm text-portal-text/80">Reading the news. This can take up to a minute.</p>}
        {!searching && error && <p className="!text-sm font-semibold text-portal-error-text">{error}</p>}
        {!searching && !error && ideas?.length === 0 && (
          <p className="!text-sm text-portal-text/80">Nothing suitable found. Try another topic.</p>
        )}
        {!searching && !error && ideas && ideas.length > 0 && (
          <p className="!text-sm text-portal-text/80">
            Written by AI. Open the source and check the wording before you save.
            {full && " The banner is full, so remove an item to add one of these."}
          </p>
        )}
      </div>

      {!searching && !error && ideas && ideas.length > 0 && (
        <ul className="space-y-3">
          {ideas.map((idea) => {
            const isAdded = added.includes(idea.href);
            return (
              <li key={idea.href} className="bg-portal-surface-alt border border-portal-border/10 rounded-xl p-4 flex flex-wrap items-start justify-between gap-4">
                <div className="flex-1 min-w-[240px] space-y-1">
                  <p className="!text-xs font-semibold text-portal-accent-text">{idea.kind}</p>
                  <p className="!text-base font-bold text-portal-text leading-snug">{idea.title}</p>
                  <p className="!text-sm text-portal-text/90">{idea.text}</p>
                  <p className="!text-sm text-portal-text/70 pt-1">
                    Goes to:{" "}
                    <a href={idea.href} target="_blank" rel="noopener noreferrer" className="underline text-portal-accent-text">
                      {idea.pageLabel}
                    </a>
                  </p>
                  <p className="!text-sm text-portal-text/70">
                    Source:{" "}
                    <a href={idea.source.url} target="_blank" rel="noopener noreferrer" className="underline text-portal-accent-text">
                      {idea.source.title}
                    </a>
                    {` (${[idea.source.site, idea.source.date].filter(Boolean).join(", ")})`}
                  </p>
                  {idea.why && <p className="!text-sm text-portal-text/70">Why now: {idea.why}</p>}
                </div>
                <PortalButton
                  variant="secondary"
                  className="!text-sm"
                  disabled={isAdded || full}
                  aria-label={isAdded ? undefined : `Add to banner: ${idea.title}`}
                  onClick={() => {
                    onAdd(idea);
                    setAdded([...added, idea.href]);
                  }}
                >
                  {isAdded ? "Added below" : "Add to banner"}
                </PortalButton>
              </li>
            );
          })}
        </ul>
      )}
    </PortalCard>
  );
}
