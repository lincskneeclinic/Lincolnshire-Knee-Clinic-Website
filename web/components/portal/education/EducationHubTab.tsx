"use client";

import React from "react";
import { PortalCard, PortalEmptyState } from "@/components/portal/ui";
import { formatDateSafe } from "@/lib/formatDate";
import { POST_TYPES, type PostType } from "@/lib/postTypes";
import type { ReaderIdea } from "@/lib/readerStore";

export interface EducationArticleSummary {
  slug: string;
  title: string;
  category: string;
  categoryLabel: string;
  image?: string;
  datePublished: string;
  removed: boolean;
  removedAt: string | null;
  updatedAt: string | null;
  views: number;
  feedbackUp: number;
  feedbackDown: number;
  archived: boolean;
  postType: PostType;
  shares: number;
}

// Self-contained expand/fetch for one article's "what could we improve?"
// comments (only ever left alongside a thumbs-down) — fetched on demand
// rather than bundled into the main article list, since most articles have
// none and the text itself is only worth loading when someone asks to see it.
function ArticleCommentsToggle({ slug, feedbackDown }: { slug: string; feedbackDown: number }) {
  const [expanded, setExpanded] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [comments, setComments] = React.useState<Array<{ text: string; date: string }> | null>(null);

  if (feedbackDown === 0) return null;

  const handleToggle = async () => {
    if (expanded) {
      setExpanded(false);
      return;
    }
    setExpanded(true);
    if (comments !== null) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/portal/education-articles/${encodeURIComponent(slug)}/comments`);
      const data = await res.json();
      setComments(data.success ? data.comments : []);
    } catch {
      setComments([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full">
      <button
        onClick={handleToggle}
        className="text-[10px] text-portal-accent-text hover:underline cursor-pointer font-medium"
      >
        {expanded ? "▲ Hide comments" : "💬 View \"could be improved\" comments"}
      </button>
      {expanded && (
        <div className="mt-1.5 space-y-1.5">
          {loading ? (
            <p className="text-[10px] text-portal-text/50">Loading…</p>
          ) : comments && comments.length > 0 ? (
            comments.map((c, idx) => (
              <div key={idx} className="bg-portal-surface/60 border border-portal-border/10 rounded-lg px-2.5 py-2 text-[10px]">
                <p className="text-portal-text/80">{c.text}</p>
                <p className="text-portal-text/40 mt-0.5">{formatDateSafe(c.date)}</p>
              </div>
            ))
          ) : (
            <p className="text-[10px] text-portal-text/50">No written comments — just thumbs-down votes with nothing added.</p>
          )}
        </div>
      )}
    </div>
  );
}

// The label readers see on the article. Saved as soon as it is changed.
function PostTypeSelect({ slug, initial }: { slug: string; initial: PostType }) {
  const [type, setType] = React.useState(initial);
  const [status, setStatus] = React.useState("");

  const change = async (next: PostType) => {
    const previous = type;
    setType(next);
    setStatus("Saving…");
    const saved = await fetch("/api/portal/education-articles/post-type", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug, type: next }),
    })
      .then((res) => res.ok)
      .catch(() => false);
    if (!saved) setType(previous);
    setStatus(saved ? "Saved. The website updates within 5 minutes." : "Not saved. Please try again.");
  };

  return (
    <label className="flex flex-wrap items-center gap-2 text-[10px] text-portal-text/60 font-medium">
      Label
      <select
        value={type}
        onChange={(e) => change(e.target.value as PostType)}
        className="bg-portal-surface-alt border border-portal-border/20 text-portal-text text-xs rounded-lg px-2 py-1"
      >
        {POST_TYPES.map((item) => (
          <option key={item.value} value={item.value}>
            {item.label}
          </option>
        ))}
      </select>
      <span aria-live="polite">{status}</span>
    </label>
  );
}

// What readers typed into "What should we write about next?" under the articles
function ReaderIdeas({ articles }: { articles: EducationArticleSummary[] }) {
  const [ideas, setIdeas] = React.useState<ReaderIdea[] | null>(null);
  const [failed, setFailed] = React.useState(false);

  React.useEffect(() => {
    fetch("/api/portal/education-articles/reader-ideas")
      .then((res) => res.json())
      .then((data) => (data.success ? setIdeas(data.ideas) : setFailed(true)))
      .catch(() => setFailed(true));
  }, []);

  const remove = async (id: string) => {
    const res = await fetch("/api/portal/education-articles/reader-ideas", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    }).catch(() => null);
    if (res?.ok) setIdeas((current) => current?.filter((idea) => idea.id !== id) ?? null);
  };

  return (
    <PortalCard className="space-y-3">
      <h3 className="text-sm font-bold text-portal-text uppercase tracking-wider">Reader suggestions</h3>
      {failed ? (
        <p className="text-xs text-status-error">The suggestions could not be loaded.</p>
      ) : ideas === null ? (
        <p className="text-xs text-portal-text/60">Loading…</p>
      ) : ideas.length === 0 ? (
        <p className="text-xs text-portal-text/60">No suggestions yet.</p>
      ) : (
        ideas.map((idea) => (
          <div key={idea.id} className="flex items-start justify-between gap-3 bg-portal-surface-alt border border-portal-border/10 rounded-lg px-3 py-2">
            <div>
              <p className="text-xs text-portal-text whitespace-pre-wrap">{idea.text}</p>
              <p className="text-[10px] text-portal-text/50 mt-0.5">
                {formatDateSafe(idea.date)} · under “{articles.find((a) => a.slug === idea.slug)?.title ?? idea.slug}”
              </p>
            </div>
            <button onClick={() => remove(idea.id)} className="text-[11px] text-status-error hover:underline cursor-pointer shrink-0">
              Delete
            </button>
          </div>
        ))
      )}
    </PortalCard>
  );
}

interface EducationHubTabProps {
  articles: EducationArticleSummary[];
  loading: boolean;
  search: string;
  onSearchChange: (value: string) => void;
  isStartingUpdateSlug: string | null;
  isStartingRunSlug: string | null;
  onStartUpdate: (article: EducationArticleSummary) => void;
  onStartRun: (article: EducationArticleSummary) => void;
  onRequestRemoval: (article: EducationArticleSummary) => void;
}

export function EducationHubTab({
  articles,
  loading,
  search,
  onSearchChange,
  isStartingUpdateSlug,
  isStartingRunSlug,
  onStartUpdate,
  onStartRun,
  onRequestRemoval,
}: EducationHubTabProps) {
  const [showArchived, setShowArchived] = React.useState(false);
  const searchTerm = search.trim().toLowerCase();

  const visibleArticles = articles.filter((a) => {
    // If searching, show everything that matches search query
    if (searchTerm) {
      return a.title.toLowerCase().includes(searchTerm) || (a.category || "").toLowerCase().includes(searchTerm);
    }
    // If not searching, filter out archived articles unless showArchived toggle is checked
    if (a.archived && !showArchived) {
      return false;
    }
    return true;
  });

  const archivedCount = articles.filter(a => a.archived).length;

  return (
    <div className="space-y-4">
    <ReaderIdeas articles={articles} />
    <PortalCard className="space-y-4">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-portal-border/10 pb-3">
        <div>
          <h3 className="text-sm font-bold text-portal-text uppercase tracking-wider">Published articles</h3>
          <p className="text-xs text-portal-text/60 mt-1">
            Remove an article if it's outdated or the underlying evidence has changed — it disappears from the live
            site within a few minutes, no code deploy needed. Restoring it is just as instant. Use Edit to revise
            an article's content through the normal draft editor (references, images, wording) — approving it
            publishes the changes live the same way.
          </p>
          {archivedCount > 0 && (
            <div className="flex items-center gap-2 mt-3">
              <label className="inline-flex items-center gap-2 text-xs text-portal-text/80 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={showArchived}
                  onChange={(e) => setShowArchived(e.target.checked)}
                  className="rounded border-portal-border/20 bg-portal-surface-alt text-portal-accent-text focus:ring-0 cursor-pointer"
                />
                Show Older & Archived Articles ({archivedCount})
              </label>
            </div>
          )}
        </div>
        <input
          type="text"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search articles…"
          className="bg-portal-surface-alt border border-portal-border/20 text-portal-text text-xs rounded-lg px-3 py-2 focus:border-clinical-teal focus:outline-none w-full sm:w-64 shrink-0"
        />
      </div>

      {loading ? (
        <div className="py-8 text-center text-portal-text/60 text-xs">Loading articles…</div>
      ) : articles.length === 0 ? (
        <PortalEmptyState message="No Education Hub articles found." />
      ) : visibleArticles.length === 0 ? (
        <PortalEmptyState message={searchTerm ? `No articles match "${search}".` : "No active articles found."} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {visibleArticles.map((article) => (
            <div
              key={article.slug}
              className={`p-4 rounded-xl border space-y-2 ${
                article.removed
                  ? "bg-portal-surface-alt border-portal-border/10 opacity-60"
                  : article.archived
                  ? "bg-portal-surface-alt border-portal-border/10 opacity-75"
                  : "bg-portal-surface-alt border-portal-border/10"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] uppercase tracking-wider text-portal-accent-text font-semibold">
                  {article.categoryLabel}
                </span>
                {article.removed ? (
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border border-status-error/40 text-status-error">
                    Removed
                  </span>
                ) : article.archived ? (
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border border-portal-border/20 text-portal-text/60 bg-white/5">
                    Archived (Older)
                  </span>
                ) : null}
              </div>
              <h4 className="text-xs font-bold text-portal-text leading-snug">{article.title}</h4>
              <div className="flex flex-wrap gap-x-3 gap-y-1 text-[10px] text-portal-text/50 font-medium">
                <span>Created: {formatDateSafe(article.datePublished)}</span>
                {article.updatedAt && <span>Last Updated: {formatDateSafe(article.updatedAt)}</span>}
                {article.removedAt && (
                  <span className="text-status-error/80">Removed: {formatDateSafe(article.removedAt)}</span>
                )}
                <span>{article.views.toLocaleString()} views</span>
                <span>
                  👍 {article.feedbackUp} · 👎 {article.feedbackDown}
                </span>
                <span>{article.shares.toLocaleString()} shares</span>
              </div>
              <PostTypeSelect slug={article.slug} initial={article.postType} />
              <ArticleCommentsToggle slug={article.slug} feedbackDown={article.feedbackDown} />
              <div className="flex justify-end items-center gap-2 pt-1 flex-wrap">
                {!article.removed && (
                  <>
                    <button
                      onClick={() => onStartUpdate(article)}
                      disabled={isStartingUpdateSlug === article.slug || isStartingRunSlug === article.slug}
                      className="border border-portal-border/20 text-portal-text/80 hover:bg-portal-text/5 text-[11px] px-3 py-1.5 rounded-lg transition-all cursor-pointer font-medium disabled:opacity-50 flex items-center gap-1"
                    >
                      {isStartingUpdateSlug === article.slug ? "Opening Editor…" : "✏️ Edit"}
                    </button>
                    <button
                      onClick={() => onStartRun(article)}
                      disabled={isStartingUpdateSlug === article.slug || isStartingRunSlug === article.slug}
                      className="border border-clinical-teal/30 text-portal-accent-text hover:bg-clinical-teal/5 text-[11px] px-3 py-1.5 rounded-lg transition-all cursor-pointer font-medium disabled:opacity-50 flex items-center gap-1"
                    >
                      {isStartingRunSlug === article.slug ? "Starting Run…" : "🚀 Start Run"}
                    </button>
                  </>
                )}
                {article.removed ? (
                  <button
                    onClick={() => onRequestRemoval(article)}
                    className="border border-clinical-teal/40 text-portal-accent-text hover:bg-clinical-teal/10 text-[11px] px-3 py-1.5 rounded-lg cursor-pointer font-medium"
                  >
                    Restore to Education Hub
                  </button>
                ) : (
                  <button
                    onClick={() => onRequestRemoval(article)}
                    className="border border-status-error/40 text-status-error hover:bg-status-error/10 text-[11px] px-3 py-1.5 rounded-lg cursor-pointer font-medium"
                  >
                    Remove from Education Hub
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </PortalCard>
    </div>
  );
}
