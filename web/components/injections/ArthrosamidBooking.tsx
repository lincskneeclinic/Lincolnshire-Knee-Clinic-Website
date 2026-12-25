import React from "react";
import Link from "next/link";
import { clinicLocations, clinicTitle } from "@/data/clinics";

/**
 * Where and how to book, shown on the Arthrosamid page. Kept out of
 * data/injections.ts so that changing it never cancels the clinical sign-off.
 */
export function ArthrosamidBooking() {
  const offering = clinicLocations.filter((clinic) => clinic.offersArthrosamid);

  return (
    <section id="where-to-book" className="scroll-mt-8 space-y-4">
      <h2 className="font-serif text-2xl font-bold text-deep-navy">
        Where can I have an Arthrosamid injection near me?
      </h2>
      <p className="text-sm md:text-base text-text-secondary leading-relaxed font-medium">
        Mr Pacheco offers Arthrosamid injections in {offering.map((c) => c.town).join(" and ")}. The
        first step is a consultation. He will examine your knee, look at any scans and explain
        whether the injection is likely to suit you, or whether another treatment would be better.
        The injection is not given at this first visit. If it suits you, it is ordered for you and
        you come back to have it, usually 5 to 7 days later.
      </p>
      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {offering.map((clinic) => (
          <li key={clinic.id} className="bg-white border border-border-clinical p-5 rounded-xl">
            <Link
              href={`/clinics/${clinic.id}`}
              className="block font-bold text-base text-clinical-teal hover:underline"
            >
              {clinicTitle(clinic)}
            </Link>
            {clinic.clinicDays && (
              <span className="block text-sm text-text-secondary mt-1">{clinic.clinicDays}</span>
            )}
            <a
              href={`tel:${clinic.phone.replace(/\s/g, "")}`}
              className="inline-block text-base font-semibold text-deep-navy hover:underline mt-2"
            >
              Call {clinic.phone}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
