import React from "react";
import { createPortal } from "react-dom";

interface PortalModalProps {
  isOpen: boolean;
  onClose?: () => void;
  title?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
  maxWidth?: "sm" | "md" | "lg" | "xl";
}

const MAX_WIDTH_CLASSES: Record<NonNullable<PortalModalProps["maxWidth"]>, string> = {
  sm: "max-w-sm",
  md: "max-w-md",
  lg: "max-w-lg",
  xl: "max-w-2xl",
};

export function PortalModal({ isOpen, onClose, title, children, footer, maxWidth = "lg" }: PortalModalProps) {
  if (!isOpen || typeof document === "undefined") return null;
  // Drawn at the top of the staff area, so no card or column around the button
  // that opened it can hold it in place or cut it off.
  return createPortal(
    <div className="fixed inset-x-0 top-0 h-[100dvh] z-50 bg-portal-bg/80 backdrop-blur-sm flex items-center justify-center p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
      <div
        className={`bg-portal-surface border border-portal-border/10 rounded-2xl w-full max-h-full flex flex-col p-4 sm:p-6 shadow-2xl gap-4 ${MAX_WIDTH_CLASSES[maxWidth]}`}
      >
        {title && (
          <div className="shrink-0 flex justify-between items-center border-b border-portal-border/10 pb-3">
            <h3 className="text-sm font-bold text-portal-text flex items-center gap-2">{title}</h3>
            {onClose && (
              <button
                onClick={onClose}
                className="text-portal-text/40 hover:text-portal-text/80 cursor-pointer text-lg leading-none"
                aria-label="Close"
              >
                ✕
              </button>
            )}
          </div>
        )}
        {/* Only the middle scrolls: the title and footer buttons stay on screen. */}
        <div className="min-h-0 overflow-y-auto overscroll-contain space-y-5">{children}</div>
        {footer && <div className="shrink-0 flex justify-end gap-2 pt-1">{footer}</div>}
      </div>
    </div>,
    document.querySelector("[data-portal-theme]") ?? document.body
  );
}
