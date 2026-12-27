import { NextResponse } from "next/server";
import { readHealth, runHealthChecks, saveRenewalDates } from "@/lib/websiteHealth";
import { RENEWAL_DATES, type RenewalDates } from "@/lib/websiteHealthTypes";

// Admin-only — gated behind requireAdminSession via proxy.ts's isDashboardRoute allowlist.

const fail = (message: string, status: number) => NextResponse.json({ success: false, message }, { status });

export async function GET() {
  try {
    return NextResponse.json({ success: true, ...(await readHealth()) });
  } catch (error) {
    console.error("Error loading website health:", error);
    return fail("The last check could not be loaded.", 500);
  }
}

/** Runs all the checks now. */
export async function POST() {
  try {
    return NextResponse.json({ success: true, report: await runHealthChecks() });
  } catch (error) {
    console.error("Error checking website health:", error);
    return fail("The checks could not be run. Please try again.", 500);
  }
}

/** Saves the renewal dates typed on the screen. A date is only removed if its box is sent empty. */
export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const dates: RenewalDates = { ...(await readHealth()).dates };
    for (const { id } of RENEWAL_DATES) {
      const value = body?.[id];
      if (value === undefined) continue;
      if (value === "") {
        delete dates[id];
        continue;
      }
      if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return fail("Please enter the date as day, month and year.", 400);
      dates[id] = value;
    }
    if (!(await saveRenewalDates(dates))) return fail("The dates were not saved. Please try again.", 500);
    return NextResponse.json({ success: true, dates });
  } catch (error) {
    console.error("Error saving renewal dates:", error);
    return fail("The dates were not saved. Please try again.", 500);
  }
}
