"use client";

import React from "react";
import { PortalCard, PortalEmptyState } from "@/components/portal/ui";
import { ENQUIRY_KEEP_DAYS, ENQUIRY_STATUSES, isOverdue, type Enquiry, type EnquiryStatus } from "@/lib/enquiryTypes";

const API = "/api/portal/settings/enquiries";
const KIND = { callback: "Call me back", contact: "Contact form", scan: "Scan enquiry" } as const;
const STATUS = { new: "New", called: "Called", booked: "Booked", closed: "Closed" } as const;

const when = (iso: string) =>
  new Date(iso).toLocaleString("en-GB", { timeZone: "Europe/London", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

interface Props {
  /** Null while loading. */
  enquiries: Enquiry[] | null;
  loadError: boolean;
  onChange: (enquiries: Enquiry[]) => void;
}

export function EnquiriesTab({ enquiries, loadError, onChange }: Props) {
  const [showAll, setShowAll] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const [message, setMessage] = React.useState("");

  if (loadError) return <PortalEmptyState message="The enquiries could not be loaded. Please reload the page." />;
  if (!enquiries) return <PortalEmptyState message="Loading the enquiries..." />;

  const send = async (body: { id: string; action: "status" | "delete"; status?: EnquiryStatus }) => {
    setBusy(true);
    setMessage("");
    try {
      const res = await fetch(API, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const data = await res.json();
      if (!data.success) throw new Error();
      onChange(data.enquiries);
    } catch {
      setMessage("That change was not saved. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const waiting = enquiries.filter((e) => e.status === "new");
  const shown = showAll ? enquiries : waiting;
  const tabStyle = (on: boolean) =>
    `!text-sm min-h-[40px] px-3 rounded-lg border cursor-pointer ${on ? "border-clinical-teal bg-portal-surface-alt text-portal-accent-text font-bold" : "border-portal-border/20 text-portal-text/70"}`;

  return (
    <PortalCard className="space-y-5">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-portal-text">Enquiries</h2>
          <p className="!text-sm text-portal-text/70">
            People who asked us to get in touch. The full message is in the clinic inbox. Entries are deleted after {ENQUIRY_KEEP_DAYS} days.
          </p>
        </div>
        <div className="flex gap-2">
          <button type="button" className={tabStyle(!showAll)} aria-pressed={!showAll} onClick={() => setShowAll(false)}>
            Waiting ({waiting.length})
          </button>
          <button type="button" className={tabStyle(showAll)} aria-pressed={showAll} onClick={() => setShowAll(true)}>
            All ({enquiries.length})
          </button>
        </div>
      </div>

      {message && <p role="alert" className="!text-sm font-semibold text-portal-text">{message}</p>}

      {shown.length === 0 ? (
        <PortalEmptyState message={showAll ? "No enquiries yet." : "Nobody is waiting to hear from you."} />
      ) : (
        <ul className="space-y-3">
          {shown.map((e) => (
            <li key={e.id} className="rounded-xl border border-portal-border/10 bg-portal-surface-alt p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="!text-sm font-bold text-portal-text">
                  {e.name}
                  {isOverdue(e) && (
                    <span className="ml-2 !text-xs font-bold text-white bg-red-700 rounded-full px-2 py-0.5">Overdue</span>
                  )}
                </p>
                <p className="!text-sm text-portal-text/90 flex flex-wrap gap-x-4">
                  {e.phone && <a className="!text-sm underline text-portal-accent-text" href={`tel:${e.phone.replace(/[^\d+]/g, "")}`}>{e.phone}</a>}
                  {e.email && <a className="!text-sm underline text-portal-accent-text break-all" href={`mailto:${e.email}`}>{e.email}</a>}
                </p>
                <p className="!text-xs text-portal-text/60">
                  {[KIND[e.kind], when(e.received), e.clinic, e.funding].filter(Boolean).join(" · ")}
                </p>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <label className="!text-sm text-portal-text/70">
                  <span className="sr-only">Status for {e.name}</span>
                  <select
                    value={e.status}
                    disabled={busy}
                    onChange={(event) => send({ id: e.id, action: "status", status: event.target.value as EnquiryStatus })}
                    className="min-h-[40px] rounded-lg border border-portal-border/20 bg-portal-surface text-portal-text !text-sm px-2"
                  >
                    {ENQUIRY_STATUSES.map((s) => (
                      <option key={s} value={s}>{STATUS[s]}</option>
                    ))}
                  </select>
                </label>
                <button
                  type="button"
                  disabled={busy}
                  className="!text-sm underline text-portal-accent-text cursor-pointer disabled:opacity-40"
                  onClick={() => window.confirm(`Delete ${e.name} from this list?`) && send({ id: e.id, action: "delete" })}
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </PortalCard>
  );
}
