"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { isNewsItemShowing, londonToday, type NewsItem } from "@/lib/newsBanner";

const SECONDS_PER_ITEM = 8;
// Longer after the arrows are used, so the item someone chose does not slip away while they read it
const SECONDS_AFTER_ARROWS = 20;
const SWIPE_DISTANCE = 50;

interface NewsBannerProps {
  items: NewsItem[];
  moving: boolean;
  /** "strip" is the wide bar under the menu; "card" is the box used on phones and tablets. */
  layout: "strip" | "card";
}

const icon = (path: string) => (
  <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} aria-hidden="true">
    <path strokeLinecap="round" strokeLinejoin="round" d={path} />
  </svg>
);

export const NewsBanner: React.FC<NewsBannerProps> = ({ items: allItems, moving, layout }) => {
  const [items, setItems] = useState(allItems);
  const [current, setCurrent] = useState(0);
  // Plays unless the visitor presses Pause. On devices set to reduce movement the items
  // still change, but without sliding: globals.css removes the transition.
  const [paused, setPaused] = useState(false);
  const [choseByHand, setChoseByHand] = useState(false);
  // Holds the banner still while someone is pointing at it or has moved keyboard focus into it
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [onScreen, setOnScreen] = useState(false);
  const rootRef = useRef<HTMLElement>(null);
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  // The homepage is stored for up to an hour or more, so drop anything whose last day has since passed.
  useEffect(() => {
    const today = londonToday();
    setItems(allItems.filter((item) => isNewsItemShowing(item, today)));
  }, [allItems]);

  useEffect(() => {
    if (!rootRef.current) return;
    const observer = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting), { threshold: 0.5 });
    observer.observe(rootRef.current);
    return () => observer.disconnect();
  }, []);

  const count = items.length;
  const index = count > 0 ? current % count : 0;
  const running = moving && !paused && onScreen && !hovered && !focused && count > 1;

  useEffect(() => {
    if (!running) return;
    const timer = setTimeout(() => {
      setChoseByHand(false);
      setCurrent((index + 1) % count);
    }, (choseByHand ? SECONDS_AFTER_ARROWS : SECONDS_PER_ITEM) * 1000);
    return () => clearTimeout(timer);
  }, [running, index, count, choseByHand]);

  if (count === 0) return null;

  const step = (by: number) => {
    setChoseByHand(true);
    setCurrent((index + by + count) % count);
  };

  const onTouchEnd = (event: React.TouchEvent) => {
    const start = touchStart.current;
    touchStart.current = null;
    if (!start || count < 2) return;
    const dx = event.changedTouches[0].clientX - start.x;
    const dy = event.changedTouches[0].clientY - start.y;
    if (Math.abs(dx) > SWIPE_DISTANCE && Math.abs(dx) > 2 * Math.abs(dy)) step(dx < 0 ? 1 : -1);
  };

  const strip = layout === "strip";
  const controlClass =
    "inline-flex items-center justify-center gap-1.5 min-w-[44px] min-h-[44px] rounded-lg text-deep-navy font-semibold hover:bg-white transition-colors cursor-pointer";

  return (
    <section
      ref={rootRef}
      aria-roledescription="carousel"
      aria-label="News and announcements"
      className={
        strip
          ? "bg-soft-blue border-b border-border-clinical font-sans"
          : "bg-soft-blue rounded-xl overflow-hidden shadow-lg font-sans"
      }
      onPointerEnter={(event) => event.pointerType === "mouse" && setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onFocus={(event) => event.target.matches(":focus-visible") && setFocused(true)}
      onBlur={(event) => !event.currentTarget.contains(event.relatedTarget) && setFocused(false)}
    >
      <div className={strip ? "max-w-7xl mx-auto px-6 md:px-8 flex items-center gap-6" : ""}>
        <div
          className="flex-1 min-w-0 overflow-hidden"
          onTouchStart={(event) => {
            touchStart.current = { x: event.touches[0].clientX, y: event.touches[0].clientY };
          }}
          onTouchEnd={onTouchEnd}
        >
          <div
            className="flex transition-transform duration-700 ease-in-out"
            style={{ transform: `translateX(-${index * 100}%)` }}
            aria-live={running ? "off" : "polite"}
          >
            {items.map((item, i) => (
              <div
                key={item.id}
                data-news-item={item.id}
                role="group"
                aria-roledescription="slide"
                aria-label={`${i + 1} of ${count}`}
                inert={i !== index}
                className={`relative w-full shrink-0 group ${
                  strip ? "flex items-center gap-5 py-3.5 px-1" : "flex flex-col items-start px-4 pt-3.5 pb-2"
                }`}
              >
                <span className="shrink-0 rounded-full bg-deep-navy text-white !text-sm font-semibold leading-none px-3 py-1.5">
                  {item.kind}
                </span>
                <div className={strip ? "flex-1 min-w-0" : "mt-2"}>
                  <p className="font-bold text-deep-navy !text-lg leading-snug">{item.title}</p>
                  {item.text && <p className="text-text-secondary leading-snug mt-0.5">{item.text}</p>}
                </div>
                {/* The link covers the whole item, so a tap anywhere on it works */}
                <Link
                  href={item.href}
                  className={`shrink-0 inline-flex items-center gap-1 font-semibold text-clinical-teal underline underline-offset-4 group-hover:text-clinical-teal-hover after:absolute after:inset-0 focus-visible:!outline-none focus-visible:after:outline-3 focus-visible:after:-outline-offset-4 focus-visible:after:outline-clinical-teal ${
                    strip ? "" : "mt-1.5 min-h-[36px]"
                  }`}
                >
                  {item.linkText}
                  {icon("M9 6l6 6-6 6")}
                </Link>
              </div>
            ))}
          </div>
        </div>

        {count > 1 && (
          <div
            className={`shrink-0 flex items-center ${
              strip ? "border-l border-border-clinical pl-4" : "justify-between border-t border-border-clinical px-2 py-0.5"
            }`}
          >
            <div className="flex items-center">
              <button type="button" className={controlClass} onClick={() => step(-1)} aria-label="Previous news item">
                {icon("M15 6l-6 6 6 6")}
              </button>
              <span className="text-text-main whitespace-nowrap px-1" aria-hidden="true">
                {index + 1} of {count}
              </span>
              <button type="button" className={controlClass} onClick={() => step(1)} aria-label="Next news item">
                {icon("M9 6l6 6-6 6")}
              </button>
            </div>
            {moving && (
              <button
                type="button"
                className={`${controlClass} px-2 ${strip ? "w-[92px]" : ""}`}
                onClick={() => setPaused(!paused)}
                aria-label={paused ? "Play the moving news" : "Pause the moving news"}
              >
                {icon(paused ? "M8 5l11 7-11 7V5z" : "M9 5v14M15 5v14")}
                {paused ? "Play" : "Pause"}
              </button>
            )}
          </div>
        )}
      </div>
    </section>
  );
};
