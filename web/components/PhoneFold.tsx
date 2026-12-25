"use client";

import React, { useEffect, useId, useRef, useState } from "react";

/**
 * On phones, shows a section as a heading that opens when tapped, so that long
 * pages can be scanned. From tablet width up the section is always open. The
 * text stays in the page either way. A link to a section's anchor opens it.
 */
export const PhoneFold: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const bodyId = useId();

  useEffect(() => {
    const openIfTarget = (hash: string) => {
      const id = hash.slice(1);
      if (id && ref.current?.closest(`[id="${CSS.escape(id)}"]`)) setOpen(true);
    };
    const onClick = (e: MouseEvent) => {
      const link = (e.target as Element | null)?.closest?.("a");
      if (link?.hash) openIfTarget(link.hash);
    };
    const onHash = () => openIfTarget(window.location.hash);
    onHash();
    document.addEventListener("click", onClick);
    window.addEventListener("hashchange", onHash);
    return () => {
      document.removeEventListener("click", onClick);
      window.removeEventListener("hashchange", onHash);
    };
  }, []);

  return (
    <div ref={ref}>
      <h2 className="md:hidden">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls={bodyId}
          className="w-full flex items-center justify-between gap-3 min-h-[52px] py-2 text-left font-serif text-lg font-bold text-deep-navy cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-clinical-teal"
        >
          {title}
          <svg className={`w-5 h-5 shrink-0 text-clinical-teal transition-transform ${open ? "rotate-180" : ""}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 9l6 6 6-6" />
          </svg>
        </button>
      </h2>
      <div id={bodyId} className={`phone-fold-body space-y-4 md:space-y-0 ${open ? "max-md:pt-2 max-md:pb-4" : "max-md:hidden"}`}>
        {children}
      </div>
    </div>
  );
};
