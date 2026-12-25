"use client";

import React from "react";
import { PortalCard, PortalEmptyState } from "@/components/portal/ui";
import { formatDateSafe } from "@/lib/formatDate";
import type { MedicoLegalContact } from "@/lib/medicoLegalContacts";

const API = "/api/portal/settings/medico-legal-contacts";
const HEADINGS = ["Firm", "Name", "Email", "Phone", "Wants news", "Last enquiry"];

const toRow = (c: MedicoLegalContact) => [
  c.firm,
  c.name,
  c.email,
  c.phone,
  c.newsSince ? `Yes, since ${formatDateSafe(c.newsSince)}` : "No",
  formatDateSafe(c.lastEnquiry),
];

function downloadCsv(contacts: MedicoLegalContact[]) {
  // The words come from a public form: a leading quote stops a spreadsheet running them as a formula
  const cell = (value: string) => `"${(/^[=@+\-]/.test(value) ? `'${value}` : value).replace(/"/g, '""')}"`;
  const csv = [HEADINGS, ...contacts.map(toRow)].map((row) => row.map(cell).join(",")).join("\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "medico-legal-contacts.csv";
  link.click();
  URL.revokeObjectURL(url);
}

export function MedicoLegalContactsTab() {
  const [contacts, setContacts] = React.useState<MedicoLegalContact[] | null>(null);
  const [loadError, setLoadError] = React.useState(false);
  const [message, setMessage] = React.useState("");
  const [busy, setBusy] = React.useState(false);

  React.useEffect(() => {
    fetch(API)
      .then((res) => res.json())
      .then((data) => {
        if (!data.success) throw new Error();
        setContacts(data.contacts);
      })
      .catch(() => setLoadError(true));
  }, []);

  if (loadError) return <PortalEmptyState message="The contacts could not be loaded. Please reload the page." />;
  if (!contacts) return <PortalEmptyState message="Loading the contacts..." />;

  const act = async (action: "delete" | "stop-news", contact: MedicoLegalContact) => {
    if (action === "delete" && !window.confirm(`Delete ${contact.name} (${contact.firm}) from this list?`)) return;
    setBusy(true);
    setMessage("");
    try {
      const res = await fetch(API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, email: contact.email }),
      });
      const data = await res.json();
      if (!data.success) throw new Error();
      setContacts(data.contacts);
    } catch {
      setMessage("That change was not saved. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const wantNews = contacts.filter((c) => c.newsSince);
  const downloadStyle =
    "bg-portal-surface-alt hover:bg-portal-text/5 text-portal-accent-text border border-clinical-teal/40 !text-sm px-3 py-2 rounded-lg cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed";
  const actionStyle = "underline text-portal-accent-text cursor-pointer disabled:opacity-40";

  return (
    <PortalCard className="space-y-5">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-portal-text">Medico-legal contacts</h2>
          <p className="!text-sm text-portal-text/70">
            Solicitors and agencies who used the enquiry form. Send news only to people who said yes to it.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" className={downloadStyle} disabled={!wantNews.length} onClick={() => downloadCsv(wantNews)}>
            Download those who want news ({wantNews.length})
          </button>
          <button type="button" className={downloadStyle} disabled={!contacts.length} onClick={() => downloadCsv(contacts)}>
            Download all ({contacts.length})
          </button>
        </div>
      </div>

      {message && <p role="alert" className="!text-sm font-semibold text-portal-text">{message}</p>}

      {contacts.length === 0 ? (
        <PortalEmptyState message="No enquiries yet." />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-portal-border/10">
          <table className="min-w-full divide-y divide-portal-border/10 text-sm">
            <thead className="bg-portal-surface-alt">
              <tr>
                {[...HEADINGS, "Actions"].map((heading) => (
                  <th key={heading} className="px-4 py-2.5 text-left font-bold text-portal-text/70 whitespace-nowrap">
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-portal-border/5">
              {contacts.map((contact) => (
                <tr key={contact.email}>
                  {toRow(contact).map((value, idx) => (
                    <td key={HEADINGS[idx]} className="px-4 py-2.5 text-portal-text/90 whitespace-nowrap">
                      {value || "—"}
                    </td>
                  ))}
                  <td className="px-4 py-2.5 whitespace-nowrap space-x-4">
                    {contact.newsSince && (
                      <button type="button" className={actionStyle} disabled={busy} onClick={() => act("stop-news", contact)}>
                        Stop news
                      </button>
                    )}
                    <button type="button" className={actionStyle} disabled={busy} onClick={() => act("delete", contact)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </PortalCard>
  );
}
