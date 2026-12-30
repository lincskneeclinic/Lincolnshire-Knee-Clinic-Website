"use client";

import React, { useState } from "react";
import type { SocialOnlyPost } from "@/lib/socialOnlyPosts";
import { BufferService, CLOSING_SLIDE, isClinicDesign, SocialPlatformKey } from "@/lib/socialRules";
import { useToast } from "@/components/portal/DashboardFeedback";
import { ClinicPictureModal, PictureDraft } from "./ClinicPictureModal";
import { firstPhotos, PhotoSuggestions } from "./PhotoSuggestions";
import { Queue, ScheduleBox } from "./BufferPanel";
import { renderClinicPicture, uploadCanvas, LogoCorner } from "./clinicTemplate";
import { POST_TYPES } from "@/lib/postTypes";

type Slide = NonNullable<SocialOnlyPost["instagramCarousel"]>["slides"][number];

/** Saves a generated photo on the post, then replaces it with the clinic design made from it. */
export async function attachInClinicDesign(
  post: SocialOnlyPost,
  platform: "instagram" | "facebook" | "linkedin" | "instagramStory",
  photoUrl: string,
  onPostChanged: (post: SocialOnlyPost) => void
) {
  const save = async (body: Record<string, unknown>) => {
    const res = await fetch(`/api/portal/social-only/${post.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    if (!data.success) throw new Error(data.error || "Failed to save.");
    onPostChanged(data.post);
  };
  // The plain photo is saved first, so it is kept if the design cannot be drawn.
  await save({ platform, imageUrl: photoUrl });
  const story = platform === "instagramStory";
  const content = post[platform];
  const canvas = await renderClinicPicture({
    kind: story ? "story" : "cover",
    title: story ? content?.caption || post.topic : post[platform as "instagram"].pictureTitle || post.topic,
    text: story ? undefined : post[platform as "instagram"].pictureText,
    photoUrl,
    category: post.category,
  });
  const pictureUrl = await uploadCanvas(canvas, `clinic-${platform}`);
  await save({ platform, imageUrl: pictureUrl });
  await save({ action: "pictureSources", pictureSources: { [platform]: photoUrl, [`${platform}:made`]: pictureUrl, [`${platform}:label`]: post.category || "" } });
}

/** The clinic picture button and the Buffer controls shown under each post. */
export function PostTools({
  post,
  platform,
  queue,
  onPostChanged,
}: {
  post: SocialOnlyPost;
  platform: SocialPlatformKey;
  queue: Queue;
  onPostChanged: (post: SocialOnlyPost) => void;
}) {
  const toast = useToast();
  const [draft, setDraft] = useState<PictureDraft | null>(null);
  const [progress, setProgress] = useState<string | null>(null);
  const [slideCorner, setSlideCorner] = useState<LogoCorner>("auto");
  const isCarousel = platform === "instagramCarousel";
  const isReel = platform === "instagramReel";
  const slides = post.instagramCarousel?.slides || [];
  const services: BufferService[] =
    isCarousel || isReel ? ["instagram", "facebook"] : [platform === "instagramStory" ? "instagram" : (platform as BufferService)];

  const save = async (body: Record<string, unknown>) => {
    const res = await fetch(`/api/portal/social-only/${post.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    if (!data.success) throw new Error(data.error || "Failed to save.");
    onPostChanged(data.post);
  };

  // The plain photo to design with. A picture attached since the last design is a
  // new photo; otherwise go back to the photo the design was made from.
  const photoFor = (key: string, current?: string) => {
    const made = post.pictureSources?.[`${key}:made`];
    return current && current !== made ? current : post.pictureSources?.[key] || current;
  };

  const openSingle = () => {
    if (isCarousel || isReel) return;
    const content = post[platform];
    const story = platform === "instagramStory";
    setDraft({
      key: platform,
      wanted: content?.imagePromptSuggestion || post.topic,
      topic: post.topic,
      kind: story ? "story" : "cover",
      title: story ? content?.caption || post.topic : content?.pictureTitle || post.topic,
      text: story ? undefined : content?.pictureText,
      photoUrl: photoFor(platform, content?.imageUrl),
      category: post.category,
    });
  };

  const feed = platform === "instagram" || platform === "facebook" || platform === "linkedin" ? platform : null;

  // One picture for Instagram, Facebook and LinkedIn. Only the picture changes, so edited captions stay.
  const shareWithOthers = async () => {
    if (!feed) return;
    const content = post[feed];
    let pictureUrl = content?.imageUrl;
    if (!pictureUrl) return;
    const made = post.pictureSources?.[`${feed}:made`] === pictureUrl;
    // Saved clinic designs are recognised by their file name too, for example after "Download Image" and "Change Image".
    const designed = made || isClinicDesign(pictureUrl);
    let photoUrl = made ? post.pictureSources?.[feed] : undefined;
    const label = designed ? post.pictureSources?.[`${feed}:label`] || "" : post.category || "";
    setProgress("Adding the picture…");
    try {
      if (!designed) {
        photoUrl = pictureUrl;
        const canvas = await renderClinicPicture({ kind: "cover", title: content.pictureTitle || post.topic, text: content.pictureText, photoUrl, category: post.category });
        pictureUrl = await uploadCanvas(canvas, `clinic-${feed}`);
      }
      const sources: Record<string, string> = {};
      for (const key of ["instagram", "facebook", "linkedin"] as const) {
        if (post[key]?.imageUrl !== pictureUrl) await save({ platform: key, imageUrl: pictureUrl });
        if (photoUrl) Object.assign(sources, { [key]: photoUrl, [`${key}:made`]: pictureUrl, [`${key}:label`]: label });
      }
      if (photoUrl) await save({ action: "pictureSources", pictureSources: sources });
      toast.success("Instagram, Facebook and LinkedIn now use this picture.");
    } catch (err: any) {
      toast.error(err?.message || "The picture could not be added to the other posts.");
    } finally {
      setProgress(null);
    }
  };

  const single = platform === "instagramCarousel" || platform === "instagramReel" ? null : platform;
  const updateWords = async () => {
    const photo = single && post.pictureSources?.[single];
    if (!single || !photo) return;
    setProgress("Making the picture…");
    try {
      await attachInClinicDesign(post, single, photo, onPostChanged);
      toast.success("Picture made again. Check the words on it.");
    } catch (err: any) {
      toast.error(err?.message || "The picture could not be made.");
    } finally {
      setProgress(null);
    }
  };

  // The slides that need a photo: all but the closing summary.
  const photoSlides = slides.filter((s) => s.imagePromptSuggestion !== CLOSING_SLIDE);
  const setSlidePhotos = (photos: Record<number, string>) =>
    save({ platform, slides: slides.map((s, i) => (photos[i] ? { ...s, imageUrl: photos[i] } : s)) });

  const fillSlides = async () => {
    const empty = photoSlides.map((s, i) => ({ s, i })).filter(({ s, i }) => !photoFor(`slide-${i}`, s.imageUrl));
    setProgress("Finding photos…");
    try {
      const urls = await firstPhotos(empty.map(({ s }) => s.imagePromptSuggestion || s.text), post.topic);
      await setSlidePhotos(Object.fromEntries(empty.map(({ i }, n) => [i, urls[n]])));
      toast.success("Photos added. Check each one, and change any that don't fit.");
    } catch (err: any) {
      toast.error(err?.message || "Photos could not be added.");
    } finally {
      setProgress(null);
    }
  };

  // Cover, numbered points and a closing summary, all from the slide texts.
  const makeSlides = async () => {
    const content = slides.filter((s) => s.imagePromptSuggestion !== CLOSING_SLIDE);
    const missing = content.findIndex((s, i) => !photoFor(`slide-${i}`, s.imageUrl));
    if (missing >= 0) {
      toast.error(`Add a photo to slide ${missing + 1} first, then make the slides.`);
      return;
    }
    const total = content.length + 1;
    const made: Slide[] = [];
    const sources: Record<string, string> = {};
    try {
      for (const [i, slide] of content.entries()) {
        setProgress(`Making slide ${i + 1} of ${total}…`);
        const photoUrl = photoFor(`slide-${i}`, slide.imageUrl)!;
        sources[`slide-${i}`] = photoUrl;
        const canvas = await renderClinicPicture(
          i === 0
            ? { kind: "cover", title: slide.text, text: slide.body || "Swipe to read.", photoUrl, page: `1 of ${total}`, logoCorner: slideCorner, category: post.category }
            : { kind: "point", title: slide.text, text: slide.body, number: i, photoUrl, page: `${i + 1} of ${total}`, logoCorner: slideCorner }
        );
        const imageUrl = await uploadCanvas(canvas, `clinic-slide-${i + 1}`);
        sources[`slide-${i}:made`] = imageUrl;
        if (i === 0) sources["slide-0:label"] = post.category || "";
        made.push({ ...slide, imageUrl });
      }
      setProgress(`Making slide ${total} of ${total}…`);
      const written = slides.find((s) => s.imagePromptSuggestion === CLOSING_SLIDE);
      const last = {
        title: written?.text || "Save this for later",
        body: written?.body || "Know someone who would find this useful? Send them this post.",
      };
      const recap = content.slice(1).map((s, i) => `${i + 1}. ${s.text}`).join("\n");
      const closing = await renderClinicPicture({
        kind: "closing",
        title: last.title,
        text: recap ? `${recap}\n\n${last.body}` : last.body,
        page: `${total} of ${total}`,
        logoCorner: slideCorner,
      });
      made.push({
        slideNumber: total,
        text: last.title,
        body: last.body,
        imagePromptSuggestion: CLOSING_SLIDE,
        imageUrl: await uploadCanvas(closing, `clinic-slide-${total}`),
      });
      await save({ platform, slides: made });
      await save({ action: "pictureSources", pictureSources: sources });
      toast.success("Slides made. Look through them before approving.");
    } catch (err: any) {
      toast.error(err?.message || "The slides could not be made.");
    } finally {
      setProgress(null);
    }
  };


  // True when a picture made here carries a different label from the one now chosen.
  const labelOutOfDate = (key: string, current?: string) =>
    !!current && post.pictureSources?.[`${key}:made`] === current && (post.pictureSources?.[`${key}:label`] || "") !== (post.category || "");

  return (
    <div className="mt-2 bg-portal-surface-alt border border-portal-border/10 rounded-xl p-3 space-y-2 text-left">
      {!post.archived && (
        <label className="block text-[10px] text-portal-text/60">
          Category label (for all of this topic&apos;s posts)
          <select
            value={post.category || ""}
            onChange={(e) => save({ action: "category", category: e.target.value }).catch((err) => toast.error(err.message))}
            disabled={!!progress}
            className="mt-1 w-full bg-portal-surface border border-portal-border/20 text-portal-text text-[11px] rounded-lg px-2 py-1.5"
          >
            <option value="">No label yet</option>
            {POST_TYPES.map((type) => (
              <option key={type.value} value={type.value}>
                {type.label}
              </option>
            ))}
          </select>
        </label>
      )}
      {!post.archived && single && labelOutOfDate(single, post[single]?.imageUrl) && (
        <p className="text-[11px] text-amber-300">
          The label on this picture is out of date.{" "}
          <button onClick={updateWords} disabled={!!progress} className="underline font-semibold cursor-pointer disabled:opacity-50">
            {progress || "Make the picture again"}
          </button>
        </p>
      )}
      {!post.archived && isCarousel && labelOutOfDate("slide-0", slides[0]?.imageUrl) && (
        <p className="text-[11px] text-amber-300">The label on the first slide is out of date. Make all slides again.</p>
      )}
      {!post.archived && !isReel && !isCarousel && (
        <button onClick={openSingle} className="text-xs font-semibold text-portal-accent-text underline cursor-pointer">
          Make clinic picture
        </button>
      )}
      {!post.archived && single && post[single]?.pictureStale && isClinicDesign(post[single]?.imageUrl) && (
        <p className="text-[11px] text-amber-300">
          The text has changed since this picture was made. Check the words on the picture.{" "}
          {post.pictureSources?.[`${single}:made`] === post[single]?.imageUrl && (
            <button onClick={updateWords} disabled={!!progress} className="underline font-semibold cursor-pointer disabled:opacity-50">
              {progress || "Make the picture again"}
            </button>
          )}
        </p>
      )}
      {!post.archived && feed && post[feed]?.imageUrl && (
        <button onClick={shareWithOthers} disabled={!!progress} className="block text-xs font-semibold text-portal-accent-text underline cursor-pointer disabled:opacity-50">
          {progress || "Use this picture on all three posts"}
        </button>
      )}
      {!post.archived && isCarousel && photoSlides.length > 0 && (
        <div className="space-y-2 border-b border-portal-border/10 pb-2">
          <p className="text-[11px] font-bold text-portal-text">Photos for the slides</p>
          {photoSlides.some((s, i) => !photoFor(`slide-${i}`, s.imageUrl)) && (
            <button onClick={fillSlides} disabled={!!progress} className="text-xs font-semibold text-portal-accent-text underline cursor-pointer disabled:opacity-50">
              Add a suggested photo to every empty slide
            </button>
          )}
          {photoSlides.map((s, i) => {
            const photo = photoFor(`slide-${i}`, s.imageUrl);
            return (
              <div key={i} className="flex gap-2 items-start">
                {photo ? (
                  <img src={photo} alt="" className="w-10 h-10 rounded object-cover shrink-0" />
                ) : (
                  <span className="w-10 h-10 rounded bg-portal-surface shrink-0" />
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-[11px] text-portal-text truncate">
                    {i + 1}. {s.text}
                  </p>
                  <PhotoSuggestions description={s.imagePromptSuggestion || s.text} topic={post.topic} onChosen={(url) => setSlidePhotos({ [i]: url })} />
                </div>
              </div>
            );
          })}
        </div>
      )}
      {!post.archived && isCarousel && slides.length > 0 && (
        <label className="block text-[10px] text-portal-text/60">
          Logo position on the slides
          <select value={slideCorner} onChange={(e) => setSlideCorner(e.target.value as LogoCorner)} className="mt-1 w-full bg-portal-surface border border-portal-border/20 text-portal-text text-[11px] rounded-lg px-2 py-1.5">
            <option value="auto">Automatic (top left if it reads well)</option>
            <option value="left">Top left</option>
            <option value="right">Top right</option>
          </select>
        </label>
      )}
      {!post.archived && isCarousel && slides.length > 0 && (
        <button onClick={makeSlides} disabled={!!progress} className="text-xs font-semibold text-portal-accent-text underline cursor-pointer disabled:opacity-50">
          {progress || "Make all slides in the clinic design"}
        </button>
      )}
      {!post.archived && (isCarousel || isReel) && (
        <label className="block text-[10px] text-portal-text/60">
          Caption that goes with it
          <textarea
            key={(isReel ? post.instagramReel?.caption : post.instagramCarousel?.caption) || ""}
            defaultValue={(isReel ? post.instagramReel?.caption : post.instagramCarousel?.caption) || ""}
            rows={4}
            onBlur={(e) => {
              const current = (isReel ? post.instagramReel?.caption : post.instagramCarousel?.caption) || "";
              if (e.target.value !== current) save({ platform, caption: e.target.value }).catch((err) => toast.error(err.message));
            }}
            className="mt-1 w-full bg-portal-surface border border-portal-border/20 text-portal-text text-[11px] rounded-lg px-2 py-1.5"
          />
        </label>
      )}
      {services.map((service) => (
        <ScheduleBox key={service} post={post} platform={platform} service={service} queue={queue} onScheduled={onPostChanged} />
      ))}
      {draft && (
        <ClinicPictureModal
          draft={draft}
          onClose={() => setDraft(null)}
          onUse={async (pictureUrl, photoUrl, words) => {
            // The words on the picture are kept, so they are checked with the rest of the post.
            const wordsToKeep = ["instagram", "facebook", "linkedin"].includes(draft.key)
              ? { pictureTitle: words.title, pictureText: words.text || "" }
              : {};
            await save({ platform: draft.key, imageUrl: pictureUrl, ...wordsToKeep });
            if (photoUrl) {
              await save({
                action: "pictureSources",
                pictureSources: { [draft.key]: photoUrl, [`${draft.key}:made`]: pictureUrl, [`${draft.key}:label`]: draft.category || "" },
              });
            }
          }}
        />
      )}
    </div>
  );
}
