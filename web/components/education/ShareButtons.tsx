"use client";

import { useState, useSyncExternalStore } from "react";
import { SHARE_CHANNELS, type ShareChannel } from "@/lib/shares";
import { trackAction } from "@/lib/trackAction";

const BUTTON =
  "inline-flex items-center justify-center bg-white border border-border-clinical hover:border-clinical-teal text-deep-navy text-sm font-bold px-4 py-2 rounded-lg cursor-pointer transition-colors";

const noChange = () => () => {};

/** Plain links, so nothing from Facebook or the others loads on the page or sets cookies. */
export function ShareButtons({ slug, url, title }: { slug: string; url: string; title: string }) {
  const [copied, setCopied] = useState(false);
  // Phones have their own share menu; the server doesn't know whether this device does
  const hasShareMenu = useSyncExternalStore(
    noChange,
    () => typeof navigator.share === "function" && window.matchMedia("(pointer: coarse)").matches,
    () => false
  );

  const count = (channel: ShareChannel) => {
    fetch(`/api/education-share/${encodeURIComponent(slug)}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ channel }),
      keepalive: true,
    }).catch(() => {});
    trackAction("article_share");
  };

  const shared = (channel: ShareChannel) =>
    `${url}?utm_source=${channel}&utm_medium=share&utm_campaign=${encodeURIComponent(slug)}`;

  const links: Array<[ShareChannel, string]> = [
    ["whatsapp", `https://wa.me/?text=${encodeURIComponent(`${title} ${shared("whatsapp")}`)}`],
    ["facebook", `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shared("facebook"))}`],
    ["linkedin", `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shared("linkedin"))}`],
    ["email", `mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(shared("email"))}`],
  ];

  const openShareMenu = async () => {
    try {
      await navigator.share({ title, url: shared("device") });
      count("device");
    } catch {
      // Closed without sharing
    }
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(shared("copy"));
      setCopied(true);
      count("copy");
    } catch {
      window.prompt("Copy this link:", url);
    }
  };

  return (
    <section aria-label="Share this article" className="border-t border-border-clinical/30 pt-8">
      <p className="text-base font-bold text-deep-navy mb-1">Know someone this could help?</p>
      <p className="text-sm text-text-secondary mb-4">Send them this article.</p>
      <div className="flex flex-wrap gap-2">
        {hasShareMenu && (
          <button type="button" onClick={openShareMenu} className={BUTTON}>
            Share…
          </button>
        )}
        {links.map(([channel, href]) => (
          <a
            key={channel}
            href={href}
            target={channel === "email" ? undefined : "_blank"}
            rel="noopener noreferrer"
            onClick={() => count(channel)}
            className={BUTTON}
          >
            {SHARE_CHANNELS[channel]}
          </a>
        ))}
        <button type="button" onClick={copyLink} className={BUTTON} aria-live="polite">
          {copied ? "Link copied" : SHARE_CHANNELS.copy}
        </button>
      </div>
    </section>
  );
}
