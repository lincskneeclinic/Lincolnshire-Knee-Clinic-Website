"use client";

import React, { useState } from "react";
import { PortalCard, PortalEmptyState } from "@/components/portal/ui";
import { formatLondonDateTime } from "@/lib/londonTime";
import { DraftKeyCard } from "./DraftKeyCard";
import { NewsletterTextEditor } from "./NewsletterTextEditor";
import { SendNewsletterModal } from "./SendNewsletterModal";
import { TrendingTopicsCard } from "./TrendingTopicsCard";
import type { TickedTopic } from "@/lib/newsletterTopicGroups";

const SUGGESTED_TOPICS = [
  "PRP Injections vs Cortisone for Knee Osteoarthritis",
  "Arthrosamid for Knee Joint Preservation",
  "Timeline and Exercises for ACL Post-Op Recovery",
  "How to Manage Baker's Cyst Pain at Home",
  "Understanding Meniscus Tears: Surgery vs Rehab",
  "General Knee Health & Preservation Tips",
];

interface NewsletterCreatorTabProps {
  activeSubscribersCount: number;
  isGeneratingDigest: boolean;
  onGenerateDigest: () => void;
  newTopic: string;
  onNewTopicChange: (value: string) => void;
  includeResearch: boolean;
  onIncludeResearchChange: (value: boolean) => void;
  isGeneratingNewsletter: boolean;
  onGenerateNewsletter: () => void;
  onNewsletterFromTopics: (ticked: TickedTopic[]) => Promise<void>;
  onOpenArticles: () => void;
  onOpenSocialPosts: () => void;
  loading: boolean;
  editions: any[];
  selectedNewsletter: any | null;
  onSelectForEdit: (edition: any) => void;
  onDeleteNewsletter: (editionId: string) => void;
  editSubject: string;
  editMarkdown: string;
  onUpdateContent: (subject: string, markdown: string) => void;
  htmlPreview: string;
  showSendConfirm: boolean;
  onShowSendConfirmChange: (value: boolean) => void;
  hasUnsavedEdits: boolean;
  isSaving: boolean;
  onSaveDraft: () => void;
  isSendingTest: boolean;
  onSendTest: () => void;
  isSending: boolean;
  onSendNewsletter: (expectedCount: number) => void;
  isScheduling: boolean;
  onSchedule: (sendAt: string | null) => void;
  subscribers?: any[];
  selectedSendTopic?: string;
  onSelectedSendTopicChange?: (value: string) => void;
  selectedSendPatient?: string;
  onSelectedSendPatientChange?: (value: string) => void;
}

