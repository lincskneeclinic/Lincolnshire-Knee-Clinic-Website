"use client";

import React from "react";
import { ContentPipelineRun } from "@/lib/contentPipeline";
import { StatusBadge } from "@/components/portal/pipeline/StatusBadge";
import { openReviewNotes } from "@/lib/reviewNotes";

interface PipelineListViewProps {
  visibleReviewNeededRuns: ContentPipelineRun[];
  visibleOtherRuns: ContentPipelineRun[];
  search: string;
  onSearchChange: (value: string) => void;
  onSelectRun: (runId: string) => void;
  onDeleteRun: (runId: string, topic: string) => void;
  isBlogEditInProgress: (run: ContentPipelineRun) => boolean;
}

export function PipelineListView({
  visibleReviewNeededRuns,
  visibleOtherRuns,
  search,
  onSearchChange,
  onSelectRun,
  onDeleteRun,
  isBlogEditInProgress,
}: PipelineListViewProps) {
  // One list, grouped by what has to happen next.
  const runs = [...visibleReviewNeededRuns, ...visibleOtherRuns];
  const total = runs.length;
  const writing = ["researching", "writing_blog", "writing_social"];
  const done = (status: string) =>
    !writing.includes(status) && status !== "awaiting_blog_approval" && status !== "awaiting_social_approval";
  const groups = [
    {
      title: "Article to check",
      help: "Read the article, then publish it, approve it or ask for changes.",
      runs: runs.filter((r) => r.status === "awaiting_blog_approval"),
    },
    {
      title: "Posts to check",
      help: "The article is approved. Check its social posts.",
      runs: runs.filter((r) => r.status === "awaiting_social_approval"),
    },
    { title: "Being written", help: "These will move up when ready.", runs: runs.filter((r) => writing.includes(r.status)) },
    { title: "Done", help: "Published or archived.", runs: runs.filter((r) => done(r.status)) },
  ];

  return (
    <div className="space-y-8">
      <div className="bg-portal-surface border border-portal-border/10 rounded-2xl p-4 shadow-lg">
        <input
          type="text"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search by topic…"
          className="bg-portal-surface-alt border border-portal-border/20 text-portal-text text-xs rounded-lg px-3 py-2 focus:border-clinical-teal focus:outline-none w-full sm:w-72"
        />
      </div>

      {total === 0 && (
        <div className="py-8 text-center text-portal-text/50 text-xs">
          {search ? `No articles or posts match "${search}".` : "Nothing here yet. Press \u201cNew article\u201d to start."}
        </div>
      )}

      {groups.map((group) =>
        group.runs.length === 0 ? null : (
          <div
            key={group.title}
            className="bg-portal-surface border border-portal-border/10 rounded-2xl p-6 shadow-lg space-y-4"
          >
            <div className="border-b border-portal-border/10 pb-3">
              <h3 className="text-xs font-bold text-portal-text uppercase tracking-wider">
                {group.title} ({group.runs.length})
              </h3>
              <p className="text-[11px] text-portal-text/50 mt-1">{group.help}</p>
            </div>
            <div className="grid grid-cols-1 gap-3">
              {group.runs.map((run) => {
                const draft = run.blog_drafts?.[0];
                const notes =
                  run.status === "awaiting_blog_approval"
                    ? openReviewNotes(draft?.body_markdown || draft?.body).length +
                      openReviewNotes(draft?.article_body_markdown || draft?.article_body).length
                    : 0;
                return (
                  <div
                    key={run.id}
                    onClick={() => onSelectRun(run.run_id)}
                    className="p-4 bg-portal-surface-alt border border-portal-border/10 hover:border-clinical-teal/50 rounded-xl transition-all space-y-2 cursor-pointer group"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h4 className="min-w-[12rem] flex-1 font-serif text-sm font-bold text-portal-text group-hover:text-portal-accent-text transition-colors">
                        {run.topic}
                      </h4>
                      <StatusBadge status={run.status} isContinueEditing={isBlogEditInProgress(run)} />
                    </div>

                    {notes > 0 && (
                      <div className="text-[11px] text-amber-300/90 bg-portal-surface border border-amber-500/40 px-2.5 py-1 rounded-lg inline-flex items-center gap-1.5">
                        <span>⚠️</span>
                        <span>
                          {notes} {notes === 1 ? "note" : "notes"} to check
                        </span>
                      </div>
                    )}
                    {run.status === "awaiting_social_approval" && run.published_urls?.blog_url && (
                      <p className="text-[11px] text-portal-text/60">The article is live on the website.</p>
                    )}

                    <div className="flex flex-wrap justify-between items-center gap-2">
                      <span
                        className="text-[10px] text-portal-text/50 font-mono"
                        title={`Created ${new Date(run.created_at).toLocaleString()}`}
                      >
                        Last saved:{" "}
                        {new Date(run.updated_at).toLocaleString([], {
                          day: "2-digit",
                          month: "short",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                      <div className="flex items-center gap-4">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteRun(run.run_id, run.topic);
                          }}
                          className="text-[11px] text-portal-text/50 hover:text-status-error underline cursor-pointer"
                        >
                          Delete
                        </button>
                        <span className="text-xs text-portal-accent-text">Open →</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )
      )}
    </div>
  );
}
