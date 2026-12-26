"use client";

import React, { useState } from "react";
import type { SuggestedPhoto } from "@/lib/stockPhotos";

async function search(params: Record<string, string>) {
  const res = await fetch(`/api/portal/social-only/photos?${new URLSearchParams(params)}`);
  const data = await res.json();
  if (!data.success) throw new Error(data.error || "Photo search failed.");
  if (!data.connected) {
    throw new Error("Photo suggestions are not switched on yet. They need a free Pexels key saved on the web host as PEXELS_API_KEY.");
  }
  return data as { words: string; photos: SuggestedPhoto[] };
}

async function keep(id: number): Promise<string> {
  const res = await fetch("/api/portal/social-only/photos", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id }),
  });
  const data = await res.json();
  if (!data.success) throw new Error(data.error || "The photo could not be saved.");
  return data.url;
}

/** Puts the first unused suggestion on each description, never the same photo twice. */
export async function firstPhotos(descriptions: string[], topic: string): Promise<string[]> {
  const urls: string[] = [];
  for (const description of descriptions) {
    // Kept photos leave the suggestions, so each search offers a new one.
    const { photos } = await search({ description, topic });
    if (!photos.length) throw new Error(`No unused photo found for "${description}". Choose that one by hand.`);
    urls.push(await keep(photos[0].id));
  }
  return urls;
}

/** "Suggest photos" button with up to eight choices. */
export function PhotoSuggestions({
  description,
  topic,
  onChosen,
}: {
  description: string;
  topic: string;
  onChosen: (url: string) => void | Promise<void>;
}) {
  const [photos, setPhotos] = useState<SuggestedPhoto[] | null>(null);
  const [words, setWords] = useState("");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  const run = async (work: () => Promise<void>) => {
    setBusy(true);
    setProblem(null);
    try {
      await work();
    } catch (err: any) {
      setProblem(err?.message || "Something went wrong.");
    } finally {
      setBusy(false);
    }
  };

  const find = (params: Record<string, string>) =>
    run(async () => {
      const data = await search(params);
      setWords(data.words);
      setPhotos(data.photos);
    });

  return (
    <div className="space-y-1.5">
      {photos === null ? (
        <button type="button" disabled={busy} onClick={() => find({ description, topic })} className="text-xs font-semibold text-portal-accent-text underline cursor-pointer disabled:opacity-50">
          {busy ? "Looking…" : "Suggest photos"}
        </button>
      ) : (
        <>
          <div className="flex gap-1.5">
            <input
              aria-label="Photo search words"
              value={words}
              onChange={(e) => setWords(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  find({ words });
                }
              }}
              className="flex-1 min-w-0 bg-portal-surface border border-portal-border/20 text-portal-text text-[11px] rounded-lg px-2 py-1.5"
            />
            <button type="button" disabled={busy || !words.trim()} onClick={() => find({ words })} className="text-[11px] text-portal-accent-text underline cursor-pointer disabled:opacity-50">
              Search
            </button>
          </div>
          {photos.length === 0 && <p className="text-[10px] text-portal-text/60">Nothing new found. Try other words.</p>}
          <div className="grid grid-cols-4 gap-1.5">
            {photos.map((p) => (
              <button
                key={p.id}
                type="button"
                disabled={busy}
                title={`${p.alt} (photo by ${p.photographer})`}
                onClick={() =>
                  run(async () => {
                    await onChosen(await keep(p.id));
                    setPhotos(null);
                  })
                }
                className="aspect-square overflow-hidden rounded-lg border border-portal-border/20 cursor-pointer disabled:opacity-50"
              >
                <img src={p.thumbnail} alt={p.alt} className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
          <p className="text-[10px] text-portal-text/50">
            Pick one that looks natural and fits the age.{" "}
            <a href="https://www.pexels.com" target="_blank" rel="noreferrer" className="underline">
              Photos provided by Pexels
            </a>
          </p>
        </>
      )}
      {busy && photos !== null && <p className="text-[10px] text-portal-text/60">Working…</p>}
      {problem && <p className="text-[10px] text-status-error">{problem}</p>}
    </div>
  );
}
