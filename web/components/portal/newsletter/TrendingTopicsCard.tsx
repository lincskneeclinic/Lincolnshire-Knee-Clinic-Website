"use client";

import React from "react";
import { PortalButton, PortalCard } from "@/components/portal/ui";
import { MAX_TICKED, TOPIC_GROUPS, type TickedTopic, type TopicIdea } from "@/lib/newsletterTopicGroups";

// Kept while the staff page is open, so leaving this screen does not lose the search.
let lastTopics: TopicIdea[] | null = null;

type Made = "article" | "social";

interface TrendingTopicsCardProps {
  isGeneratingNewsletter: boolean;
  onNewsletter: (ticked: TickedTopic[]) => Promise<void>;
  onOpenArticles: () => void;
  onOpenSocialPosts: () => void;
}

export function TrendingTopicsCard({ isGeneratingNewsletter, onNewsletter, onOpenArticles, onOpenSocialPosts }: TrendingTopicsCardProps) {
  const [subject, setSubject] = React.useState("");
  const [topics, setTopics] = React.useState<TopicIdea[] | null>(lastTopics);
  const [ticked, setTicked] = React.useState<string[]>([]);
  const [busy, setBusy] = React.useState<Made | null>(null);
  const [result, setResult] = React.useState<{ message: string; open?: Made; failed?: boolean } | null>(null);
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
      lastTopics = data.topics;
      setTopics(data.topics);
      setTicked([]);
      setResult(null);
    } catch (err) {
      setError((err instanceof Error && err.message) || "No topics this time. Please try again in a few minutes.");
    } finally {
      setSearching(false);
    }
  };

  const chosen = (topics ?? []).filter((idea) => ticked.includes(idea.topic));

  // One article or one set of social posts for each ticked topic, one request at a time.
  const make = async (kind: Made) => {
    setBusy(kind);
    setResult(null);
    const url = kind === "article" ? "/api/portal/content-pipeline/trigger" : "/api/portal/social-only/generate";
    const failed: string[] = [];
    for (const idea of chosen) {
      try {
        const res = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ topic: idea.topic }),
        });
        const data = await res.json();
        if (!res.ok || !data.success) throw new Error();
      } catch {
        failed.push(idea.topic);
      }
    }
    const done = chosen.length - failed.length;
    const made =
      kind === "article"
        ? `${done} ${done === 1 ? "article" : "articles"} started. Ready for your review in a few minutes.`
        : `Social posts written for ${done} ${done === 1 ? "topic" : "topics"}, each with an article draft, for your review.`;
    setResult({
      message: [done > 0 && made, failed.length > 0 && `These did not work, so try again: ${failed.join("; ")}`]
        .filter(Boolean)
        .join(" "),
      open: done > 0 ? kind : undefined,
      failed: failed.length > 0,
    });
    setTicked(failed);
    setBusy(null);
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
          <p className="!text-sm text-portal-text/80">Summarised by AI, so open the source. Tick up to {MAX_TICKED} topics, then choose what to make below.</p>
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
                    <label className="flex items-start gap-2.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={ticked.includes(idea.topic)}
                        disabled={busy !== null || (!ticked.includes(idea.topic) && ticked.length >= MAX_TICKED)}
                        onChange={(event) =>
                          setTicked(event.target.checked ? [...ticked, idea.topic] : ticked.filter((t) => t !== idea.topic))
                        }
                        className="mt-0.5 w-5 h-5 shrink-0 accent-clinical-teal cursor-pointer"
                      />
                      <span className="!text-sm font-semibold text-portal-text">{idea.topic}</span>
                    </label>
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

      {/* Stays in view while the list is scrolled */}
      {!searching && !error && (chosen.length > 0 || result) && (
        <div className="sticky bottom-20 lg:bottom-3 z-10 bg-portal-surface border border-clinical-teal/40 rounded-xl p-3 space-y-2 shadow-lg">
          {chosen.length > 0 && (
            <>
              <p className="!text-sm font-semibold text-portal-text">{chosen.length} ticked</p>
              <PortalButton
                className="w-full !text-sm"
                disabled={busy !== null || isGeneratingNewsletter}
                onClick={async () => {
                  setResult(null);
                  await onNewsletter(chosen.map(({ topic, why, sources }) => ({ topic, why, sources })));
                }}
              >
                {isGeneratingNewsletter ? "Writing newsletter..." : "Write one newsletter"}
              </PortalButton>
              <PortalButton variant="secondary" className="w-full !text-sm" disabled={busy !== null} onClick={() => make("article")}>
                {busy === "article" ? "Starting..." : chosen.length === 1 ? "Write a blog article" : "Write an article on each"}
              </PortalButton>
              <PortalButton variant="secondary" className="w-full !text-sm" disabled={busy !== null} onClick={() => make("social")}>
                {busy === "social" ? "Writing posts..." : "Write social posts"}
              </PortalButton>
            </>
          )}
          <div role="status" className="space-y-2">
            {result && (
              <p className={`!text-sm ${result.failed ? "text-portal-error-text" : "text-portal-text"}`}>{result.message}</p>
            )}
            {result?.open && (
              <PortalButton
                variant="secondary"
                className="w-full !text-sm"
                onClick={result.open === "article" ? onOpenArticles : onOpenSocialPosts}
              >
                {result.open === "article" ? "Open articles" : "Open social posts"}
              </PortalButton>
            )}
          </div>
        </div>
      )}
    </PortalCard>
  );
}
