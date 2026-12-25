import React from "react";
import { PortalCard, PortalEmptyState } from "@/components/portal/ui";
import { clinicLocations } from "@/data/clinics";
import { CLINIC_MOBILE, SITE_ACTIONS, type MonthlyActions, type SiteAction } from "@/lib/siteActions";

const MONTHS_SHOWN = 6;

export const monthName = (month: string) =>
  new Date(`${month}-01T12:00:00Z`).toLocaleDateString("en-GB", { month: "short", year: "numeric" });

export const clinicNames: Record<string, string> = {
  [CLINIC_MOBILE]: "Clinic mobile",
  ...Object.fromEntries(clinicLocations.map((clinic) => [clinic.id, clinic.town])),
};

interface VisitorActionsCardProps {
  /** Newest first; null when the totals could not be loaded. */
  months: MonthlyActions[] | null;
  bannerTitles: Record<string, string>;
}

export function VisitorActionsCard({ months, bannerTitles }: VisitorActionsCardProps) {
  const shown = (months ?? []).slice(0, MONTHS_SHOWN);

  const detailRows = (action: SiteAction) => {
    const names = action === "call_now" ? clinicNames : bannerTitles;
    const keys = new Set(shown.flatMap(({ counts }) => Object.keys(counts).filter((k) => k.startsWith(`${action}:`))));
    return [...keys].map((key) => ({
      key,
      label: names[key.slice(action.length + 1)] ?? "Item no longer on the banner",
    }));
  };

  const cells = (key: string) =>
    shown.map(({ month, counts }) => (
      <td key={month} className="py-2 pl-4 text-right font-mono">
        {counts[key] || 0}
      </td>
    ));

  return (
    <PortalCard className="space-y-4">
      <div className="border-b border-portal-border/10 pb-3">
        <h3 className="text-base font-bold text-portal-text">What visitors did, month by month</h3>
        <p className="text-sm text-portal-text/70 mt-1">
          Counts everyone, whatever their cookie choice, and includes your own test clicks. Nothing here identifies a
          visitor.
        </p>
      </div>

      {months === null ? (
        <PortalEmptyState message="The totals could not be loaded. Please refresh the page to try again." />
      ) : shown.length === 0 ? (
        <PortalEmptyState message="Nothing counted yet. Totals appear here as visitors use the website." />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-portal-text">
            <thead>
              <tr className="border-b border-portal-border/20">
                <th scope="col" className="py-2 text-left font-semibold">Action</th>
                {shown.map(({ month }) => (
                  <th key={month} scope="col" className="py-2 pl-4 text-right font-semibold whitespace-nowrap">
                    {monthName(month)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {(Object.keys(SITE_ACTIONS) as SiteAction[]).map((action) => (
                <React.Fragment key={action}>
                  <tr className="border-t border-portal-border/10 font-semibold">
                    <th scope="row" className="py-2 text-left font-semibold">{SITE_ACTIONS[action]}</th>
                    {cells(action)}
                  </tr>
                  {detailRows(action).map(({ key, label }) => (
                    <tr key={key} className="text-portal-text/70">
                      <th scope="row" className="py-1 pl-5 text-left font-normal">{label}</th>
                      {cells(key)}
                    </tr>
                  ))}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <p className="text-sm text-portal-text/70">
        For visitor numbers, popular pages and where visitors come from, open{" "}
        <a href="https://analytics.google.com/" target="_blank" rel="noopener noreferrer" className="text-portal-accent-text underline">
          Google Analytics
        </a>
        . For click maps and recordings, open{" "}
        <a href="https://clarity.microsoft.com/projects" target="_blank" rel="noopener noreferrer" className="text-portal-accent-text underline">
          Microsoft Clarity
        </a>
        . Both include only visitors who accept analytics cookies.
      </p>
    </PortalCard>
  );
}
