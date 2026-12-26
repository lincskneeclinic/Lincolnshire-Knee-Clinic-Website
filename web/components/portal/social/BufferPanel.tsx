"use client";

import React, { useCallback, useEffect, useState } from "react";
import type { QueuedPost } from "@/lib/buffer";
import type { SocialOnlyPost } from "@/lib/socialOnlyPosts";
import {
  BufferService,
  SocialPlatformKey,
  checkCaption,
  claimProblems,
  postWords,
  formatLondon,
  isoToLondonInput,
  londonToIso,
  nextFreeSlot,
} from "@/lib/socialRules";

export interface Queue {
  state: "loading" | "ready" | "not-connected" | "error";
  posts: QueuedPost[];
  limit: number;
  error?: string;
  reload: () => void;
}

export function useBufferQueue(): Queue {
  const [queue, setQueue] = useState<Omit<Queue, "reload">>({ state: "loading", posts: [], limit: 10 });
  const load = useCallback(async (fresh: boolean) => {
    try {
      const res = await fetch(`/api/portal/social-only/buffer${fresh ? "?fresh=1" : ""}`);
      const data = await res.json();
      if (!data.success) throw new Error(data.error);
      setQueue({ state: data.connected ? "ready" : "not-connected", posts: data.posts, limit: data.limit || 10 });
    } catch (err: any) {
      setQueue({ state: "error", posts: [], limit: 10, error: err?.message || "Buffer could not be reached." });
    }
  }, []);
  useEffect(() => {
    load(false);
  }, [load]);
  const reload = useCallback(() => load(true), [load]);
  return { ...queue, reload };
}

const SERVICE_NAMES: Record<string, string> = { facebook: "Facebook", instagram: "Instagram", linkedin: "LinkedIn" };
const button = "text-xs px-3 py-1.5 rounded-lg cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed";

/** Everything waiting to go out, however it was put into Buffer. */
export function BufferCalendar({ queue }: { queue: Queue }) {
  const [open, setOpen] = useState(false);
  if (queue.state === "loading") return <p className="text-[11px] text-portal-text/50">Checking Buffer…</p>;
  if (queue.state === "not-connected") {
    return (
      <p className="text-[11px] text-portal-text/70 bg-portal-surface-alt border border-portal-border/10 rounded-xl px-3 py-2.5">
        Buffer is not connected to the website yet, so posts can&apos;t be scheduled from here. It needs a Buffer API key
        saved on the web host as <code>BUFFER_API_KEY</code>.
      </p>
    );
  }
  if (queue.state === "error") {
    return (
      <p className="text-[11px] text-status-error bg-status-error/10 border border-status-error/20 rounded-xl px-3 py-2.5">
        {queue.error}{" "}
        <button onClick={queue.reload} className="underline cursor-pointer">
          Try again
        </button>
      </p>
    );
  }
  const shown = open ? queue.posts : queue.posts.slice(0, 4);
  const counts = Object.keys(SERVICE_NAMES)
    .map((s) => `${SERVICE_NAMES[s]} ${queue.posts.filter((p) => p.service === s).length}/${queue.limit}`)
    .join(" · ");
  return (
    <div className="bg-portal-surface-alt border border-portal-border/10 rounded-xl p-3 space-y-2">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <h4 className="text-xs font-bold text-portal-text">Waiting in Buffer</h4>
        <span className="text-[10px] text-portal-text/50">
          {counts}{" "}
          <button onClick={queue.reload} className="underline cursor-pointer ml-2">
            Refresh
          </button>
        </span>
      </div>
      {queue.posts.length === 0 && <p className="text-[11px] text-portal-text/60">Nothing is scheduled.</p>}
      <ul className="space-y-1.5">
        {shown.map((p) => (
          <li key={p.id} className="flex items-center gap-2.5">
            {p.thumbnail ? (
              <img src={p.thumbnail} alt="" className="w-9 h-9 rounded object-cover shrink-0" />
            ) : (
              <span className="w-9 h-9 rounded bg-portal-surface shrink-0" />
            )}
            <div className="min-w-0">
              <div className="text-[10px] text-portal-text/60">
                {p.dueAt ? formatLondon(p.dueAt) : "No date"} · {SERVICE_NAMES[p.service] || p.service}
                {p.pictures > 1 ? ` · ${p.pictures} pictures` : ""}
                {p.status === "error" && <span className="text-status-error font-bold"> · Failed, check in Buffer</span>}
              </div>
              <div className="text-[11px] text-portal-text truncate">{p.text.split("\n")[0] || "(story, no caption)"}</div>
            </div>
          </li>
        ))}
      </ul>
      {queue.posts.length > 4 && (
        <button onClick={() => setOpen(!open)} className="text-[11px] text-portal-accent-text underline cursor-pointer">
          {open ? "Show fewer" : `Show all ${queue.posts.length}`}
        </button>
      )}
    </div>
  );
}

