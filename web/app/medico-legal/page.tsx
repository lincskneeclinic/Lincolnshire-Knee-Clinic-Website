import React from "react";
import { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Button } from "@/components/Button";
import { CredentialsGlance } from "@/components/CredentialsGlance";
import { FaqAccordion } from "@/components/FaqAccordion";
import { MedicoLegalEnquiryForm, RequestTermsButton } from "@/components/MedicoLegalEnquiryForm";
import { CONSULTANT_TITLE } from "@/data/consultant";
import {
  MEDICO_LEGAL_EMAIL,
  medicoLegalEnquiryLink,
  medicoLegalFacts,
} from "@/data/medicoLegal";
import { SITE_URL } from "@/lib/site";

const url = `${SITE_URL}/medico-legal`;
const title = "Medico-Legal Knee Reports | Mr Ricardo J Pacheco";
const description = `Independent medico-legal reports on knee injuries for solicitors and agencies across the UK, by Mr Ricardo J Pacheco, ${CONSULTANT_TITLE}.`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: url },
  openGraph: { title, description, url, type: "website" },
  twitter: { card: "summary", title, description },
};

const reportTypes = [
  {
    title: "Personal injury",
    text: "Examination, review of the records, and an opinion on the knee injury, its cause, recovery and likely long-term effects.",
  },
  {
    title: "Clinical negligence",
    text: "An opinion on standard of care, causation, or both, in knee surgery and the treatment of knee injuries.",
  },
  {
    title: "Records-only reports",
    text: "An opinion from the medical records and scans, or an early view on the merits of a case, without examining the claimant.",
  },
  {
    title: "Standard report structure",
    text: "Every report follows the rules of the court concerned. In England and Wales, that is Part 35 of the Civil Procedure Rules.",
  },
];

const accepted = [
  "Ligament injuries, including the ACL",
  "Meniscal and cartilage injuries",
  "Kneecap injuries and instability",
  "Arthritis after an injury, or made worse by one",
  "Knee replacement and other knee surgery",
  "Sports injuries of the knee",
];

const notAccepted = [
  "Cases about Mr Pacheco's own patients",
  "Cases where there is a conflict of interest that the parties have not accepted",
  "Injuries outside his knee practice, such as the spine or hand",
  "Work where payment depends on the result of the case",
];

const steps = [
  {
    title: "Send a short enquiry",
    text: "Tell us your firm, the type of report and your deadline. Please leave out the claimant's name and medical details at this stage.",
  },
  {
    title: "Conflict check and quote",
    text: "We ask you to send the parties' names by your firm's secure system. If there is no conflict, you receive a quote with the fee schedule, a date and the terms to accept.",
  },
  {
    title: "Send the instruction securely",
    text: "Share the letter of instruction, records and scans through your firm's or agency's secure portal or encrypted email. We download them from there.",
  },
  {
    title: "Assessment and report",
    text: "Mr Pacheco examines the claimant if needed, reviews the evidence and sends the signed report back by the same secure route.",
  },
];

const instructionChecklist = [
  "Names and contact details of the parties, and your reference",
  "Date of the incident and a short summary of the case",
  "The questions you want answered, and the purpose of the report",
  "Whether proceedings have started, with the court, claim number and track",
  "Dates for the hearing and for exchanging reports, and any court order",
  "GP and hospital records, in date order with page numbers",
  "X-rays and scans in a format that can be viewed",
  "The claimant's consent to the examination and to the use of their records",
];

