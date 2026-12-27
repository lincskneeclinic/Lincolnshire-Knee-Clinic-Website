"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { ReviewablePage, ClinicalReviewEntry } from "@/lib/clinicalReview";
import { PortalCard, PortalEmptyState } from "@/components/portal/ui";
import { useConfirm } from "@/components/portal/DashboardFeedback";
import { signedOverAYearAgo } from "@/lib/websiteHealthTypes";
import { AiContentReviewPanel } from "@/components/portal/clinical-review/AiContentReviewPanel";
import { EditPageContentPanel } from "@/components/portal/clinical-review/EditPageContentPanel";
import { scoreReference } from "@/lib/evidenceRanking";
import { PagePreview } from "@/components/portal/clinical-review/PagePreview";
import { buildOwnReference, comparableUrl, parseEvidenceEntry, splitEvidenceEntries } from "@/lib/evidenceSources";
import { ClinicalContentReviewResult, ClinicalContentReviewFinding } from "@/lib/clinicalContentReviewAgent";

export type ClinicalReviewListItem = ReviewablePage & { review: ClinicalReviewEntry };
export type SearchReference = {
  title: string;
  url: string;
  source: string;
  summary: string;
  score?: number;
  reasons?: string[];
  warning?: string;
};

interface ClinicalReviewTabProps {
  loading: boolean;
  pages: ClinicalReviewListItem[];
  selectedPageId: string | null;
  onSelectPage: (page: ClinicalReviewListItem) => void;
  onBackToList: () => void;

  formReviewed: boolean;
  onFormReviewedChange: (value: boolean) => void;
  formReviewerName: string;
  onFormReviewerNameChange: (value: string) => void;
  formReviewerTitle: string;
  onFormReviewerTitleChange: (value: string) => void;
  formLastReviewedDate: string;
  onFormLastReviewedDateChange: (value: string) => void;
  formEvidenceSource: string;
  onFormEvidenceSourceChange: (value: string) => void;
  onSaveReview: () => void;
  isSavingReview: boolean;

  onRefreshSearch: () => void;
  searchLoading: boolean;
  onRemoveEvidenceLine: (line: string) => void;
  hasUnsavedEvidence: boolean;
  onSaveEvidence: () => void;
  isSavingEvidence: boolean;
  searchError: string | null;
  searchResults: SearchReference[];
  onTickSearchResult: (result: SearchReference) => void;
  onApplyRule: (add: SearchReference[], remove: string[]) => void;
  onAddReference: (line: string) => void;

  search: string;
  onSearchChange: (value: string) => void;
  attentionOnly: boolean;
  onAttentionOnlyChange: (value: boolean) => void;
  bulkReviewSelection: Set<string>;
  onBulkReviewSelectionChange: React.Dispatch<React.SetStateAction<Set<string>>>;
  isBulkReviewFormOpen: boolean;
  onBulkReviewFormOpenChange: (value: boolean) => void;
  bulkReviewerName: string;
  onBulkReviewerNameChange: (value: string) => void;
  bulkReviewerTitle: string;
  onBulkReviewerTitleChange: (value: string) => void;
  bulkReviewDate: string;
  onBulkReviewDateChange: (value: string) => void;
  onSaveBulkReview: () => void;
  isSavingBulkReview: boolean;

  aiReviewLoading: boolean;
  aiReviewError: string | null;
  aiReviewResult: ClinicalContentReviewResult | null;
  onRunAiReview: () => void;
  onApproveAiFinding: (finding: ClinicalContentReviewFinding) => Promise<boolean>;

  pageContentLoading: boolean;
  pageContentAvailable: boolean;
  pageContentFields: Record<string, string | string[]>;
  pageContentFieldTypes: Record<string, "string" | "string[]">;
  pageReferences: (string | { text: string; url?: string })[];
  onSaveFieldContent: (fieldName: string, value: string | string[]) => Promise<boolean>;
}

const CONTENT_TYPES = ["symptoms", "conditions", "treatments", "injections"] as const;
const LS_KEY = "lkc_dismissed_review_pages";
const FOLDED_KEY = "lkc_folded_review_sections";

