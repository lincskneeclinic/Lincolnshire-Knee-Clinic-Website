"use client";

import React from "react";
import { PortalButton, PortalCard, PortalEmptyState } from "@/components/portal/ui";
import { formatLondonDateTime } from "@/lib/londonTime";
import {
  HEALTH_GROUPS,
  RENEWAL_DATES,
  renewalItems,
  type HealthItem,
  type HealthReport,
  type HealthStatus,
  type RenewalDates,
} from "@/lib/websiteHealthTypes";

const STALE_MS = 24 * 60 * 60 * 1000;

const DOT: Record<HealthStatus, string> = {
  bad: "bg-status-error",
  warn: "bg-status-warning",
  ok: "bg-status-success",
  unknown: "border-2 border-portal-text/30",
};
const WORD: Record<HealthStatus, string> = { bad: "Act now", warn: "Look at this", ok: "OK", unknown: "Not checked" };
const ORDER: HealthStatus[] = ["bad", "warn", "unknown", "ok"];

function Dot({ status }: { status: HealthStatus }) {
  return <span aria-hidden="true" className={`w-3 h-3 rounded-full shrink-0 ${DOT[status]}`} />;
}

/** The colour of a group is its worst real result. Unchecked items never make it green. */
function summary(items: HealthItem[]): { status: HealthStatus; text: string } {
  const count = (status: HealthStatus) => items.filter((item) => item.status === status).length;
  const status = count("bad") ? "bad" : count("warn") ? "warn" : count("ok") ? "ok" : "unknown";
  const unchecked = status !== "unknown" && count("unknown") ? `, ${count("unknown")} not checked` : "";
  return { status, text: `${WORD[status]}${unchecked}` };
}

function Row({ item, onNavigate }: { item: HealthItem; onNavigate: (tabId: string) => void }) {
  const needsAction = item.status === "bad" || item.status === "warn";
  return (
    <li className="flex items-start gap-3 py-2.5">
      <span className="mt-1">
        <Dot status={item.status} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-bold text-portal-text">
          {item.label}
          <span className="sr-only">: {WORD[item.status]}</span>
        </p>
        <p className="text-[11px] text-portal-text/60">{item.detail}</p>
        {item.list && item.list.length > 0 && (
          <details className="mt-1">
            <summary className="text-[11px] text-portal-accent-text cursor-pointer">Show which</summary>
            <ul className="mt-1 space-y-0.5 text-[11px] text-portal-text/70 break-words">
              {item.list.map((line) => (
                <li key={line} className="text-[11px]">{line}</li>
              ))}
            </ul>
          </details>
        )}
      </div>
      {item.link && (
        <a href={item.link.href} target="_blank" rel="noopener noreferrer" className="shrink-0 text-[11px] font-bold text-portal-accent-text underline">
          {item.link.label}
        </a>
      )}
      {item.tab && needsAction && (
        <button type="button" onClick={() => onNavigate(item.tab!)} className="shrink-0 text-[11px] font-bold text-portal-accent-text underline cursor-pointer">
          Open
        </button>
      )}
    </li>
  );
}