// A summary of Mr Pacheco's terms of engagement. Change it whenever the terms change. No prices: those go with the quote.
const termsSummary = [
  {
    title: "Fees and quotes",
    points: [
      "The fee schedule comes with each quote, or on request",
      "Where a fee is a range, a fixed fee is confirmed before report work starts",
      "You are told before work is likely to exceed an agreed fee or estimate by more than 10%",
      "Fees do not depend on the outcome of the case",
      "VAT is added if the company is registered for it",
    ],
  },
  {
    title: "Payment",
    points: [
      "Invoices are due within 30 days, whether or not the case has settled",
      "By prior written agreement: 60 days (3% added) or 90 days (5% added)",
      "No payment at the end of the case",
      "Overdue invoices carry 2% interest a month and a £100 charge",
      "The instructing firm is directly responsible for the fees",
    ],
  },
  {
    title: "Cancellation and missed appointments",
    points: [
      "A charge applies to cancellation with less than 7 working days' notice, or non-attendance without notice",
      "It is waived if the examination is rebooked to take place within 28 days of the original date",
      "No further appointment is offered after a second non-attendance",
      "A cancelled report is charged for the work already done",
    ],
  },
  {
    title: "Appointments and reports",
    points: [
      "An appointment is normally offered within six weeks of complete instructions and records",
      "Reports within 21 working days of the examination, when records are complete",
      "Urgent reports, if available: 25% extra for 15 working days, 50% extra for 7",
      "Factual corrections notified within 20 working days are free",
      "You arrange and pay for any interpreter",
    ],
  },
  {
    title: "Court and conferences",
    points: [
      "Court attendance is charged by the full or half day",
      "Please give at least six weeks' notice of a hearing; less than 28 days adds a supplement",
      "Cancelled or adjourned hearings are charged as set out in the fee schedule",
      "Conferences, expert discussions and Part 35 questions are charged by the hour, one hour minimum",
    ],
  },
  {
    title: "Travel and expenses",
    points: [
      "Mileage, rail or flight, and parking are charged",
      "The first hour of travel for each appointment is free, there and back together; after that an hourly rate applies, one hour minimum",
      "No travel time is charged for court attendance or at the usual clinics",
      "Overnight stays and room hire are charged at cost, agreed in advance",
    ],
  },
  {
    title: "Records and confidentiality",
    points: [
      "Records must be sent securely, with a lawful basis to share them",
      "Records are destroyed or returned within 6 months of you confirming the case has ended",
      "The report, letters and invoices are kept for 7 years",
    ],
  },
  {
    title: "Agencies and other funding",
    points: [
      "Agencies: a fee agreement for each case, agreed in advance",
      "Legal aid and fixed expert rates: only by separate written agreement",
      "Instructions that must go through MedCo are not accepted",
    ],
  },
];

const faqs = [
  {
    question: "Do you act for claimants and defendants?",
    answer:
      "Yes. Instructions are accepted from either side, and as a single joint expert. The opinion is the same whoever is instructing, because an expert's first duty is to the court.",
  },
  {
    question: "Can I email you the medical records?",
    answer:
      "No. Please do not send records, or anything that identifies the claimant, by ordinary email, WhatsApp or the forms on this website. Once we have answered your first enquiry, please share them through your firm's secure portal or encrypted email.",
  },
  {
    question: "Can Mr Pacheco report on a patient he has treated?",
    answer:
      "Not as an independent expert. He may be able to provide a factual account of the treatment, with the patient's consent.",
  },
  {
    question: "Which rules do the reports follow?",
    answer:
      "Reports for civil claims in England and Wales are written to meet Part 35 of the Civil Procedure Rules and its Practice Direction. They are addressed to the court and include the required statement of truth. Scotland and Northern Ireland have their own rules, so please tell us which court is involved.",
  },
];

const Tick: React.FC = () => (
  <svg className="w-5 h-5 mt-0.5 shrink-0 text-clinical-teal" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} aria-hidden="true">
    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
  </svg>
);

const Cross: React.FC = () => (
  <svg className="w-5 h-5 mt-0.5 shrink-0 text-text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} aria-hidden="true">
    <path strokeLinecap="round" strokeLinejoin="round" d="M6 6l12 12M18 6L6 18" />
  </svg>
);

const SectionHeading: React.FC<{ label: string; title: string; children?: React.ReactNode }> = ({
  label,
  title: heading,
  children,
}) => (
  <div className="text-center max-w-3xl mx-auto mb-10 md:mb-12">
    <span className="text-xs md:text-sm font-bold uppercase tracking-widest text-clinical-teal block mb-3">
      {label}
    </span>
    <h2 className="font-serif text-2xl md:text-3xl lg:text-4xl font-bold text-deep-navy">{heading}</h2>
    {children && <div className="mt-4 text-base text-text-secondary leading-relaxed">{children}</div>}
  </div>
);

