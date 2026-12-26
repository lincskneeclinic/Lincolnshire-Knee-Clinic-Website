"use client";

import React, { useEffect, useRef, useState } from "react";
import { PortalModal } from "@/components/portal/ui";
import { useToast } from "@/components/portal/DashboardFeedback";
import { PhotoSuggestions } from "./PhotoSuggestions";
import { renderClinicPicture, uploadCanvas, uploadPhoto, LogoCorner, TemplateInput, TemplateKind } from "./clinicTemplate";

export interface PictureDraft extends TemplateInput {
  /** What the photo should show, and the post's subject, for suggestions. */
  wanted: string;
  topic: string;
  /** Where to remember the plain photo, so the design can be redone later. */
  key: string;
}

const KIND_LABELS: Record<TemplateKind, string> = {
  cover: "Photo and headline",
  point: "Numbered point",
  closing: "Closing summary",
  story: "Story",
};

const field =
  "w-full bg-portal-surface-alt border border-portal-border/20 text-portal-text text-xs rounded-lg px-3 py-2 focus:border-clinical-teal focus:outline-none";

export function ClinicPictureModal({
  draft,
  onClose,
  onUse,
}: {
  draft: PictureDraft;
  onClose: () => void;
  onUse: (pictureUrl: string, photoUrl: string | undefined, words: { title: string; text?: string }) => Promise<void>;
}) {
  const toast = useToast();
  const [input, setInput] = useState<PictureDraft>(draft);
  const [preview, setPreview] = useState<string | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const set = (patch: Partial<PictureDraft>) => setInput((current) => ({ ...current, ...patch }));

  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        const canvas = await renderClinicPicture(input);
        if (cancelled) return;
        canvasRef.current = canvas;
        setPreview(canvas.toDataURL("image/jpeg", 0.8));
        setProblem(null);
      } catch (err: any) {
        if (cancelled) return;
        canvasRef.current = null;
        setPreview(null);
        setProblem(err?.message || "The picture could not be drawn.");
      }
    }, 250);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [input]);

  const choosePhoto = async (file: File) => {
    setBusy(true);
    try {
      set({ photoUrl: await uploadPhoto(file) });
    } catch (err: any) {
      toast.error(err?.message || "Upload failed.");
    } finally {
      setBusy(false);
    }
  };

  const use = async () => {
    if (!canvasRef.current) return;
    setBusy(true);
    try {
      const url = await uploadCanvas(canvasRef.current, `clinic-${input.kind}`);
      await onUse(url, input.photoUrl, { title: input.title, text: input.text });
      onClose();
    } catch (err: any) {
      toast.error(err?.message || "The picture could not be saved.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <PortalModal
      isOpen
      onClose={() => !busy && onClose()}
      title={<span>Clinic picture</span>}
      footer={
        <>
          <button type="button" onClick={onClose} disabled={busy} className="text-xs text-portal-text/70 px-3 py-2 cursor-pointer disabled:opacity-50">
            Cancel
          </button>
          <button
            type="button"
            onClick={use}
            disabled={busy || !preview}
            className="bg-clinical-teal hover:bg-clinical-teal-hover text-white text-xs px-4 py-2 rounded-xl cursor-pointer disabled:opacity-50"
          >
            {busy ? "Saving…" : "Use this picture"}
          </button>
        </>
      }
    >
      <div className="space-y-3 text-left">
        {input.kind !== "story" && (
          <label className="block text-[10px] text-portal-text/60">
            Design
            <select value={input.kind} onChange={(e) => set({ kind: e.target.value as TemplateKind })} className={field}>
              {(["cover", "point", "closing"] as TemplateKind[]).map((k) => (
                <option key={k} value={k}>
                  {KIND_LABELS[k]}
                </option>
              ))}
            </select>
          </label>
        )}
        <label className="block text-[10px] text-portal-text/60">
          Headline
          <input value={input.title} onChange={(e) => set({ title: e.target.value })} className={field} />
        </label>
        <label className="block text-[10px] text-portal-text/60">
          Smaller text (optional)
          <textarea value={input.text || ""} onChange={(e) => set({ text: e.target.value })} rows={4} className={field} />
        </label>
        {input.kind !== "closing" && (
          <>
            <label className="block text-[10px] text-portal-text/60">
              Photo (natural, not staged, and the right age for the topic)
              <input
                type="file"
                accept="image/*"
                disabled={busy}
                onChange={(e) => e.target.files?.[0] && choosePhoto(e.target.files[0])}
                className="block w-full text-[10px] text-portal-text/70 mt-1"
              />
            </label>
            <PhotoSuggestions description={input.wanted} topic={input.topic} onChosen={(photoUrl) => set({ photoUrl })} />
            <div className="grid grid-cols-2 gap-3">
              <label className="block text-[10px] text-portal-text/60">
                Move photo left or right
                <input type="range" min={0} max={100} value={input.focusX ?? 50} onChange={(e) => set({ focusX: Number(e.target.value) })} className="w-full accent-clinical-teal" />
              </label>
              <label className="block text-[10px] text-portal-text/60">
                Move photo up or down
                <input type="range" min={0} max={100} value={input.focusY ?? 50} onChange={(e) => set({ focusY: Number(e.target.value) })} className="w-full accent-clinical-teal" />
              </label>
            </div>
          </>
        )}
        <label className="block text-[10px] text-portal-text/60">
          Logo position
          <select value={input.logoCorner || "auto"} onChange={(e) => set({ logoCorner: e.target.value as LogoCorner })} className={field}>
            <option value="auto">Automatic (top left if it reads well)</option>
            <option value="left">Top left</option>
            <option value="right">Top right</option>
          </select>
        </label>
        {preview ? (
          <img src={preview} alt="Preview of the clinic picture" className="mx-auto max-h-[46vh] rounded-lg border border-portal-border/20" />
        ) : (
          <p className="text-xs text-portal-text/60 text-center py-6">{problem || "Drawing…"}</p>
        )}
      </div>
    </PortalModal>
  );
}
