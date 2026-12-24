"use client";

import React, { useEffect, useState } from "react";
import { PortalCard } from "@/components/portal/ui";
import { formatLondonDateTime } from "@/lib/londonTime";

/** Lets the clinic give Claude a key that can only add drafts here, and take it back. */
export function DraftKeyCard() {
  const [status, setStatus] = useState<{ active: boolean; createdAt: string | null } | null>(null);
  const [newKey, setNewKey] = useState("");
  const [isBusy, setIsBusy] = useState(false);
  const [message, setMessage] = useState("");

  const call = async (method: "GET" | "POST" | "DELETE") => {
    const data = await (await fetch("/api/portal/newsletter/draft-key", { method })).json();
    if (!data.success) throw new Error(data.error);
    return data;
  };

  useEffect(() => {
    let isCurrent = true;
    fetch("/api/portal/newsletter/draft-key")
      .then((res) => res.json())
      .then((data) => isCurrent && data.success && setStatus({ active: data.active, createdAt: data.createdAt }))
      .catch(() => {});
    return () => {
      isCurrent = false;
    };
  }, []);

  const run = async (action: () => Promise<void>) => {
    setIsBusy(true);
    setMessage("");
    try {
      await action();
    } catch {
      setMessage("That did not work. Please try again.");
    } finally {
      setIsBusy(false);
    }
  };

  const create = () =>
    run(async () => {
      const data = await call("POST");
      setNewKey(data.key);
      setStatus({ active: true, createdAt: new Date().toISOString() });
    });
  const remove = () =>
    run(async () => {
      await call("DELETE");
      setNewKey("");
      setStatus({ active: false, createdAt: null });
    });
  const copy = () =>
    run(async () => {
      await navigator.clipboard.writeText(newKey);
      setMessage("Copied.");
    });

  const button = "min-h-9 px-3 rounded-lg text-xs font-semibold border border-portal-border/20 text-portal-text hover:bg-portal-text/10 cursor-pointer disabled:opacity-50";

  return (
    <PortalCard padding="md" className="space-y-3">
      <h3 className="text-sm font-bold text-portal-text">Drafts from Claude</h3>
      <p className="text-xs text-portal-text/70">
        A key lets Claude place finished drafts in the list for you to check. It can&apos;t read, change, send or publish anything.
      </p>
      {status?.active && !newKey && (
        <p className="text-xs text-portal-text/80">Key in use{status.createdAt ? ` since ${formatLondonDateTime(status.createdAt)}` : ""}.</p>
      )}
      {newKey && (
        <div className="space-y-2">
          <label className="block text-xs text-portal-text/80 space-y-1">
            <span className="block">Copy this now. It won&apos;t be shown again. Don&apos;t paste it in a chat or an email.</span>
            <input readOnly value={newKey} onFocus={(e) => e.target.select()} className="w-full bg-portal-surface-alt border border-portal-border/20 text-portal-text text-xs font-mono rounded-lg p-2" />
          </label>
          <button type="button" onClick={copy} className={button}>Copy key</button>
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={create} disabled={isBusy || !status} className={button}>
          {status?.active ? "Replace key" : "Create key"}
        </button>
        {status?.active && (
          <button type="button" onClick={remove} disabled={isBusy} className={button}>
            Remove key
          </button>
        )}
      </div>
      {message && <p role="status" className="text-xs text-portal-text/80">{message}</p>}
    </PortalCard>
  );
}
