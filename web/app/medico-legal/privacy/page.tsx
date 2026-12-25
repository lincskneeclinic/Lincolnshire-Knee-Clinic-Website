import React from "react";
import { Metadata } from "next";
import { MedicoLegalDocument } from "@/components/MedicoLegalDocument";
import { medicoLegalFacts } from "@/data/medicoLegal";
import { SITE_URL } from "@/lib/site";

const draft = medicoLegalFacts.privacyApproved === null;

export const metadata: Metadata = {
  title: "Privacy Notice for Claimants | Mr Ricardo J Pacheco",
  description: "How your information is used when Mr Ricardo J Pacheco writes a medico-legal report about you.",
  alternates: { canonical: `${SITE_URL}/medico-legal/privacy` },
  ...(draft ? { robots: { index: false, follow: false } } : {}),
};

const sections = [
  {
    "title": "About this notice",
    "blocks": [
      "This notice is for you if Mr Ricardo J Pacheco has been asked to write an expert report about your knee injury or treatment for a legal case."
    ]
  },
  {
    "title": "Who is responsible for your information",
    "blocks": [
      "Knee Surgery Limited, trading as Lincolnshire Knee Clinic, is responsible for the information used to prepare the report (the “controller”). ICO registration number: {{the company’s number, to be obtained}}. You can write to info@lincsknee.com. Please do not put medical details in an ordinary email.",
      "The solicitor, insurer or agency that asked for the report is responsible for its own use of your information and has its own privacy notice."
    ]
  },
  {
    "title": "What we use, and where it comes from",
    "blocks": [
      [
        "From the solicitor, insurer or agency: your name, date of birth and contact details, the letter of instruction, and documents about the case.",
        "From your GP, hospitals and other care providers, usually through the solicitor or agency: medical records, X-rays and scans.",
        "From you: what you tell Mr Pacheco at the appointment, and what he finds when he examines you."
      ],
      "This includes information about your health. It may also cover your work, daily life and other people mentioned in the documents."
    ]
  },
  {
    "title": "Why we use it, and the legal reasons",
    "blocks": [
      "We use it to check for conflicts of interest, arrange your appointment, prepare the report, answer questions about it and give evidence if the court asks.",
      "The law allows this because there is a legitimate interest in providing independent expert evidence for a legal case. We may use health information because it is needed to make, pursue or defend a legal claim.",
      "This appointment is for a report and not for treatment. Mr Pacheco’s first duty is to the court."
    ]
  },
  {
    "title": "Who sees it",
    "blocks": [
      [
        "The solicitor, insurer or agency that asked for the report. They may share it with the other side, barristers, other experts and the court.",
        "Clinic or hospital staff who help to arrange your appointment.",
        "Microsoft, which provides our business email and secure storage, including backup, under contract.",
        "Anyone else we must share it with by law or by court order."
      ],
      "Mr Pacheco prepares all reports himself and does not use a secretarial service.",
      "We do not sell your information or use it for marketing. No decisions about you are made by computer alone."
    ]
  },
  {
    "title": "Where it is kept, and for how long",
    "blocks": [
      "Files are kept on an encrypted computer that only Mr Pacheco can open, with an encrypted backup in Microsoft OneDrive, in the clinic’s business account. If information leaves the UK, we use the safeguards that UK law requires.",
      "We keep the report, letters and our notes for 7 years after the case ends, then securely destroy them. We destroy or return copies of your medical records 6 months after the case ends."
    ]
  },
  {
    "title": "Your rights",
    "blocks": [
      "You can ask us to:",
      [
        "give you a copy of your information",
        "correct information that is wrong",
        "delete it, or limit how we use it"
      ],
      "Some of these rights are limited in legal cases. If we cannot do what you ask, we will tell you why, unless the law stops us.",
      "You also have the right to object to how we use your information. Write to info@lincsknee.com and tell us why."
    ]
  },
  {
    "title": "If you are unhappy",
    "blocks": [
      "Write to info@lincsknee.com. We will acknowledge a data protection complaint within 30 days, look into it, and tell you the outcome without undue delay.",
      "You can also complain to the Information Commissioner’s Office at ico.org.uk/make-a-complaint or on 0303 123 1113."
    ]
  }
];

export default function ClaimantPrivacyPage() {
  return (
    <MedicoLegalDocument
      crumb="Privacy for claimants"
      title="Privacy notice for claimants"
      subtitle="How we use your information in a medico-legal report."
      draft={draft}
      sections={sections}
    />
  );
}
