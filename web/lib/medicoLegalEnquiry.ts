import { londonToday } from "@/lib/newsBanner";

/** Choices and checks for the medico-legal enquiry form, shared by the form and the API route. */
export const OTHER_REPORT = "Other";

export const enquiryActingFor = ["Claimant", "Defendant", "Joint instruction (single joint expert)"];

export const enquiryReportTypes = [
  "Personal injury report with examination",
  "Clinical negligence: early view on merits",
  "Clinical negligence: liability and causation",
  "Clinical negligence: condition and prognosis",
  "Records-only report",
  "Not sure yet",
  OTHER_REPORT,
];

export const enquiryRecordPages = ["Under 250", "250 to 500", "500 to 1,000", "Over 1,000", "Not known yet"];

export interface MedicoLegalEnquiry {
  firm: string;
  name: string;
  email: string;
  phone: string;
  reference: string;
  actingFor: string;
  reportType: string;
  /** What they typed after choosing "Other". */
  otherReport: string;
  /** Dates are "YYYY-MM-DD", as the browser's date picker gives them. */
  neededBy: string;
  courtDeadline: string;
  recordPages: string;
}

export const emptyEnquiry: MedicoLegalEnquiry = {
  firm: "",
  name: "",
  email: "",
  phone: "",
  reference: "",
  actingFor: "",
  reportType: "",
  otherReport: "",
  neededBy: "",
  courtDeadline: "",
  recordPages: "",
};

export const enquiryMaxLength: Record<keyof MedicoLegalEnquiry, number> = {
  firm: 120,
  name: 120,
  email: 160,
  phone: 40,
  reference: 60,
  actingFor: 60,
  reportType: 60,
  otherReport: 80,
  neededBy: 10,
  courtDeadline: 10,
  recordPages: 20,
};

const isRealDate = (value: string) => {
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value) && value.length === 10;
};

/** Returns what is wrong, in words for the person filling the form in, or null when it can be sent. */
/** A request for the terms only asks who they are, nothing about a case. */
export function enquiryProblem(enquiry: MedicoLegalEnquiry, termsOnly = false): string | null {
  if (!enquiry.firm) return "Please enter your firm or agency.";
  if (!enquiry.name) return "Please enter your name.";
  if (!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(enquiry.email)) return "Please enter a full email address.";
  if (enquiry.phone && !/^[+\d][\d\s().+-]{8,}( ?(ext|x)\.? ?\d+)?$/i.test(enquiry.phone))
    return "Please check the phone number, or leave it blank.";
  if (termsOnly) return null;
  if (!enquiryActingFor.includes(enquiry.actingFor)) return "Please choose who you are acting for.";
  if (!enquiryReportTypes.includes(enquiry.reportType)) return "Please choose the type of report.";
  if (enquiry.reportType === OTHER_REPORT && !enquiry.otherReport) return "Please type the report you need.";
  if (enquiry.recordPages && !enquiryRecordPages.includes(enquiry.recordPages))
    return "Please choose the number of pages from the list.";
  for (const [date, label] of [
    [enquiry.neededBy, "date the report is needed"],
    [enquiry.courtDeadline, "court deadline"],
  ]) {
    if (date && (!isRealDate(date) || date < londonToday())) return `Please choose a future ${label}, or leave it blank.`;
  }
  return null;
}
