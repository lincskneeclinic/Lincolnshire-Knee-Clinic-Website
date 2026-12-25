"use client";

import { useEffect } from "react";
import { MAX_READING_SECONDS, MIN_READING_SECONDS, type ReadingOutcome, type ReadingReport } from "@/lib/articleReading";
import { getCookieChoice } from "@/lib/cookieConsent";

// Reading time stops counting after this long without scrolling, tapping or typing
const IDLE_AFTER_MS = 60_000;
const ACTIVITY_EVENTS = ["scroll", "pointerdown", "pointermove", "keydown"];

/** Adds to the article's anonymous reading totals, only for visitors who accept analytics cookies. */
export function ArticleReadingTracker({ slug }: { slug: string }) {
  useEffect(() => {
    let seconds = 0;
    let secondsSent = 0;
    let reachedEnd = false;
    let sent: ReadingOutcome | undefined;
    let lastActivity = Date.now();

    const onActivity = () => {
      lastActivity = Date.now();
    };

    const tick = () => {
      if (document.visibilityState !== "visible" || Date.now() - lastActivity > IDLE_AFTER_MS) return;
      if (getCookieChoice() !== "accepted" || seconds >= MAX_READING_SECONDS) return;
      seconds += 1;
      const body = document.querySelector("[data-article-body]");
      if (body && body.getBoundingClientRect().bottom <= window.innerHeight) reachedEnd = true;
    };

    const send = () => {
      if (getCookieChoice() !== "accepted" || seconds === 0) return;
      const outcome = seconds < MIN_READING_SECONDS ? "left" : reachedEnd ? "end" : "part";
      if (outcome === sent && seconds === secondsSent) return;
      const report: ReadingReport = { seconds: seconds - secondsSent, outcome, previous: sent };
      sent = outcome;
      secondsSent = seconds;
      fetch(`/api/education-reading/${encodeURIComponent(slug)}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(report),
        // The visitor may be leaving this page
        keepalive: true,
      }).catch(() => {});
    };

    // Phones often close a page without any later event, so report each time it is hidden
    const onVisibilityChange = () => {
      if (document.visibilityState === "hidden") send();
      else onActivity();
    };

    const timer = window.setInterval(tick, 1000);
    ACTIVITY_EVENTS.forEach((name) => window.addEventListener(name, onActivity, { passive: true }));
    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("pagehide", send);
    return () => {
      window.clearInterval(timer);
      ACTIVITY_EVENTS.forEach((name) => window.removeEventListener(name, onActivity));
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("pagehide", send);
      send();
    };
  }, [slug]);

  return null;
}
