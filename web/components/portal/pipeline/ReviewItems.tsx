"use client";

import React, { useState } from "react";
import type { NoteOption } from "@/lib/blogWriterAgent";
import { wordingWarnings, type ReviewItem } from "@/lib/reviewNotes";

interface Props {
  items: ReviewItem[];
  busy: boolean;
  onSuggest: (item: ReviewItem) => Promise<NoteOption[]>;
  onApply: (item: ReviewItem, wording: string, rewrite: boolean) => Promise<void>;
}

/** The writer's notes, each with choices to tick. */
export function ReviewItems({ items, busy, onSuggest, onApply }: Props) {
  return (
    <div className="bg-portal-surface-alt border border-amber-500/50 p-4 rounded-xl shadow-md space-y-4 text-xs text-portal-text/80">
      <p className="uppercase tracking-wider text-amber-400/90">
        {items.length} {items.length === 1 ? "point" : "points"} to check
      </p>
      <p className="text-[11px] text-portal-text/60">
        Tick one choice for each. The article cannot be approved or published until all are done.
      </p>
      {items.map((item, index) => (
        <Item
          // Stays the same when an earlier point is dealt with, so fetched choices are kept.
          key={`${item.paragraph}|${item.raw}|${items.slice(0, index).filter((i) => i.raw === item.raw).length}`}
          number={index + 1}
          item={item}
          busy={busy}
          onSuggest={onSuggest}
          onApply={onApply}
        />
      ))}
    </div>
  );
}

function Item({ number, item, busy, onSuggest, onApply }: Omit<Props, "items"> & { number: number; item: ReviewItem }) {
  const [options, setOptions] = useState<NoteOption[]>([]);
  const [choice, setChoice] = useState<number | "own" | "keep" | null>(null);
  const [own, setOwn] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const suggest = async () => {
    setLoading(true);
    setError("");
    try {
      setOptions(await onSuggest(item));
      setChoice(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not suggest wording.");
    } finally {
      setLoading(false);
    }
  };

  const picked = typeof choice === "number" ? options[choice] : undefined;
  const ready = choice === "keep" || !!picked || (choice === "own" && !!own.trim());

  const apply = () => {
    if (picked) return onApply(item, picked.text, picked.rewrite);
    return onApply(item, choice === "own" ? own : "", false);
  };

  const row = (value: number | "own" | "keep", children: React.ReactNode) => (
    <label
      className={`flex gap-2.5 items-start border rounded-lg p-2.5 cursor-pointer ${
        choice === value ? "border-clinical-teal bg-clinical-teal/10" : "border-portal-border/15"
      }`}
    >
      <input
        type="radio"
        checked={choice === value}
        onChange={() => setChoice(value)}
        className="mt-0.5 shrink-0 accent-[#00b4c8]"
      />
      <span className="min-w-0 flex-1 space-y-1">{children}</span>
    </label>
  );

  return (
    <div className="border-t border-portal-border/10 pt-3 space-y-2">
      <p className="font-semibold text-portal-text">
        {number}. {item.note || "The writer marked this without giving a reason."}
      </p>
      {item.paragraph && (
        <p className="text-portal-text/60 border-l-2 border-amber-500/40 pl-2.5">
          <span className="block text-[10px] uppercase tracking-wider">The paragraph above the note</span>
          {item.paragraph}
        </p>
      )}

      {options.length === 0 && (
        <button
          type="button"
          onClick={suggest}
          disabled={loading}
          className="border border-clinical-teal text-portal-accent-text hover:bg-clinical-teal/10 rounded-lg px-3 py-1.5 font-semibold cursor-pointer disabled:opacity-60"
        >
          {loading ? "Writing choices…" : "Suggest wording"}
        </button>
      )}
      {error && <p className="text-status-error">{error}</p>}

      {options.map((option, i) => {
        const warnings = wordingWarnings({ body: option.text });
        return (
          <React.Fragment key={i}>
            {row(
              i,
              <>
                <span className="block font-semibold text-portal-text">{option.title}</span>
                <span className="block text-[10px] uppercase tracking-wider text-portal-accent-text">
                  {option.rewrite ? "Replaces the paragraph above" : "Added after the paragraph"}
                </span>
                <span className="block">{option.text}</span>
                {warnings.map((w) => (
                  <span key={w.problem} className="block text-amber-300">
                    {w.problem}
                  </span>
                ))}
              </>
            )}
          </React.Fragment>
        );
      })}

      {row(
        "own",
        <>
          <span className="block font-semibold text-portal-text">Add my own words</span>
          {choice === "own" && (
            <textarea
              value={own}
              onChange={(e) => setOwn(e.target.value)}
              rows={3}
              placeholder="Type exactly what should appear here"
              className="w-full bg-portal-surface border border-portal-border/20 rounded-lg p-2 text-portal-text focus:border-clinical-teal focus:outline-none"
            />
          )}
        </>
      )}
      {row("keep", <span className="block font-semibold text-portal-text">Leave the text as it is and remove the note</span>)}

      {ready && (
        <button
          type="button"
          onClick={apply}
          disabled={busy}
          className="bg-clinical-teal hover:bg-clinical-teal-hover text-white rounded-lg px-4 py-2 font-semibold cursor-pointer disabled:opacity-60"
        >
          {busy ? "Saving…" : "Use this"}
        </button>
      )}
    </div>
  );
}