export function NewsletterCreatorTab({
  activeSubscribersCount,
  isGeneratingDigest,
  onGenerateDigest,
  newTopic,
  onNewTopicChange,
  includeResearch,
  onIncludeResearchChange,
  isGeneratingNewsletter,
  onGenerateNewsletter,
  onNewsletterFromTopics,
  onOpenArticles,
  onOpenSocialPosts,
  loading,
  editions,
  selectedNewsletter,
  onSelectForEdit,
  onDeleteNewsletter,
  editSubject,
  editMarkdown,
  onUpdateContent,
  htmlPreview,
  showSendConfirm,
  onShowSendConfirmChange,
  hasUnsavedEdits,
  isSaving,
  onSaveDraft,
  isSendingTest,
  onSendTest,
  isSending,
  onSendNewsletter,
  isScheduling,
  onSchedule,
  subscribers = [],
  selectedSendTopic = "all",
  onSelectedSendTopicChange = () => {},
  selectedSendPatient = "all",
  onSelectedSendPatientChange = () => {},
}: NewsletterCreatorTabProps) {
  const [showCode, setShowCode] = useState(false);
  const isBusy = isSaving || isSendingTest || isSending || isScheduling || isGeneratingNewsletter || isGeneratingDigest;
  const scheduledFor: string | undefined = selectedNewsletter?.status === "draft" ? selectedNewsletter.scheduledFor : undefined;
  const editingDisabled = selectedNewsletter?.status === "sent" || !!scheduledFor || isBusy;

  return (
    <div className="space-y-6">
      <PortalCard className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-serif font-bold text-portal-text">Clinical Newsletter Creator</h2>
          <p className="text-xs text-portal-text/60 mt-1">
            Draft evidence-based patient newsletters using PubMed research and distribute directly to your
            subscribed audience.
          </p>
        </div>
        <div className="bg-portal-surface-alt border border-portal-border/10 px-4 py-2 rounded-xl text-center">
          <span className="text-[10px] uppercase font-bold text-portal-accent-text tracking-wider block">Audience Size</span>
          <span className="text-lg font-mono font-bold text-portal-text">{activeSubscribersCount} active subscribers</span>
        </div>
      </PortalCard>

      <div className="grid grid-cols-1 xl:grid-cols-[320px_minmax(0,1fr)] gap-6">
        {/* Topic Planner and List column */}
        <div className="space-y-6">
          {/* Monthly Digest Generator */}
          <PortalCard padding="md" className="border-clinical-teal/30 space-y-3">
            <div>
              <h3 className="text-sm font-bold text-portal-text">Monthly Digest</h3>
              <p className="text-[11px] text-portal-text/60 mt-1">
                Auto-composed from this month's blog posts, top patient questions, and the newsletter poll — plus
                one rotating educational tip.
              </p>
            </div>
            <button
              type="button"
              onClick={onGenerateDigest}
              disabled={isGeneratingDigest}
              className={`w-full font-bold py-3 px-4 rounded-xl text-xs flex items-center justify-center gap-2 shadow transition-all ${
                isGeneratingDigest
                  ? "bg-white/10 text-portal-text/40 cursor-not-allowed"
                  : "bg-clinical-teal hover:bg-clinical-teal-hover text-white cursor-pointer"
              }`}
            >
              {isGeneratingDigest ? (
                <>
                  <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin inline-block" />
                  Composing Digest...
                </>
              ) : (
                "✨ Generate Monthly Digest"
              )}
            </button>
          </PortalCard>

          {/* Draft Generator Form */}
          <PortalCard padding="md" className="space-y-4">
            <h3 className="text-sm font-bold text-portal-text">Generate Single-Topic Draft</h3>

            <div className="space-y-3">
              <label className="block text-xs font-semibold text-portal-text/80">Newsletter Topic / Clinical Question</label>
              <textarea
                rows={3}
                value={newTopic}
                onChange={(e) => onNewTopicChange(e.target.value)}
                placeholder="e.g., Viscosupplementation vs Steroids for Knee OA, or recovery tips after Meniscus rehab"
                className="w-full bg-portal-surface-alt border border-portal-border/15 text-portal-text placeholder-portal-text/40 text-xs rounded-xl p-3 focus:outline-none focus:border-clinical-teal resize-none"
              />
            </div>

            <label className="flex items-center gap-2.5 cursor-pointer py-1 select-none">
              <input
                type="checkbox"
                checked={includeResearch}
                onChange={(e) => onIncludeResearchChange(e.target.checked)}
                className="w-4 h-4 accent-clinical-teal cursor-pointer"
              />
              <span className="text-xs text-portal-text/90">Perform PubMed Research &amp; Cite Studies</span>
            </label>

            <button
              type="button"
              onClick={onGenerateNewsletter}
              disabled={isGeneratingNewsletter || !newTopic.trim()}
              className={`w-full font-bold py-3 px-4 rounded-xl text-xs flex items-center justify-center gap-2 shadow transition-all ${
                isGeneratingNewsletter || !newTopic.trim()
                  ? "bg-white/10 text-portal-text/40 cursor-not-allowed"
                  : "bg-clinical-teal hover:bg-clinical-teal-hover text-white cursor-pointer"
              }`}
            >
              {isGeneratingNewsletter ? (
                <>
                  <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin inline-block" />
                  Analyzing PubMed & Writing...
                </>
              ) : (
                "✨ Generate Newsletter Draft"
              )}
            </button>
          </PortalCard>

          {/* Topics from today's news, research and patient questions */}
          <TrendingTopicsCard
            isGeneratingNewsletter={isGeneratingNewsletter}
            onNewsletter={onNewsletterFromTopics}
            onOpenArticles={onOpenArticles}
            onOpenSocialPosts={onOpenSocialPosts}
          />

          {/* Suggested Patient Topics */}
          <PortalCard padding="md" className="space-y-3">
            <h3 className="text-xs uppercase font-bold text-portal-accent-text tracking-wider">Suggested Clinic Topics</h3>
            <div className="space-y-2">
              {SUGGESTED_TOPICS.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => onNewTopicChange(t)}
                  className="w-full text-left bg-portal-surface-alt hover:bg-portal-text/5 border border-portal-border/5 hover:border-portal-border/10 text-portal-text/90 text-xs p-2.5 rounded-xl transition-all block cursor-pointer"
                >
                  💡 {t}
                </button>
              ))}
            </div>
          </PortalCard>

          {/* History & Drafts List */}
          <PortalCard padding="md" className="space-y-3">
            <h3 className="text-xs uppercase font-bold text-portal-accent-text tracking-wider">Newsletter History &amp; Drafts</h3>
            {loading ? (
              <div className="text-center text-portal-text/40 text-xs py-8">Loading history...</div>
            ) : editions.length === 0 ? (
              <PortalEmptyState message="No drafts or sent editions." />
            ) : (
              <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
                {editions.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => onSelectForEdit(item)}
                    className={`p-3 border rounded-xl transition-all cursor-pointer text-left ${
                      selectedNewsletter?.id === item.id
                        ? "bg-clinical-teal/10 border-clinical-teal"
                        : "bg-portal-surface-alt border-portal-border/5 hover:border-portal-border/10"
                    }`}
                  >
                    <div className="flex justify-between items-center text-[9px] text-portal-text/50 mb-1.5">
                      <span
                        className={`font-bold px-1.5 py-0.5 rounded uppercase ${
                          item.status === "sent" ? "bg-emerald-500/10 text-emerald-400" : "bg-orange-500/10 text-orange-400"
                        }`}
                      >
                        {item.status === "draft" && item.scheduledFor ? "scheduled" : item.status}
                      </span>
                      <span>{new Date(item.created_at).toLocaleDateString("en-GB", { day: "2-digit", month: "2-digit", year: "numeric" })}</span>
                    </div>
                    <h4 className="font-bold text-portal-text text-xs truncate">{item.subject}</h4>
                    <p className="text-[10px] text-portal-text/60 truncate mt-1">Topic: {item.topic}</p>
                    {item.status === "draft" && item.scheduledFor && (
                      <p className="text-[11px] text-portal-accent-text mt-1">{formatLondonDateTime(item.scheduledFor)}</p>
                    )}
                    {item.status === "draft" && item.source === "claude" && (
                      <p className="text-[11px] text-portal-text/70 mt-1">Placed by Claude</p>
                    )}
                    {item.status === "sent" && (
                      <p className="text-[9px] text-emerald-400 font-mono mt-1">✓ Sent to {item.recipientsCount} patients</p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </PortalCard>

          <DraftKeyCard />
        </div>

        {/* Side-by-Side Live Editor & Preview */}
        <div className="@container min-w-0">
          {selectedNewsletter ? (
            <PortalCard className="space-y-6">
              <div className="flex flex-wrap justify-between items-center gap-3 pb-3 border-b border-portal-border/10">
                <div>
                  <span className="text-[10px] font-bold text-portal-accent-text uppercase tracking-wider block">Editing Newsletter Draft</span>
                  <span className="text-portal-text text-xs font-mono font-bold">{selectedNewsletter.id}</span>
                  {selectedNewsletter.status === "draft" && (
                    <span role="status" className="block text-[11px] text-portal-text/60 mt-1">
                      {scheduledFor ? "Scheduled" : isSaving ? "Saving..." : hasUnsavedEdits ? "Unsaved changes" : "All changes saved"}
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onDeleteNewsletter(selectedNewsletter.id)}
                    className="text-portal-text/60 hover:text-rose-400 text-xs px-3 py-1.5 rounded-lg border border-portal-border/10 hover:border-rose-500/30 transition-all cursor-pointer"
                  >
                    {selectedNewsletter.status === "sent" ? "🗑️ Remove from Website" : "Discard Draft"}
                  </button>
                  {selectedNewsletter.status === "draft" && !scheduledFor && (
                    <button
                      type="button"
                      onClick={onSaveDraft}
                      disabled={!hasUnsavedEdits || isBusy}
                      className="text-portal-text text-xs font-bold px-3 py-1.5 rounded-lg border border-portal-border/20 hover:bg-portal-text/10 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Save Draft
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={onSendTest}
                    disabled={isBusy}
                    title="Emails one copy to your own login address. It does not publish the newsletter."
                    className="text-portal-text text-xs font-bold px-3 py-1.5 rounded-lg border border-portal-border/20 hover:bg-portal-text/10 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isSendingTest ? "Sending test..." : "Send Test to Me"}
                  </button>
                  {/* Kept apart from the test button, so one is not pressed for the other. */}
                  {!scheduledFor && (
                    <button
                      type="button"
                      onClick={() => onShowSendConfirmChange(true)}
                      disabled={isBusy}
                      className="ml-6 disabled:opacity-50 disabled:cursor-not-allowed bg-clinical-teal hover:bg-clinical-teal-hover text-white text-xs font-bold px-4 py-1.5 rounded-lg shadow-md transition-all cursor-pointer"
                    >
                      {selectedNewsletter.status === "draft" ? "Send or schedule..." : "Send again..."}
                    </button>
                  )}
                </div>
              </div>

              {scheduledFor && (
                <div className="flex flex-wrap items-center justify-between gap-3 bg-portal-surface-alt border border-clinical-teal/40 rounded-xl p-4 text-sm text-portal-text">
                  <p>
                    Goes to all subscribers on <strong>{formatLondonDateTime(scheduledFor)}</strong> (UK time). Cancel the schedule to change the
                    text.
                  </p>
                  <button
                    type="button"
                    onClick={() => onSchedule(null)}
                    disabled={isBusy}
                    className="min-h-10 px-4 rounded-lg border border-portal-border/25 text-xs font-bold hover:bg-portal-text/10 cursor-pointer disabled:opacity-50"
                  >
                    {isScheduling ? "Cancelling..." : "Cancel schedule"}
                  </button>
                </div>
              )}
              {selectedNewsletter.status === "draft" && selectedNewsletter.scheduleError && !scheduledFor && (
                <p role="alert" className="text-sm text-amber-300 bg-amber-500/10 border border-amber-500/25 rounded-xl p-4">
                  The scheduled newsletter was not sent. {selectedNewsletter.scheduleError}
                </p>
              )}

              {/* Subject Editor */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-portal-text/80">Email Subject Line</label>
                <input
                  type="text"
                  value={editSubject}
                  onChange={(e) => onUpdateContent(e.target.value, editMarkdown)}
                  disabled={editingDisabled}
                  className="w-full bg-portal-surface-alt border border-portal-border/15 text-portal-text text-xs rounded-xl p-3 focus:outline-none focus:border-clinical-teal"
                />
              </div>

              {/* Markdown / Live HTML Preview Grid */}
              {/* Emails are 600px wide, so the preview column is sized to show them at full width. When there
                  isn't room for that beside the text box, the preview goes underneath instead of shrinking. */}
              <div className="grid grid-cols-1 @6xl:grid-cols-[minmax(0,1fr)_660px] gap-5 pt-2">
                {/* Markdown Text Area */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-3">
                    <span className="block text-xs font-semibold text-portal-text/80">Newsletter Text</span>
                    <button
                      type="button"
                      onClick={() => setShowCode(!showCode)}
                      className="text-xs text-portal-accent-text underline cursor-pointer"
                    >
                      {showCode ? "Hide layout codes" : "Show layout codes"}
                    </button>
                  </div>
                  <div className="h-[60vh] min-h-[400px] @6xl:h-[calc(100vh-8rem)] @6xl:min-h-[600px]">
                    {showCode ? (
                      <textarea
                        aria-label="Newsletter text with layout codes"
                        value={editMarkdown}
                        onChange={(e) => onUpdateContent(editSubject, e.target.value)}
                        disabled={editingDisabled}
                        className="w-full h-full bg-portal-surface-alt border border-portal-border/15 text-portal-text text-sm leading-relaxed font-mono rounded-xl p-4 focus:outline-none focus:border-clinical-teal"
                      />
                    ) : (
                      <NewsletterTextEditor
                        key={selectedNewsletter.id}
                        initialMarkdown={editMarkdown}
                        onChange={(markdown) => onUpdateContent(editSubject, markdown)}
                        disabled={editingDisabled}
                      />
                    )}
                  </div>
                </div>

                {/* Live HTML Inbox Preview */}
                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-portal-text/80">Inbox Preview</label>
                  <div className="w-full h-[calc(100vh-8rem)] min-h-[600px] bg-[#f8fafc] border border-portal-border/10 rounded-xl overflow-y-auto">
                    {htmlPreview ? (
                      <div dangerouslySetInnerHTML={{ __html: htmlPreview }} />
                    ) : (
                      <div className="text-center text-slate-400 text-xs py-20">Preview renders dynamically as you type.</div>
                    )}
                  </div>
                </div>
              </div>
            </PortalCard>
          ) : (
            <div className="h-full min-h-[400px] bg-portal-surface border border-portal-border/10 rounded-2xl p-8 shadow-lg flex flex-col items-center justify-center text-center space-y-3">
              <span className="text-4xl">✉️</span>
              <h3 className="font-bold text-portal-text text-sm">No Newsletter Selected</h3>
              <p className="text-xs text-portal-text/60 max-w-sm">
                Select a newsletter draft from the history list or generate a new one from the generator panel.
              </p>
            </div>
          )}
        </div>
      </div>

      {showSendConfirm && selectedNewsletter && (
        <SendNewsletterModal
          newsletter={selectedNewsletter}
          subject={editSubject}
          subscribers={subscribers}
          topic={selectedSendTopic}
          onTopicChange={onSelectedSendTopicChange}
          patient={selectedSendPatient}
          onPatientChange={onSelectedSendPatientChange}
          isBusy={isBusy}
          onClose={() => onShowSendConfirmChange(false)}
          onSend={onSendNewsletter}
          onSchedule={onSchedule}
        />
      )}
    </div>
  );
}
