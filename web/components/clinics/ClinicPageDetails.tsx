import React from "react";
import Link from "next/link";
import { FaqAccordion } from "@/components/FaqAccordion";
import { LincolnKneeCare } from "@/components/clinics/LincolnKneeCare";
import { ClinicLocation } from "@/data/clinics";
import { conditionsData } from "@/data/conditions";
import { CONSULTANT_TITLE } from "@/data/consultant";
import { injectionsData } from "@/data/injections";
import { treatmentsData } from "@/data/treatments";

const linkClass = "text-sm font-semibold text-clinical-teal hover:underline";

function LinkList({ heading, links }: { heading: string; links: { href: string; label: string }[] }) {
  return (
    <div>
      <h3 className="font-sans text-base font-bold text-deep-navy mb-3">{heading}</h3>
      <ul className="space-y-2">
        {links.map((link) => (
          <li key={link.href}>
            <Link href={link.href} className={linkClass}>
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Booking, treatment links and common questions shown below the address card on a clinic's page. */
export function ClinicPageDetails({ clinic }: { clinic: ClinicLocation }) {
  const offersSurgery = clinic.services.includes("Surgical Procedures");
  const offersInjections = clinic.services.includes("Joint Injections");

  const faqs = [
    ...(clinic.clinicDays
      ? [
          {
            question: `When does Mr Pacheco see patients in ${clinic.town}?`,
            answer: `${clinic.clinicDays}. Clinics are not held every week, so please call ${clinic.phone} for the next available date.`,
          },
        ]
      : []),
    {
      question: "Do I need a GP referral?",
      answer:
        "If you are paying for yourself, you can usually book without one. Most private health insurers ask for a GP referral letter before they authorise a consultation, so please check with yours first.",
    },
    {
      question: "What should I bring?",
      answer:
        "Please bring a list of your current medicines and any previous scan results, such as X-ray or MRI reports. Shorts or loose clothing make it easier to examine your knee.",
    },
    {
      question: "Can I come for a second opinion?",
      answer:
        "Yes. If you have been recommended treatment elsewhere, Mr Pacheco can review your knee and any earlier scans, and talk through the options with you.",
    },
  ];

  return (
    <div className="space-y-10 mb-10">
      <section>
        <h2 className="font-serif text-2xl font-bold text-deep-navy mb-3">
          How to book in {clinic.town}
        </h2>
        <p className="text-base text-text-secondary leading-relaxed">
          Call {clinic.name} on{" "}
          <a href={`tel:${clinic.phone}`} className="font-bold text-clinical-teal hover:underline">
            {clinic.phone}
          </a>{" "}
          and ask for an appointment with Mr Pacheco.
          {clinic.clinicDays && ` Clinic times: ${clinic.clinicDays}.`} You can also read{" "}
          <Link
            href="/education/patient-guides/prepare-for-consultation"
            className="font-bold text-clinical-teal hover:underline"
          >
            how to prepare for your knee appointment
          </Link>
          .
        </p>
      </section>

      {clinic.id === "lincoln-private-hospital" && <LincolnKneeCare />}

      <section>
        <h2 className="font-serif text-2xl font-bold text-deep-navy mb-3">
          {clinic.id === "lincoln-private-hospital" ? "Conditions and treatments" : "Knee problems and treatments"}
        </h2>
        <p className="text-base text-text-secondary leading-relaxed mb-6">
          Mr Pacheco assesses knee pain, arthritis and sports injuries. He will explain what is
          causing your symptoms and which options may suit you. Many people do not need an operation.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          <LinkList
            heading="Knee conditions"
            links={Object.values(conditionsData).map((c) => ({
              href: `/conditions/${c.slug}`,
              label: c.name,
            }))}
          />
          {offersInjections && (
            <LinkList
              heading="Knee injections"
              links={injectionsData
                .filter((i) => i.slug !== "arthrosamid" || clinic.offersArthrosamid)
                .map((i) => ({ href: `/injections/${i.slug}`, label: i.title }))}
            />
          )}
          {offersSurgery && (
            <LinkList
              heading="Knee operations"
              links={Object.values(treatmentsData)
                .filter((t) => t.category === "surgical")
                .map((t) => ({ href: `/treatments/${t.slug}`, label: t.name }))}
            />
          )}
        </div>
      </section>

      <section>
        <h2 className="font-serif text-2xl font-bold text-deep-navy mb-3">About Mr Pacheco</h2>
        <p className="text-base text-text-secondary leading-relaxed">
          Mr Ricardo J Pacheco, FRCS (Tr &amp; Orth), is a {CONSULTANT_TITLE}. He has been an NHS
          consultant in northern Lincolnshire since 2011 and completed specialist knee fellowships in
          Bradford and Leicester. Read{" "}
          <Link href="/about" className="font-bold text-clinical-teal hover:underline">
            more about his training and experience
          </Link>{" "}
          or{" "}
          <Link href="/patient-reviews" className="font-bold text-clinical-teal hover:underline">
            what patients say
          </Link>
          .
        </p>
      </section>

      <section>
        <h2 className="font-serif text-2xl font-bold text-deep-navy mb-4">Common questions</h2>
        <FaqAccordion items={faqs} />
      </section>
    </div>
  );
}
