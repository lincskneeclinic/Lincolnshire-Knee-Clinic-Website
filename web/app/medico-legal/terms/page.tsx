import React from "react";
import { Metadata } from "next";
import { MedicoLegalDocument } from "@/components/MedicoLegalDocument";
import { medicoLegalFacts } from "@/data/medicoLegal";
import { medicoLegalTerms } from "@/data/medicoLegalTerms";
import { SITE_URL } from "@/lib/site";

const draft = medicoLegalFacts.termsApproved === null;

export const metadata: Metadata = {
  title: "Medico-Legal Terms of Engagement | Mr Ricardo J Pacheco",
  description: "Terms of engagement for solicitors and agencies instructing Mr Ricardo J Pacheco for medico-legal knee reports.",
  alternates: { canonical: `${SITE_URL}/medico-legal/terms` },
  ...(draft ? { robots: { index: false, follow: false } } : {}),
};

export default function MedicoLegalTermsPage() {
  return (
    <MedicoLegalDocument
      crumb="Terms"
      title="Terms of Engagement"
      subtitle="For instructions received on or after 1 February 2027. Services are provided through Knee Surgery Limited (company no. 13932382), trading as Lincolnshire Knee Clinic, The Corndrier, Scotterthorpe, Gainsborough, Lincolnshire DN21 3JL. The fee schedule is sent with each quote, or on request."
      draft={draft}
      sections={medicoLegalTerms}
    />
  );
}