export function WebsiteHealthTab({ onNavigate }: { onNavigate: (tabId: string) => void }) {
  const [report, setReport] = React.useState<HealthReport | null>(null);
  const [dates, setDates] = React.useState<RenewalDates>({});
  const [draft, setDraft] = React.useState<RenewalDates>({});
  const [loading, setLoading] = React.useState(true);
  const [checking, setChecking] = React.useState(false);
  const [saving, setSaving] = React.useState(false);
  const [error, setError] = React.useState("");
  const [saved, setSaved] = React.useState(false);
  // Until the saved dates have arrived, empty boxes do not mean "no date", so there is nothing to save.
  const [datesLoaded, setDatesLoaded] = React.useState(false);
  const [now] = React.useState(() => Date.now());

  const runChecks = React.useCallback(async () => {
    setChecking(true);
    setError("");
    try {
      const res = await fetch("/api/portal/settings/health", { method: "POST" });
      const data = await res.json();
      if (!data.success) throw new Error(data.message);
      setReport(data.report);
    } catch {
      setError("The checks could not be run. Please try again.");
    } finally {
      setChecking(false);
    }
  }, []);

  const started = React.useRef(false);
  React.useEffect(() => {
    if (started.current) return;
    started.current = true;
    (async () => {
      try {
        const res = await fetch("/api/portal/settings/health");
        const data = await res.json();
        if (!data.success) throw new Error(data.message);
        setReport(data.report);
        setDates(data.dates);
        setDraft(data.dates);
        setDatesLoaded(true);
        if (!data.report || Date.now() - new Date(data.report.checkedAt).getTime() > STALE_MS) runChecks();
      } catch {
        setError("The last check could not be loaded.");
      } finally {
        setLoading(false);
      }
    })();
  }, [runChecks]);

  const saveDates = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setSaved(false);
    setError("");
    try {
      const res = await fetch("/api/portal/settings/health", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(draft),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.message);
      setDates(data.dates);
      setSaved(true);
    } catch {
      setError("The dates were not saved. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const items = report ? [...report.items, ...renewalItems(dates, now)] : [];
  const toAct = items
    .filter((item) => item.status === "bad" || item.status === "warn")
    .sort((a, b) => ORDER.indexOf(a.status) - ORDER.indexOf(b.status));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-bold text-portal-text uppercase tracking-wider">Website health</h2>
          <p className="text-[11px] text-portal-text/60 mt-1" role="status">
            {checking
              ? "Checking now. This can take up to a minute."
              : report
                ? `Last checked ${formatLondonDateTime(report.checkedAt)}`
                : "Not checked yet"}
          </p>
        </div>
        <PortalButton onClick={runChecks} disabled={checking || loading}>
          {checking ? "Checking..." : "Check again"}
        </PortalButton>
      </div>

      {error && <p className="text-xs text-status-error" role="alert">{error}</p>}

      {!report ? (
        <PortalEmptyState message={loading || checking ? "Checking the website..." : "No results yet. Press Check again."} />
      ) : (
        <>
          <PortalCard className="space-y-2">
            <h3 className="text-xs font-bold text-portal-text uppercase tracking-wider">Needs you</h3>
            {toAct.length === 0 ? (
              <p className="text-xs text-portal-text/60">Nothing found by the checks. Items marked Not checked are not included.</p>
            ) : (
              <ul className="divide-y divide-portal-border/10">
                {toAct.map((item) => (
                  <Row key={item.id} item={item} onNavigate={onNavigate} />
                ))}
              </ul>
            )}
          </PortalCard>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
            {HEALTH_GROUPS.map((group) => {
              const inGroup = items
                .filter((item) => item.group === group.id)
                .sort((a, b) => ORDER.indexOf(a.status) - ORDER.indexOf(b.status));
              if (!inGroup.length) return null;
              const { status, text } = summary(inGroup);
              return (
                <PortalCard key={group.id} padding="md">
                  <details>
                    <summary className="flex items-center gap-3 cursor-pointer">
                      <Dot status={status} />
                      <span className="text-sm font-bold text-portal-text flex-1">{group.label}</span>
                      <span className="text-[11px] text-portal-text/60">{text}</span>
                    </summary>
                    <ul className="mt-3 border-t border-portal-border/10 divide-y divide-portal-border/10">
                      {inGroup.map((item) => (
                        <Row key={item.id} item={item} onNavigate={onNavigate} />
                      ))}
                    </ul>
                  </details>
                </PortalCard>
              );
            })}
          </div>
        </>
      )}

      {!loading && !datesLoaded && (
        <PortalCard className="space-y-3">
          <h3 className="text-xs font-bold text-portal-text uppercase tracking-wider">Renewal dates</h3>
          <p className="text-[11px] text-portal-text/60">
            Your saved dates could not be loaded, so they are not shown here. Nothing has been removed. Reload the page, and
            sign in again if asked.
          </p>
          <PortalButton variant="secondary" onClick={() => window.location.reload()}>
            Reload the page
          </PortalButton>
        </PortalCard>
      )}

      {datesLoaded && (
        <PortalCard className="space-y-4">
          <div>
            <h3 className="text-xs font-bold text-portal-text uppercase tracking-wider">Renewal dates</h3>
            <p className="text-[11px] text-portal-text/60 mt-1">
              The website cannot look these up. Type them once and it will warn you 45 days before.
            </p>
          </div>
          <form onSubmit={saveDates} className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {RENEWAL_DATES.map(({ id, label }) => (
              <label key={id} className="min-w-0 text-xs text-portal-text/80 space-y-1">
                <span className="block text-xs font-bold text-portal-text">{label}</span>
                {/* appearance-none and min-w-0 stop iPhones drawing the box wider than the card */}
                <input
                  type="date"
                  value={draft[id] || ""}
                  onChange={(event) => {
                    setSaved(false);
                    setDraft({ ...draft, [id]: event.target.value });
                  }}
                  className="portal-date-field block appearance-none w-full min-w-0 max-w-60 h-10 [&::-webkit-date-and-time-value]:text-left rounded-lg border border-portal-border/10 bg-portal-surface-alt px-3 py-2 text-xs text-portal-text focus:border-clinical-teal focus:outline-none"
                />
              </label>
            ))}
            <div className="sm:col-span-2 flex items-center gap-3">
              <PortalButton type="submit" variant="secondary" disabled={saving}>
                {saving ? "Saving..." : "Save dates"}
              </PortalButton>
              {saved && <span className="text-xs text-portal-accent-text" role="status">Saved</span>}
            </div>
          </form>
        </PortalCard>
      )}
    </div>
  );
}
