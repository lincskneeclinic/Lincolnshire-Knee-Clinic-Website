"use client";

import React from "react";
import Link from "next/link";

interface AccountMenuProps {
  theme: "dark" | "light";
  onToggleTheme: () => void;
  onChangePassword: () => void;
  onSignOut: () => void;
}

const item = "block w-full text-left px-4 py-3 text-sm text-portal-text hover:bg-portal-text/5 cursor-pointer";

export function AccountMenu({ theme, onToggleTheme, onChangePassword, onSignOut }: AccountMenuProps) {
  const [open, setOpen] = React.useState(false);
  const ref = React.useRef<HTMLDivElement>(null);

  // Closes on a tap elsewhere and on Escape
  React.useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (!ref.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const choose = (action: () => void) => () => {
    setOpen(false);
    action();
  };

  return (
    <div ref={ref} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        className="h-10 px-3.5 bg-portal-surface-alt border border-portal-border/10 rounded-xl text-sm text-portal-text cursor-pointer"
      >
        Account ▾
      </button>
      {open && (
        <div className="absolute right-0 top-full mt-2 w-56 py-1 bg-portal-surface border border-portal-border/15 rounded-xl shadow-2xl z-50">
          <Link href="/" className={item}>
            Go to the website
          </Link>
          <button type="button" className={item} onClick={choose(onToggleTheme)}>
            {theme === "dark" ? "Light colours" : "Dark colours"}
          </button>
          <button type="button" className={item} onClick={choose(onChangePassword)}>
            Change password
          </button>
          <button type="button" className={item} onClick={choose(onSignOut)}>
            Sign out
          </button>
        </div>
      )}
    </div>
  );
}
