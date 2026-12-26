"use client";

import React from "react";
import { PortalButton, PortalCard } from "@/components/portal/ui";
import { TOPIC_GROUPS, type TopicIdea } from "@/lib/newsletterTopicGroups";

export function TrendingTopicsCard({ onChoose }: { onChoose: (topic: string) => void }) {
  const [subject, setSubject] = React.useState("");
  const [topics, setTopics] = React.useState<TopicIdea[] | null>(null);
  const [searching, setSearching] = React.useState(false);
  const [error, setError] = React.useState("");

  const search = async (event: React.FormEvent) => {
    event.preventDefault();
    setSearching(true);
    setError("");
    try {
      const res = await fetch("/api/portal/newsletter/topic-ideas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subject }),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.message);
      setTopics(data.topics);
    } catch (err) {
      setError((err instanceof Error && err.message) || "No topics this time. Please try again in a few minutes.");
    } finally {
      setSearching(false);
    }
  };

  return (
    <PortalCard padding="md" className="space-y-3">
      <div>
        <h3 className="text-xs uppercase font-bold text-portal-accent-text tracking-wider">Trending Topics</h3>
        <p className="!text-sm text-portal-text/70 mt-1">
          Searches knee news, new research, patient forums and the questions people ask Google.
        </p>
      </div>

      <form onSubmit={search} className="space-y-2">
        <input
          aria-label="Subject to search, or leave empty for what is new"
          value={subject}
          maxLength={100}
          onChange={(event) => setSubject(event.target.value)}
          placeholder="Subject (optional), e.g. injections"
          className="w-full bg-portal-surface-alt border border-portal-border/20 rounded-lg px-3 py-2 text-sm text-portal-text placeholder:text-portal-text/50 focus:outline-none focus:border-clinical-teal"
        />
        <PortalButton type="submit" disabled={searching} className="w-full !text-sm">
          {searching ? "Searching..." : "Find trending topics"}
        </PortalButton>
      </form>

      <div role="status" className="!text-sm">
        {searching && <p className="!text-sm text-portal-text/80">Searching. This can take up to a minute.</p>}
        {!searching && error && <p className="!text-sm font-semibold text-portal-error-text">{error}</p>}
        {!searching && !error && topics?.length === 0 && (
          <p className="!text-sm text-portal-text/80">Nothing suitable found. Try another subject.</p>
        )}
        {!searching && !error && topics && topics.length > 0 && (
          <p className="!text-sm text-portal-text/80">Summarised by AI, so open the source. Tap a topic to draft it.</p>
        )}
      </div>

      {!searching &&
        !error &&
        TOPIC_GROUPS.map((group) => {
          const inGroup = (topics ?? []).filter((idea) => idea.group === group);
          if (inGroup.length === 0) return null;
          return (
            <section key={group} className="space-y-2">
              <h4 className="!text-sm font-bold text-portal-text">{group}</h4>
              <ul className="space-y-2">
                {inGroup.map((idea) => (
                  <li key={idea.topic} className="bg-portal-surface-alt border border-portal-border/10 rounded-xl p-3 space-y-1.5">
                    <button
                      type="button"
                      onClick={() => onChoose(idea.topic)}
                      className="w-full text-left !text-sm font-semibold text-portal-text underline decoration-portal-border/30 underline-offset-4 cursor-pointer"
                    >
                      {idea.topic}
                    </button>
                    {idea.why && <p className="!text-sm text-portal-text/80">{idea.why}</p>}
                    {idea.sources.map((source) => (
                      <p key={source.url} className="!text-xs text-portal-text/70 break-words">
                        <a href={source.url} target="_blank" rel="noopener noreferrer" className="underline text-portal-accent-text">
                          {source.title}
                        </a>
                        {` (${[source.site, source.date].filter(Boolean).join(", ")})`}
                      </p>
                    ))}
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
    </PortalCard>
  );
}