export default function MedicoLegalPage() {
  const facts = medicoLegalFacts;
  const details = [
    { label: "Where claimants are seen", value: facts.locations },
    { label: "Usual time to report", value: facts.turnaround },
    { label: "Fees", value: facts.fees },
    { label: "Expert witness training", value: facts.training },
    { label: "Professional indemnity", value: facts.indemnity },
    { label: "MedCo", value: facts.medco },
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: "Medico-legal knee reports",
    serviceType: "Medico-legal expert reports",
    description,
    url,
    areaServed: "United Kingdom",
    provider: { "@type": "Person", name: "Mr Ricardo J Pacheco", jobTitle: CONSULTANT_TITLE, url: `${SITE_URL}/about` },
  };

  return (
    <div className="flex flex-col font-sans">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <div className="max-w-7xl mx-auto px-6 md:px-8 pt-6 pb-2 w-full">
        <Breadcrumbs items={[{ label: "Medico-Legal Reports" }]} />
      </div>

      {/* Hero */}
      <section className="bg-gradient-to-br from-[#0B2D4D] via-[#003B5C] to-[#0A1F33] pt-14 pb-28 md:pt-20 md:pb-36 relative overflow-hidden w-full border-b-4 border-clinical-teal-bright">
        <div className="absolute top-0 right-0 w-96 h-96 bg-clinical-teal/15 rounded-full translate-x-12 -translate-y-12 blur-3xl" />
        <div className="max-w-7xl mx-auto px-6 md:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center relative z-10">
          <div className="lg:col-span-8 text-white">
            <span className="text-xs md:text-sm font-bold uppercase tracking-widest text-clinical-teal-bright block mb-3.5">
              For solicitors and agencies
            </span>
            <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold !text-white leading-tight">
              Medico-legal knee reports
            </h1>
            <div className="w-20 h-1.5 bg-clinical-teal rounded-full mt-5 mb-7" />
            <p className="text-lg md:text-xl text-[#DFF3F5] leading-relaxed max-w-2xl">
              Independent expert reports on knee injuries and knee surgery by Mr Ricardo J Pacheco,{" "}
              {CONSULTANT_TITLE}.
            </p>
            <p className="mt-4 text-base md:text-lg text-[#DFF3F5] leading-relaxed max-w-2xl">
              From 1 February 2027, instructions are accepted from across the UK. Claimants are usually seen in Lincolnshire and
              South Yorkshire. Mr Pacheco can also travel elsewhere in England, subject to his availability and travel
              fees. Claimants from Wales, Scotland and Northern Ireland are seen at his clinics in England.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row gap-3">
              <Button href="#instruct" variant="teal">
                Send an instruction
              </Button>
              <Button href="#terms" variant="secondary">
                Terms and conditions
              </Button>
            </div>
          </div>
          <div className="hidden lg:block lg:col-span-4">
            <div className="w-full max-w-[290px] ml-auto aspect-[3/4] rounded-2xl overflow-hidden border border-white/15 shadow-2xl">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/consultant/ricardo-pacheco.jpg"
                alt={`Mr Ricardo J Pacheco, ${CONSULTANT_TITLE}`}
                className="w-full h-full object-cover object-top"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white pb-12 w-full relative z-20">
        <CredentialsGlance isOverlapping />
        <p className="text-center mt-6 px-6">
          <Link href="/about" className="text-clinical-teal font-bold hover:underline">
            Read Mr Pacheco&apos;s full profile
          </Link>
        </p>
      </section>

      {/* Reports */}
      <section className="bg-pale-clinical-blue py-14 md:py-20 w-full border-y border-border-clinical/40">
        <div className="max-w-7xl mx-auto px-6 md:px-8">
          <SectionHeading label="Services" title="Knee injury and negligence reports">
          </SectionHeading>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {reportTypes.map((report) => (
              <div key={report.title} className="bg-white border border-border-clinical rounded-2xl p-6 shadow-sm">
                <h3 className="text-lg font-bold text-deep-navy mb-3">{report.title}</h3>
                <p className="text-base text-text-secondary leading-relaxed">{report.text}</p>
              </div>
            ))}
          </div>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white border border-border-clinical rounded-2xl p-6 md:p-8">
              <h3 className="text-lg font-bold text-deep-navy mb-4">Cases accepted</h3>
              <ul className="space-y-3 text-base text-text-secondary">
                {accepted.map((item) => (
                  <li key={item} className="flex gap-3">
                    <Tick />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="bg-white border border-border-clinical rounded-2xl p-6 md:p-8">
              <h3 className="text-lg font-bold text-deep-navy mb-4">Cases not accepted</h3>
              <ul className="space-y-3 text-base text-text-secondary">
                {notAccepted.map((item) => (
                  <li key={item} className="flex gap-3">
                    <Cross />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Practical details */}
      <section className="bg-white py-14 md:py-20 w-full">
        <div className="max-w-4xl mx-auto px-6">
          <SectionHeading label="At a glance" title="Practical details" />
          <dl className="border border-border-clinical rounded-2xl divide-y divide-border-clinical overflow-hidden">
            {details.map((detail) => (
              <div key={detail.label} className="grid grid-cols-1 sm:grid-cols-[260px_1fr] gap-1.5 sm:gap-6 px-6 py-4 sm:items-center">
                <dt className="text-base font-bold text-deep-navy">{detail.label}</dt>
                <dd className="text-base text-text-secondary">{detail.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Instructing */}
      <section id="instruct" className="scroll-mt-6 bg-pale-clinical-blue py-14 md:py-20 w-full border-y border-border-clinical/40">
        <div className="max-w-7xl mx-auto px-6 md:px-8">
          <SectionHeading label="How it works" title="Sending an instruction" />
          <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {steps.map((step, idx) => (
              <li key={step.title} className="bg-white border border-border-clinical rounded-2xl p-6 shadow-sm">
                <span className="w-10 h-10 rounded-full bg-clinical-teal text-white font-bold flex items-center justify-center mb-4" aria-hidden="true">
                  {idx + 1}
                </span>
                <h3 className="text-lg font-bold text-deep-navy mb-2">{step.title}</h3>
                <p className="text-base text-text-secondary leading-relaxed">{step.text}</p>
              </li>
            ))}
          </ol>

          <div id="enquiry" className="mt-10 mx-auto max-w-4xl scroll-mt-6 bg-white border border-border-clinical rounded-2xl px-6 py-8 md:p-12 shadow-sm">
            <h3 className="font-serif text-2xl md:text-3xl font-bold text-deep-navy text-center mb-6">Start with a short enquiry</h3>
            <MedicoLegalEnquiryForm emailLink={medicoLegalEnquiryLink} email={MEDICO_LEGAL_EMAIL} />
          </div>

          <div className="mt-10 grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white border border-border-clinical rounded-2xl p-6 md:p-8">
              <h3 className="text-lg font-bold text-deep-navy mb-4">What to include in the full instruction</h3>
              <ul className="space-y-3 text-base text-text-secondary">
                {instructionChecklist.map((item) => (
                  <li key={item} className="flex gap-3">
                    <Tick />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="bg-primary-navy text-white rounded-2xl p-6 md:p-10 flex flex-col items-center justify-center text-center">
              <h3 className="font-serif text-2xl font-bold !text-white mb-4">Sending names and records safely</h3>
              <p className="text-base text-[#DFF3F5] leading-relaxed">
                Do not send names, records or medical details by ordinary email, WhatsApp or the forms on this website.
                Once we have replied to your enquiry, please share them through your firm&apos;s secure portal or
                encrypted email.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Terms */}
      <section id="terms" className="scroll-mt-6 bg-white py-14 md:py-20 w-full">
        <div className="max-w-5xl mx-auto px-6">
          <SectionHeading label="Before you instruct" title="Terms and conditions">
            Here are the main points. We send the full terms with each quote, or you can ask for them now. Work starts
            only once you have accepted them.
          </SectionHeading>
          {/* items-start: opening one card does not stretch the one beside it */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
            {termsSummary.map((group) => (
              <details key={group.title} className="group border border-border-clinical rounded-2xl">
                <summary className="flex items-center justify-between gap-4 px-6 py-5 cursor-pointer list-none [&::-webkit-details-marker]:hidden rounded-2xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-clinical-teal">
                  <h3 className="text-lg font-bold text-deep-navy">{group.title}</h3>
                  <span className="text-2xl leading-none text-clinical-teal group-open:rotate-45 transition-transform" aria-hidden="true">
                    +
                  </span>
                </summary>
                <ul className="space-y-3 text-base text-text-secondary px-6 pb-6">
                  {group.points.map((point) => (
                    <li key={point} className="flex gap-3">
                      <Tick />
                      {point}
                    </li>
                  ))}
                </ul>
              </details>
            ))}
          </div>
          <p className="mt-6 text-center !text-sm text-text-secondary">
            This is a summary. The full terms are what apply.
          </p>
          <div className="mt-8 flex justify-center">
            <RequestTermsButton />
          </div>
        </div>
      </section>

      {/* Questions */}
      <section className="bg-pale-clinical-blue py-14 md:py-20 w-full border-t border-border-clinical/40">
        <div className="max-w-4xl mx-auto px-6">
          <SectionHeading label="Questions" title="Common questions from solicitors" />
          <FaqAccordion items={faqs} />
          <p className="mt-8 text-base text-text-secondary text-center">
            Looking for treatment instead?{" "}
            <Link href="/book-appointment" className="text-clinical-teal font-bold hover:underline">
              Book a patient appointment
            </Link>
          </p>
        </div>
      </section>
    </div>
  );
}
