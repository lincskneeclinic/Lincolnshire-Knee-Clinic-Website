import { clinicTownList } from "@/data/clinics";

/** Practical details for /medico-legal, as confirmed by Mr Pacheco (25 December 2026). */
export const medicoLegalFacts = {
  /** The hospitals have agreed. */
  locations: `At hospitals and clinics in ${clinicTownList()}. Elsewhere in England by agreement, with travel time and expenses charged. Mr Pacheco does not travel to Wales, Scotland or Northern Ireland, but claimants from there can be seen at the clinics.`,
  turnaround: "Within 21 working days of the examination, once we have the complete records",
  fees: "By quote before any work starts. The fee schedule is sent with each quote, or on request.",
  training: "Bond Solon expert witness training booked, January to May 2027",
  indemnity: "In place, and covers medico-legal work",
  medco: "Not currently registered. Where the rules require a MedCo expert, please instruct through MedCo.",
};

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
