import { clinicTownList } from "@/data/clinics";

/**
 * Facts for /medico-legal that only Mr Pacheco can supply. Leave a value null
 * until he has confirmed it: the page then shows "To be confirmed", carries a
 * draft notice, and stays out of search results and the sitemap.
 */
export const medicoLegalFacts: Record<
  | "services"
  | "locations"
  | "turnaround"
  | "fees"
  | "training"
  | "indemnity"
  | "medco"
  | "termsUrl"
  | "privacyUrl"
  | "termsApproved"
  | "privacyApproved",
  string | null
> = {
  /** Set to "confirmed" once he has agreed the report types and exclusions on the page. */
  services: "confirmed",
  /** The hospitals have agreed (Mr Pacheco, 25 December 2026). */
  locations: `At hospitals and clinics in ${clinicTownList()}. Elsewhere in England by agreement, with travel time and expenses charged. Mr Pacheco does not travel to Wales, Scotland or Northern Ireland, but claimants from there can be seen at the clinics.`,
  turnaround: "Within 21 working days of the examination, once we have the complete records",
  fees: "By quote before any work starts. The fee schedule is sent with each quote, or on request.",
  training: "Completed",
  indemnity: "In place, and covers medico-legal work",
  medco: "Not registered. Where the rules require a MedCo expert, please instruct through MedCo.",
  termsUrl: "/medico-legal/terms",
  /** Privacy information for claimants. */
  privacyUrl: "/medico-legal/privacy",
  /** Set to "approved" once Mr Pacheco has accepted the final terms. */
  termsApproved: null,
  /** Set to "approved" once the data protection adviser and Mr Pacheco have agreed the notice. */
  privacyApproved: null,
};

export const medicoLegalReady = Object.values(medicoLegalFacts).every((value) => value !== null);

export const MEDICO_LEGAL_EMAIL = "info@lincsknee.com";

/** First enquiry only. It asks for nothing that identifies the claimant, because it travels by ordinary email. */
const enquiryTemplate = `Please do not include the claimant's name, date of birth or medical details in this email, and do not attach records.

Firm or agency:
Your name and telephone number:
Your reference:
Acting for (claimant / defendant / joint instruction):
Type of report:
Date the report is needed:
Any court deadlines:
Approximate number of pages of records:
`;

export const medicoLegalEnquiryLink = `mailto:${MEDICO_LEGAL_EMAIL}?subject=${encodeURIComponent(
  "Medico-legal enquiry"
)}&body=${encodeURIComponent(enquiryTemplate.replace(/\n/g, "\r\n"))}`;