/** The Schedule to Buffer controls under one post. */
export function ScheduleBox({
  post,
  platform,
  service,
  queue,
  onScheduled,
}: {
  post: SocialOnlyPost;
  platform: SocialPlatformKey;
  service: BufferService;
  queue: Queue;
  onScheduled: (post: SocialOnlyPost) => void;
}) {
  const [when, setWhen] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const content = post[platform];
  const name = SERVICE_NAMES[service];
  if (!content || post.archived || queue.state !== "ready") return null;

  const earlier = post.buffer?.[`${platform}:${service}`];
  const waiting = earlier && queue.posts.some((p) => p.id === earlier.postId);
  const sent = earlier && !waiting && new Date(earlier.dueAt).getTime() < Date.now();
  if (earlier && (waiting || sent)) {
    return (
      <p className="text-[11px] text-portal-accent-text font-semibold">
        {sent ? `Went to ${name}` : `Waiting in Buffer for ${name}`}: {formatLondon(earlier.dueAt)}
        {!sent && <span className="block font-normal text-portal-text/60">To change or remove it, use Buffer.</span>}
      </p>
    );
  }

  const inService = queue.posts.filter((p) => p.service === service);
  const suggested = isoToLondonInput(nextFreeSlot(service, inService.flatMap((p) => (p.dueAt ? [p.dueAt] : []))));
  const caption = platform === "instagramStory" ? "" : content.caption;
  const issues = platform === "instagramStory" ? [] : checkCaption(service === "facebook" ? "facebook" : platform, caption);
  const needs =
    content.status !== "approved"
      ? "Approve the post to schedule it."
      : platform === "instagramCarousel"
        ? post.instagramCarousel!.slides.some((s) => !s.imageUrl)
          ? "Every slide needs a picture."
          : post.instagramCarousel!.slides.some((s, i) => {
                const made = post.pictureSources?.[`slide-${i}:made`];
                return made && made !== s.imageUrl;
              })
            ? "A photo has changed. Make all slides again first."
            : null
        : platform === "instagramReel"
          ? post.instagramReel!.videoUrl
            ? null
            : "Attach the video."
          : (post[platform] as { imageUrl?: string }).imageUrl
            ? null
            : "Add a picture.";
  const full = inService.length >= queue.limit ? `Buffer's free plan is full for ${name} (${queue.limit} waiting).` : null;
  const problems = claimProblems(postWords(platform, content));
  const stop = (problems.length ? `Edit the words before scheduling. ${problems.join(" ")}` : null) || needs || full || issues.find((i) => i.blocks)?.text || null;

  const schedule = async () => {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/portal/social-only/buffer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ postId: post.id, platform, service, dueAt: londonToIso(when || suggested) }),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error);
      onScheduled(data.post);
      queue.reload();
    } catch (err: any) {
      setError(err?.message || "It could not be scheduled.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-1.5">
      {issues.map((i) => (
        <p key={i.text} className={`text-[10px] ${i.blocks ? "text-status-error" : "text-amber-500"}`}>
          {i.text}
        </p>
      ))}
      <div className="flex items-center gap-2 flex-wrap">
        <input
          type="datetime-local"
          aria-label={`Date and time for ${name}, UK time`}
          value={when || suggested}
          onChange={(e) => setWhen(e.target.value)}
          className="bg-portal-surface border border-portal-border/20 text-portal-text text-[11px] rounded-lg px-2 py-1.5"
        />
        <button onClick={schedule} disabled={busy || !!stop} className={`${button} bg-clinical-teal hover:bg-clinical-teal-hover text-white`}>
          {busy ? "Scheduling…" : `Schedule to ${name}`}
        </button>
      </div>
      <p className="text-[10px] text-portal-text/50">{stop || "UK time. The suggested time is the next free usual slot."}</p>
      {error && <p className="text-[10px] text-status-error">{error}</p>}
    </div>
  );
}
