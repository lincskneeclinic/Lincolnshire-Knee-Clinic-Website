"use client";

import React, { useState } from "react";

/**
 * The public page itself, shown beside the sign-off controls. Give it a key that
 * changes when the page's wording or review changes, so that it loads again.
 */
export function PagePreview({ url, name }: { url: string; name: string }) {
  // A fresh address each time, so that a stored older copy of the page is never shown
  const [src] = useState(() => `${url}?preview=${Date.now()}`);

  return (
    <iframe
      src={src}
      title={`Preview of the ${name} page`}
      className="w-full flex-1 min-h-[70vh] lg:min-h-[900px] rounded-xl border border-portal-border/20 bg-white"
    />
  );
}