/** A source's score, why it got it, and anything to watch out for. */
function Rating({ score, reasons, warning }: { score: number; reasons?: string[]; warning?: string }) {
  // A warned source never reads as Fair or Strong, whatever its points.
  const [label, colour] = warning
    ? ["Weak", "text-amber-400"]
    : score >= 75
      ? ["Strong", "text-portal-accent-text"]
      : score >= 40
        ? ["Fair", "text-portal-text"]
        : ["Weak", "text-amber-400"];
  return (
    <>
      <span className="text-[11px] text-portal-text/80 block">
        <span className={`font-bold mr-1.5 ${colour}`}>
          {label} · {score}/100
        </span>
        {reasons?.join(" · ")}
      </span>
      {warning && <span className="text-[11px] font-semibold text-amber-400 block">⚠ {warning}</span>}
    </>
  );
}

/** The score of a reference the page already has, with advice when it looks like it should go. */
function ExistingRating({ page, reference }: { page: ReviewablePage; reference: { text: string; url?: string } }) {
  const rating = scoreReference(page, reference);
  return (
    <>
      <Rating {...rating} />
      {(rating.warning || rating.score < 40) && (
        <span className="text-[11px] font-bold text-amber-400 block">
          {rating.warning ? "Consider removing." : "Check it still belongs."}
        </span>
      )}
    </>
  );
}

/** Splits a "Title (site) — https://…" line for display; typed citations are shown whole. */
function parseEvidenceLine(line: string): { title: string; source?: string } {
  const match = line.match(/^(.+) \(([^()]+)\) — https?:\/\/\S+$/);
  return match ? { title: match[1], source: match[2] } : { title: line };
}

/** For a reference the reviewer already knows about and the search did not find. */
function AddReferenceForm({ existing, onAdd }: { existing: string[]; onAdd: (line: string) => void }) {
  const [title, setTitle] = useState("");
  const [link, setLink] = useState("");
  const [error, setError] = useState("");

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const result = buildOwnReference(title, link);
    if ("error" in result) return setError(result.error);
    const added = parseEvidenceEntry(result.line);
    const repeated = existing.some((line) => {
      const other = parseEvidenceEntry(line);
      return added.url ? !!other.url && comparableUrl(other.url) === comparableUrl(added.url) : other.text === added.text;
    });
    if (repeated) return setError("That reference is already on this page.");
    onAdd(result.line);
    setTitle("");
    setLink("");
    setError("");
  };

  const field =
    "w-full bg-portal-surface border border-portal-border/20 text-portal-text text-xs rounded-lg px-3 py-2 focus:border-clinical-teal focus:outline-none";

  return (
    <form onSubmit={submit} className="space-y-2 border-b border-portal-border/10 pb-4">
      <h4 className="text-xs font-bold text-portal-text">Add your own reference</h4>
      <input value={title} onChange={(e) => setTitle(e.target.value)} aria-label="Title of the reference" placeholder="Title of the reference" className={field} />
      <input value={link} onChange={(e) => setLink(e.target.value)} aria-label="Web link or DOI" placeholder="Web link or DOI (optional)" className={field} />
      {error && <p className="text-[11px] text-amber-400" role="alert">{error}</p>}
      <button type="submit" className="bg-clinical-teal hover:bg-clinical-teal-hover text-deep-navy text-xs font-bold px-4 py-2 rounded-xl transition-colors cursor-pointer">
        Add reference
      </button>
    </form>
  );
}

export function ClinicalReviewTab({
  loading,
  pages,
  selectedPageId,
  onSelectPage,
  onBackToList,
  formReviewed,
  onFormReviewedChange,
  formReviewerName,
  onFormReviewerNameChange,
  formReviewerTitle,
  onFormReviewerTitleChange,
  formLastReviewedDate,
  onFormLastReviewedDateChange,
  formEvidenceSource,
  onFormEvidenceSourceChange,
  onSaveReview,
  isSavingReview,
  onRefreshSearch,
  searchLoading,
  onRemoveEvidenceLine,
  hasUnsavedEvidence,
  onSaveEvidence,
  isSavingEvidence,
  searchError,
  searchResults,
  onTickSearchResult,
  onApplyRule,
  onAddReference,
  search,
  onSearchChange,
  attentionOnly,
  onAttentionOnlyChange,
  bulkReviewSelection,
  onBulkReviewSelectionChange,
  isBulkReviewFormOpen,
  onBulkReviewFormOpenChange,
  bulkReviewerName,
  onBulkReviewerNameChange,
  bulkReviewerTitle,
  onBulkReviewerTitleChange,
  bulkReviewDate,
  onBulkReviewDateChange,
  onSaveBulkReview,
  isSavingBulkReview,
  aiReviewLoading,
  aiReviewError,
  aiReviewResult,
  onRunAiReview,
  onApproveAiFinding,
  pageContentLoading,
  pageContentAvailable,
  pageContentFields,
  pageContentFieldTypes,
  pageReferences,
  onSaveFieldContent,
}: ClinicalReviewTabProps) {
  const selectedPage = selectedPageId ? pages.find((p) => p.pageId === selectedPageId) : null;

  const evidenceLines = splitEvidenceEntries(formEvidenceSource);
  const evidenceUrls = new Set(evidenceLines.map((line) => comparableUrl(parseEvidenceEntry(line).url || "")));
  const builtInReferences = pageReferences.map((ref) => (typeof ref === "string" ? parseEvidenceEntry(ref) : ref));
  const builtInUrls = new Set(builtInReferences.flatMap((ref) => (ref.url ? [comparableUrl(ref.url)] : [])));
  const suggestedResults = searchResults.filter(
    (result) => !evidenceUrls.has(comparableUrl(result.url))
  );

  // The 75 rule: add strong suggestions, drop saved sources that carry a warning.
  // It only edits the list, so nothing is public until the reviewer saves.
  const ruleAdds =
    selectedPage && !searchLoading
      ? suggestedResults.filter(
          (result) => (result.score ?? 0) >= 75 && !result.warning && !builtInUrls.has(comparableUrl(result.url))
        )
      : [];
  const ruleRemoves = selectedPage
    ? evidenceLines.filter((line) => scoreReference(selectedPage, parseEvidenceEntry(line)).warning)
    : [];

  // ── Dismissed pages ──────────────────────────────────────────────────────
  const [dismissedIds, setDismissedIds] = useState<Set<string>>(new Set());
  const [showDismissed, setShowDismissed] = useState(false);

  // Hydrate from localStorage on mount (client only)
  useEffect(() => {
    try {
      const raw = localStorage.getItem(LS_KEY);
      if (raw) setDismissedIds(new Set(JSON.parse(raw)));
    } catch {
      // ignore parse errors
    }
  }, []);

  // Persist any change to localStorage
  const persistDismissed = useCallback((next: Set<string>) => {
    try {
      localStorage.setItem(LS_KEY, JSON.stringify(Array.from(next)));
    } catch {
      // ignore storage errors
    }
    setDismissedIds(next);
  }, []);

  const confirmAction = useConfirm();
  const dismissPage = async (pageId: string, name: string) => {
    const sure = await confirmAction(
      `Are you sure you want to hide "${name}" from this list? The page stays on the website, and you can bring it back with "Show hidden".`,
      { confirmLabel: "Yes, hide it" }
    );
    if (!sure) return;
    const next = new Set(dismissedIds);
    next.add(pageId);
    persistDismissed(next);
    // Also deselect from bulk if it was selected
    onBulkReviewSelectionChange((prev) => {
      const s = new Set(prev);
      s.delete(pageId);
      return s;
    });
  };

  const restoreAll = () => {
    persistDismissed(new Set());
    setShowDismissed(false);
  };

  // ── Folded sections, remembered on this device ───────────────────────────
  const [folded, setFolded] = useState<Set<string>>(new Set());
  useEffect(() => {
    try {
      const raw = localStorage.getItem(FOLDED_KEY);
      if (raw) setFolded(new Set(JSON.parse(raw)));
    } catch {
      // ignore parse errors
    }
  }, []);
  const saveFolded = (next: Set<string>) => {
    try {
      localStorage.setItem(FOLDED_KEY, JSON.stringify(Array.from(next)));
    } catch {
      // ignore storage errors
    }
    setFolded(next);
  };
  // A tick on a page that is folded out of sight must not be signed unseen
  const untick = (types: readonly string[]) =>
    onBulkReviewSelectionChange((prev) => {
      const next = new Set(prev);
      pages.filter((p) => types.includes(p.contentType)).forEach((p) => next.delete(p.pageId));
      return next;
    });

  // ── Filtering ────────────────────────────────────────────────────────────
  const searchTerm = search.trim().toLowerCase();
  const searchFiltered = searchTerm
    ? pages.filter((p) => p.name.toLowerCase().includes(searchTerm))
    : pages;

  // The same pages the Website health screen lists: unsigned, changed since signing, or signed over a year ago
  const [now] = useState(() => Date.now());
  const needsAttention = (p: ClinicalReviewListItem) =>
    !p.review.reviewed || signedOverAYearAgo(p.review.lastReviewedDate, p.review.updatedAt, now);
  const attentionCount = pages.filter(needsAttention).length;

  // Pages shown in the main list. "Needs attention" includes dismissed pages, so none is hidden from it.
  const visiblePages = attentionOnly
    ? searchFiltered.filter(needsAttention)
    : showDismissed
      ? searchFiltered
      : searchFiltered.filter((p) => !dismissedIds.has(p.pageId));

  const dismissedCount = attentionOnly ? 0 : searchFiltered.filter((p) => dismissedIds.has(p.pageId)).length;

  // A search or "Needs attention" opens every section, so no match is hidden in a fold
  const forcedOpen = !!searchTerm || attentionOnly;
  const isOpen = (type: string) => forcedOpen || !folded.has(type);
  const allFolded = CONTENT_TYPES.every((type) => folded.has(type));
  const visibleIds = visiblePages.filter((p) => isOpen(p.contentType)).map((p) => p.pageId);
  const allVisibleSelected =
    visibleIds.length > 0 && visibleIds.every((id) => bulkReviewSelection.has(id));

  const toggleSelectAllVisible = () => {
    onBulkReviewSelectionChange((prev) => {
      const next = new Set(prev);
      if (allVisibleSelected) {
        visibleIds.forEach((id) => next.delete(id));
      } else {
        visibleIds.forEach((id) => next.add(id));
      }
      return next;
    });
  };

  const togglePageSelected = (pageId: string) => {
    onBulkReviewSelectionChange((prev) => {
      const next = new Set(prev);
      if (next.has(pageId)) next.delete(pageId);
      else next.add(pageId);
      return next;
    });
  };

  return (
    <div className="space-y-8">
      <PortalCard className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-lg font-bold text-portal-text">Page sign-off</h2>
          <p className="text-xs text-portal-text/60 mt-1">
            Manage the &quot;Clinically Reviewed&quot; status shown on symptom, condition, treatment and injection pages.
          </p>
        </div>
        {selectedPageId && (
          <button
            onClick={onBackToList}
            className="bg-portal-surface-alt hover:bg-portal-text/5 text-portal-text/80 border border-portal-border/20 text-xs px-3.5 py-2 rounded-xl transition-colors cursor-pointer"
          >
            ← Back to List
          </button>
        )}
      </PortalCard>

      {loading ? (
        <div className="text-center text-portal-text/50 text-sm py-12">Loading pages…</div>
      ) : selectedPage ? (
        <div className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <PortalCard className="space-y-2 flex flex-col shadow-xl">
            <span className="text-[10px] font-bold uppercase tracking-wider text-portal-accent-text">
              {selectedPage.contentType}
            </span>
            <h3 className="text-base font-bold text-portal-text">{selectedPage.name}</h3>
            <Link href={selectedPage.url} target="_blank" className="text-xs text-portal-accent-text hover:underline">
              View page →
            </Link>
            {pageContentLoading ? (
              <div className="text-center text-portal-text/50 text-xs py-10">Loading preview…</div>
            ) : (
              <PagePreview
                key={JSON.stringify([selectedPage.pageId, selectedPage.review, pageContentFields])}
                url={selectedPage.url}
                name={selectedPage.name}
              />
            )}
          </PortalCard>

          <PortalCard className="space-y-4 flex flex-col shadow-xl">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-portal-text">Suggested Evidence Sources</h3>
                <p className="text-[11px] text-portal-text/50 mt-0.5">
                  NHS, NICE and published research about &quot;{selectedPage.name}&quot;. Tick any to add them, then press
                  &quot;Save sources to page&quot;.
                </p>
              </div>
              <button
                onClick={onRefreshSearch}
                disabled={searchLoading}
                className="shrink-0 bg-portal-surface-alt hover:bg-portal-text/5 text-portal-text/80 border border-portal-border/20 text-xs px-3 py-2 rounded-xl transition-colors cursor-pointer disabled:opacity-60"
              >
                {searchLoading ? "Searching…" : "Refresh Search"}
              </button>
            </div>

            {(ruleAdds.length > 0 || ruleRemoves.length > 0) && (
              <div className="space-y-2 bg-portal-surface-alt/60 border border-portal-border/10 rounded-xl p-3">
                <p className="text-[11px] text-portal-text/80">
                  <span className="font-bold">75 rule:</span> adds {ruleAdds.length} suggestion
                  {ruleAdds.length === 1 ? "" : "s"} scoring 75 or more and removes {ruleRemoves.length} saved source
                  {ruleRemoves.length === 1 ? "" : "s"} with a warning.
                </p>
                {ruleRemoves.length > 0 && (
                  <ul className="list-disc pl-4 text-[11px] text-amber-400 space-y-0.5">
                    {ruleRemoves.map((line, idx) => (
                      <li key={`${idx}-${line}`} className="break-words">
                        Removes: {parseEvidenceLine(line).title}
                      </li>
                    ))}
                  </ul>
                )}
                <button
                  type="button"
                  onClick={() => onApplyRule(ruleAdds, ruleRemoves)}
                  className="bg-clinical-teal hover:bg-clinical-teal-hover text-white text-xs px-4 py-2 rounded-xl shadow transition-colors cursor-pointer"
                >
                  Apply the 75 rule
                </button>
                <p className="text-[11px] text-portal-text/60">
                  Nothing is saved until you check the list and press &quot;Save sources to page&quot;. Built-in
                  references are not changed.
                </p>
              </div>
            )}

            {(evidenceLines.length > 0 || hasUnsavedEvidence) && (
              <div className="space-y-3 border-b border-portal-border/10 pb-4">
                <h4 className="text-[10px] font-bold uppercase tracking-wider text-portal-accent-text">
                  Evidence Sources for this page ({evidenceLines.length})
                </h4>
                <ul className="space-y-1.5 max-h-[420px] overflow-y-auto pr-1">
                  {evidenceLines.map((line, idx) => {
                    const { title, source } = parseEvidenceLine(line);
                    return (
                      <li
                        key={`${idx}-${line}`}
                        className="flex items-start justify-between gap-3 bg-portal-surface-alt/60 border border-portal-border/5 rounded-xl p-2.5"
                      >
                        <div className="min-w-0">
                          {source && (
                            <span className="text-[9px] font-bold uppercase tracking-wider text-portal-text/60 block">
                              {source}
                            </span>
                          )}
                          <span className="text-xs font-semibold text-portal-text/90 block break-words">{title}</span>
                          <ExistingRating page={selectedPage} reference={parseEvidenceEntry(line)} />
                          {builtInUrls.has(comparableUrl(parseEvidenceEntry(line).url || "")) && (
                            <span className="text-[11px] text-portal-text/60 block">
                              Same link as a built-in reference, so the page shows it once.
                            </span>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemoveEvidenceLine(line)}
                          aria-label={`Remove ${title}`}
                          className="shrink-0 text-[11px] text-portal-text/70 hover:text-amber-400 underline underline-offset-2 cursor-pointer"
                        >
                          Remove
                        </button>
                      </li>
                    );
                  })}
                </ul>
                <div className="flex items-center justify-between gap-3 flex-wrap">
                  <p className={`text-[11px] ${hasUnsavedEvidence ? "text-amber-400 font-semibold" : "text-portal-text/60"}`}>
                    {hasUnsavedEvidence
                      ? "Not saved yet. Patients can't see these changes."
                      : "✓ Saved. Shown under References on the page."}
                  </p>
                  {hasUnsavedEvidence && (
                    <button
                      type="button"
                      onClick={onSaveEvidence}
                      disabled={isSavingEvidence}
                      className="bg-clinical-teal hover:bg-clinical-teal-hover text-white text-xs px-4 py-2 rounded-xl shadow transition-colors cursor-pointer disabled:opacity-60"
                    >
                      {isSavingEvidence ? "Saving…" : "Save sources to page"}
                    </button>
                  )}
                </div>
              </div>
            )}

            {builtInReferences.length > 0 && (
              <div className="space-y-2 border-b border-portal-border/10 pb-4">
                <h4 className="text-[10px] font-bold uppercase tracking-wider text-portal-accent-text">
                  Built into the page ({builtInReferences.length})
                </h4>
                <ul className="space-y-1.5">
                  {builtInReferences.map((reference) => (
                    <li
                      key={reference.url || reference.text}
                      className="bg-portal-surface-alt/60 border border-portal-border/5 rounded-xl p-2.5"
                    >
                      <span className="text-xs font-semibold text-portal-text/90 block break-words">{reference.text}</span>
                      <ExistingRating page={selectedPage} reference={reference} />
                    </li>
                  ))}
                </ul>
                <p className="text-[11px] text-portal-text/60">
                  These are part of the page, so they have no Remove button. Changing them needs a website update.
                </p>
              </div>
            )}

            <AddReferenceForm key={selectedPage.pageId} existing={evidenceLines} onAdd={onAddReference} />

            {searchLoading ? (
              <div className="text-center text-portal-text/50 text-xs py-10">Searching…</div>
            ) : searchError ? (
              <div className="text-center text-xs py-10 space-y-2">
                <p className="text-amber-400">{searchError}</p>
              </div>
            ) : suggestedResults.length === 0 ? (
              <div className="text-center text-portal-text/50 text-xs py-10">
                {searchResults.length > 0 ? "All of these suggestions have been added." : "No relevant results on this search. Try Refresh Search."}
              </div>
            ) : (
              <>
              <p className="text-[11px] text-portal-text/60">
                Best first, scored out of 100 on the kind of source, fit to this page and year. The score doesn&apos;t
                judge how good the study is, so read a source before you add it.
              </p>
              <div className="space-y-2.5 max-h-[520px] overflow-y-auto pr-1">
                {suggestedResults.map((result) => (
                  <label
                    key={result.url}
                    className="flex items-start gap-2.5 bg-portal-surface-alt border border-portal-border/5 rounded-xl p-3 cursor-pointer hover:border-clinical-teal/40 transition-colors"
                  >
                    <input
                      type="checkbox"
                      onChange={() => onTickSearchResult(result)}
                      className="w-4 h-4 accent-clinical-teal cursor-pointer mt-0.5 shrink-0"
                    />
                    <div className="space-y-1 min-w-0">
                      {result.score !== undefined && (
                        <Rating score={result.score} reasons={result.reasons} warning={result.warning} />
                      )}
                      {result.source && (
                        <span className="text-[9px] font-bold uppercase tracking-wider text-portal-text/40 block">
                          {result.source}
                        </span>
                      )}
                      <a
                        href={result.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="text-xs font-semibold text-portal-accent-text hover:underline block"
                      >
                        {result.title}
                      </a>
                      <p className="text-[11px] text-portal-text/60 leading-relaxed">{result.summary}</p>
                    </div>
                  </label>
                ))}
              </div>
              </>
            )}
          </PortalCard>
        </div>

        <EditPageContentPanel
          loading={pageContentLoading}
          available={pageContentAvailable}
          fields={pageContentFields}
          fieldTypes={pageContentFieldTypes}
          onSaveField={onSaveFieldContent}
        />

        <AiContentReviewPanel
          loading={aiReviewLoading}
          error={aiReviewError}
          result={aiReviewResult}
          onRunReview={onRunAiReview}
          onApproveFinding={onApproveAiFinding}
          formReviewed={formReviewed}
          onFormReviewedChange={onFormReviewedChange}
          formReviewerName={formReviewerName}
          onFormReviewerNameChange={onFormReviewerNameChange}
          formReviewerTitle={formReviewerTitle}
          onFormReviewerTitleChange={onFormReviewerTitleChange}
          formLastReviewedDate={formLastReviewedDate}
          onFormLastReviewedDateChange={onFormLastReviewedDateChange}
          formEvidenceSource={formEvidenceSource}
          onFormEvidenceSourceChange={onFormEvidenceSourceChange}
          onSaveReview={onSaveReview}
          isSavingReview={isSavingReview}
          onBackToList={onBackToList}
        />
        </div>
      ) : (
        <div className="space-y-6">
          <PortalCard padding="sm" className="flex flex-col sm:flex-row sm:items-center gap-3">
            <input
              type="text"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search pages by name…"
              className="bg-portal-surface-alt border border-portal-border/20 text-portal-text text-xs rounded-lg px-3 py-2 focus:border-clinical-teal focus:outline-none w-full sm:w-64"
            />
            <label className="flex items-center gap-2 text-xs text-portal-text/70 cursor-pointer">
              <input
                type="checkbox"
                checked={allVisibleSelected}
                onChange={toggleSelectAllVisible}
                className="w-4 h-4 accent-clinical-teal cursor-pointer"
              />
              Select all shown ({visibleIds.length})
            </label>

            <button
              type="button"
              aria-pressed={attentionOnly}
              onClick={() => {
                onAttentionOnlyChange(!attentionOnly);
                // A tick on a page that is about to be hidden must not be signed unseen
                onBulkReviewSelectionChange(new Set());
              }}
              className={`text-xs font-bold px-3 py-1.5 rounded-lg border transition-colors cursor-pointer ${
                attentionOnly
                  ? "bg-clinical-teal border-clinical-teal text-deep-navy"
                  : "bg-portal-surface-alt border-portal-border/20 text-portal-text/80 hover:border-clinical-teal/40"
              }`}
            >
              Needs attention ({attentionCount})
            </button>

            {!forcedOpen && (
              <button
                type="button"
                onClick={() => {
                  if (!allFolded) untick(CONTENT_TYPES);
                  saveFolded(new Set(allFolded ? [] : CONTENT_TYPES));
                }}
                className="text-xs font-semibold px-3 py-1.5 rounded-lg border bg-portal-surface-alt border-portal-border/20 text-portal-text/80 hover:border-clinical-teal/40 cursor-pointer"
              >
                {allFolded ? "Open all sections" : "Fold all sections"}
              </button>
            )}

            {/* Hidden pages toggle */}
            {dismissedCount > 0 && (
              <button
                type="button"
                onClick={() => setShowDismissed((v) => !v)}
                className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg border transition-colors cursor-pointer ${
                  showDismissed
                    ? "bg-white/10 border-portal-border/30 text-portal-text"
                    : "bg-portal-surface-alt border-portal-border/10 text-portal-text/50 hover:text-portal-text/80 hover:border-portal-border/20"
                }`}
              >
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d={showDismissed ? "M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" : "M15 12a3 3 0 11-6 0 3 3 0 016 0z M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"} />
                </svg>
                {showDismissed ? "Hide them again" : `Show hidden (${dismissedCount})`}
              </button>
            )}
            {showDismissed && dismissedCount > 0 && (
              <button
                type="button"
                onClick={restoreAll}
                className="text-xs text-amber-400 hover:text-amber-300 underline underline-offset-2 cursor-pointer"
              >
                Restore all
              </button>
            )}

            {bulkReviewSelection.size > 0 && (
              <div className="sm:ml-auto flex items-center gap-2">
                <span className="text-xs text-portal-accent-text font-semibold">{bulkReviewSelection.size} selected</span>
                <button
                  onClick={() => onBulkReviewFormOpenChange(true)}
                  className="bg-clinical-teal hover:bg-clinical-teal-hover text-deep-navy text-xs font-bold px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
                >
                  Bulk Mark Reviewed
                </button>
                <button
                  onClick={() => onBulkReviewSelectionChange(new Set())}
                  className="text-xs text-portal-text/50 hover:text-portal-text/80 cursor-pointer"
                >
                  Clear
                </button>
              </div>
            )}
          </PortalCard>

          {isBulkReviewFormOpen && (
            <PortalCard className="border-clinical-teal/40 space-y-3">
              <h4 className="text-sm font-bold text-portal-text">
                Mark {bulkReviewSelection.size} page{bulkReviewSelection.size === 1 ? "" : "s"} as clinically reviewed
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  value={bulkReviewerName}
                  onChange={(e) => onBulkReviewerNameChange(e.target.value)}
                  placeholder="Reviewer name"
                  className="bg-portal-surface-alt border border-portal-border/20 text-portal-text rounded-lg p-2.5 text-xs focus:border-clinical-teal focus:outline-none"
                />
                <input
                  type="text"
                  value={bulkReviewerTitle}
                  onChange={(e) => onBulkReviewerTitleChange(e.target.value)}
                  placeholder="Reviewer title"
                  className="bg-portal-surface-alt border border-portal-border/20 text-portal-text rounded-lg p-2.5 text-xs focus:border-clinical-teal focus:outline-none"
                />
                <input
                  type="text"
                  value={bulkReviewDate}
                  onChange={(e) => onBulkReviewDateChange(e.target.value)}
                  placeholder="e.g. August 2026"
                  className="bg-portal-surface-alt border border-portal-border/20 text-portal-text rounded-lg p-2.5 text-xs focus:border-clinical-teal focus:outline-none"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  onClick={() => onBulkReviewFormOpenChange(false)}
                  className="border border-portal-border/20 text-portal-text/80 hover:bg-portal-text/5 text-xs font-semibold px-4 py-2 rounded-xl transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={onSaveBulkReview}
                  disabled={isSavingBulkReview}
                  className="bg-clinical-teal hover:bg-clinical-teal-hover text-deep-navy text-xs font-bold px-4 py-2 rounded-xl transition-colors cursor-pointer disabled:opacity-50"
                >
                  {isSavingBulkReview ? "Saving…" : "Confirm & Save"}
                </button>
              </div>
            </PortalCard>
          )}

          {visiblePages.length === 0 && dismissedCount === 0 ? (
            <PortalEmptyState
              message={attentionOnly && !searchTerm ? "No pages need your attention." : `No pages match "${search}".`}
            />
          ) : visiblePages.length === 0 && dismissedCount > 0 ? (
            <PortalCard className="text-center py-8 space-y-3">
              <p className="text-portal-text/50 text-sm">All reviewed pages are hidden.</p>
              <button
                type="button"
                onClick={() => setShowDismissed(true)}
                className="text-xs text-portal-accent-text hover:underline cursor-pointer"
              >
                Show {dismissedCount} hidden page{dismissedCount === 1 ? "" : "s"}
              </button>
            </PortalCard>
          ) : (
            CONTENT_TYPES.map((contentType) => {
              const pagesOfType = visiblePages.filter((p) => p.contentType === contentType);
              if (pagesOfType.length === 0) return null;
              return (
                <PortalCard key={contentType} padding="sm" className={isOpen(contentType) ? "space-y-2" : ""}>
                  <h3>
                    <button
                      type="button"
                      aria-expanded={isOpen(contentType)}
                      disabled={forcedOpen}
                      onClick={() => {
                        const next = new Set(folded);
                        if (next.has(contentType)) next.delete(contentType);
                        else {
                          next.add(contentType);
                          untick([contentType]);
                        }
                        saveFolded(next);
                      }}
                      className="w-full flex items-center gap-2.5 text-left py-1 cursor-pointer disabled:cursor-default"
                    >
                      {!forcedOpen && (
                        <span aria-hidden="true" className="text-portal-accent-text w-3">
                          {isOpen(contentType) ? "▾" : "▸"}
                        </span>
                      )}
                      <span className="text-sm font-bold text-portal-text uppercase tracking-wider">
                        {contentType} ({pagesOfType.length})
                      </span>
                      <span className="ml-auto text-xs text-portal-text/70">
                        {(() => {
                          const waiting = pagesOfType.filter(needsAttention).length;
                          return waiting ? `${waiting} to check` : "All signed off";
                        })()}
                      </span>
                    </button>
                  </h3>
                  <div className={isOpen(contentType) ? "space-y-1" : "hidden"}>
                    {pagesOfType.map((page) => {
                      const isDismissed = dismissedIds.has(page.pageId);
                      return (
                        <div
                          key={page.pageId}
                          className={`w-full bg-portal-surface-alt border rounded-lg px-3 py-1 flex items-center gap-3 transition-colors ${
                            isDismissed
                              ? "border-portal-border/5 opacity-50"
                              : "border-portal-border/5 hover:border-clinical-teal/40"
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={bulkReviewSelection.has(page.pageId)}
                            onChange={() => togglePageSelected(page.pageId)}
                            onClick={(e) => e.stopPropagation()}
                            className="w-4 h-4 accent-clinical-teal cursor-pointer shrink-0"
                          />
                          <button
                            onClick={() => onSelectPage(page)}
                            className="flex-1 self-stretch text-left flex flex-col items-start justify-center gap-1 sm:flex-row sm:items-center sm:justify-between sm:gap-4 cursor-pointer min-w-0 min-h-8"
                          >
                            <span className="text-xs text-portal-text/90 font-medium max-w-full sm:truncate">{page.name}</span>
                            {page.review.reviewed ? (
                              <span className="text-[10px] font-bold uppercase px-2.5 py-1 rounded-full bg-clinical-teal/10 text-portal-accent-text border border-clinical-teal/30 shrink-0">
                                Reviewed{page.review.lastReviewedDate ? ` — ${page.review.lastReviewedDate}` : ""}
                              </span>
                            ) : page.review.staleReview ? (
                              <span className="text-[10px] font-bold uppercase px-2.5 py-1 rounded-full bg-orange-500/10 text-orange-400 border border-orange-500/30 shrink-0">
                                ⚠ Needs Re-Review{page.review.lastReviewedDate ? ` (was: ${page.review.lastReviewedDate})` : ""}
                              </span>
                            ) : (
                              <span className="text-[10px] font-bold uppercase px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/30 shrink-0">
                                Awaiting review
                              </span>
                            )}
                          </button>

                          {/* Only reviewed pages can be hidden */}
                          {page.review.reviewed && (
                            <button
                              type="button"
                              onClick={() => {
                                if (!isDismissed) return dismissPage(page.pageId, page.name);
                                const next = new Set(dismissedIds);
                                next.delete(page.pageId);
                                persistDismissed(next);
                              }}
                              className="shrink-0 text-xs font-semibold text-portal-text/90 border border-portal-border/30 hover:border-clinical-teal rounded-lg px-3 py-1 cursor-pointer"
                            >
                              {isDismissed ? "Show again" : "Hide"}
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </PortalCard>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
