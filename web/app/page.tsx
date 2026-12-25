import React from "react";
import { Metadata } from "next";
import { SITE_URL } from "@/lib/site";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { clinicLocations, clinicTownList } from "@/data/clinics";
import { GoogleReviewsBlock, StarRating } from "@/components/GoogleReviewsBlock";
import { getGoogleReviews } from "@/lib/googleReviews";
import { NewsBanner } from "@/components/NewsBanner";
import { getHomepageNews } from "@/lib/newsBannerStore";
import { CONSULTANT_TITLE } from "@/data/consultant";

export const metadata: Metadata = {
  title: "Lincolnshire Knee Clinic | Consultant-Led Knee Care",
  alternates: { canonical: `${SITE_URL}` },
  description:
    "Consultant-led specialist assessment and treatment for knee pain, arthritis, sports knee injuries, injections and knee replacement across Lincolnshire.",
  openGraph: {
    title: "Lincolnshire Knee Clinic | Consultant-Led Knee Care",
    description:
      "Consultant-led specialist assessment and treatment for knee pain, arthritis, sports knee injuries, injections and knee replacement across Lincolnshire.",
    url: "/",
    siteName: "Lincolnshire Knee Clinic",
    type: "website",
    locale: "en_GB",
    images: [
      {
        url: "/images/knee-clinic-hero.png",
        width: 1024,
        height: 1024,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Lincolnshire Knee Clinic | Consultant-Led Knee Care",
    description:
      "Consultant-led specialist assessment and treatment for knee pain, arthritis, sports knee injuries, injections and knee replacement across Lincolnshire.",
    images: ["/images/knee-clinic-hero.png"],
  },
};

export default async function Home() {
  const [googleReviews, news] = await Promise.all([getGoogleReviews(), getHomepageNews()]);
  return (
    <div className="flex flex-col min-h-screen">
      {/* Structured Data: sitewide MedicalClinic/Organization schema now lives in app/layout.tsx */}
      {/* News and announcements, managed in the staff portal. On phones and
          tablets it sits under the booking buttons instead (see below). */}
      {news && (
        <div className="hidden lg:block">
          <NewsBanner items={news.items} moving={news.moving} layout="strip" />
        </div>
      )}

      {/* 1. Rich Medical Navy-to-Blue Hero Section */}
      <section className="bg-gradient-to-br from-[#0B2D4D] via-[#003B5C] to-[#0A1F33] pt-7 pb-10 md:py-20 border-b border-border-clinical relative overflow-hidden">
        {/* Decorative subtle background highlights for premium depth */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-clinical-teal/15 rounded-full translate-x-12 -translate-y-12 blur-3xl"></div>
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-soft-blue/5 rounded-full -translate-x-12 translate-y-12 blur-3xl"></div>

        <div className="max-w-7xl mx-auto px-6 md:px-8 relative z-10">

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 lg:items-center">

            {/* Heading, booking buttons and clinic towns. On a phone the
                photo card sits between the heading and the buttons. */}
            <div className="contents lg:block lg:col-span-7">
              <div className="order-1">
                <span className="hidden sm:block text-sm font-bold uppercase tracking-widest text-clinical-teal-bright mb-3.5 font-sans">
                  Specialist Orthopaedic Practice
                </span>
                <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold !text-white leading-tight lg:mb-6">
                  Consultant-led knee care in Lincolnshire.
                </h1>
              </div>

              <div className="order-3">
                <p className="hidden lg:block font-sans text-xl text-[#DFF3F5] leading-relaxed mb-8">
                  Specialist assessment and treatment for knee pain, arthritis, sports knee injuries,
                  injections and knee replacement concerns.
                </p>

                <div className="flex flex-wrap gap-3 sm:gap-4">
                  <Button href="/book-appointment" variant="teal" className="flex-auto sm:flex-none !px-2 sm:!px-6 border-white/40">
                    Book Appointment
                  </Button>
                  <Button
                    href="/book-appointment#call-me-back"
                    className="flex-auto sm:flex-none !px-2 sm:!px-6 !bg-white hover:!bg-soft-blue !text-deep-navy"
                  >
                    Call me back
                  </Button>
                </div>

                {news && (
                  <div className="lg:hidden mt-6">
                    <NewsBanner items={news.items} moving={news.moving} layout="card" />
                  </div>
                )}

                <div className="mt-6 lg:mt-8">
                  <h2 className="font-sans text-base font-bold !text-white mb-2">Clinics in</h2>
                  <ul className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3">
                    {clinicLocations.map((clinic) => (
                      <li key={clinic.id}>
                        <Link
                          href={`/clinics/${clinic.id}`}
                          className="flex flex-col justify-center h-full min-h-[48px] px-3 py-1.5 rounded-lg border border-white/25 bg-white/5 hover:bg-white/15 text-white transition-colors focus-visible:!outline-white"
                        >
                          <span className="font-semibold leading-snug">{clinic.town}</span>
                          {clinic.opensLabel && (
                            <span className="!text-sm text-[#DFF3F5] leading-snug">{clinic.opensLabel}</span>
                          )}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>

                <p className="lg:hidden font-sans text-lg text-[#DFF3F5] leading-relaxed mt-6">
                  Specialist assessment and treatment for knee pain, arthritis, sports knee injuries,
                  injections and knee replacement concerns.
                </p>
              </div>
            </div>

            {/* Mr Pacheco's photo, title and Google rating */}
            <div className="order-2 lg:col-span-5 lg:justify-self-end w-full lg:max-w-sm flex lg:block rounded-xl overflow-hidden bg-white shadow-2xl">
              <div className="relative w-28 sm:w-40 lg:w-full shrink-0 min-h-[132px] sm:min-h-[200px] lg:h-[360px]">
                <Image
                  src="/images/consultant/ricardo-pacheco.jpg"
                  alt="Mr Ricardo J Pacheco"
                  fill
                  sizes="(max-width: 1024px) 160px, 400px"
                  className="object-cover object-top"
                  priority
                />
              </div>
              <div className="p-3.5 sm:p-5 self-center">
                <p className="font-serif text-lg lg:text-xl font-bold text-deep-navy leading-snug">
                  Mr Ricardo J Pacheco
                </p>
                <p className="text-text-secondary font-medium leading-snug mt-0.5">{CONSULTANT_TITLE}</p>
                {/* Google's live figures; left out if they can't be fetched */}
                {googleReviews && (
                  <Link
                    href="/patient-reviews"
                    className="mt-2 flex flex-wrap items-center gap-x-2 text-clinical-teal font-semibold hover:underline leading-snug"
                  >
                    <span className="font-bold text-deep-navy">{googleReviews.rating.toFixed(1)}</span>
                    <StarRating rating={googleReviews.rating} />
                    <span>
                      {googleReviews.count} Google {googleReviews.count === 1 ? "review" : "reviews"}
                    </span>
                  </Link>
                )}
              </div>
            </div>
          </div>

          {/* Full-width Divider */}
          <div className="mt-8 border-t border-white/10"></div>

          {/* Full-width Trust Markers — one row on wide screens */}
          <div className="mt-6 grid grid-cols-1 lg:grid-cols-3 gap-x-6 gap-y-2.5 text-xs font-semibold text-[#DFF3F5]">
            <span className="flex items-center gap-1.5">
              <svg className="w-4.5 h-4.5 text-clinical-teal-bright shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              GMC Specialist Register: 4145976
            </span>
            <span className="flex items-center gap-1.5">
              <svg className="w-4.5 h-4.5 text-clinical-teal-bright shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Clinical Lead for Elective Orthopaedics
            </span>
            <span className="flex items-center gap-1.5">
              <svg className="w-4.5 h-4.5 text-clinical-teal-bright shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Evidence-based practice
            </span>
          </div>

          {/* Full-width athlete experience text */}
          <p className="text-[#DFF3F5]/60 font-medium text-[11px] mt-4 text-center tracking-wide">
            Experience treating professional and recreational athletes across football, cycling, dance, motorsport and endurance sport.
          </p>
        </div>
      </section>

      {/* 2. Patient Assessment Pathways - White Background */}
      <section className="bg-white py-20 md:py-28 w-full border-b border-border-clinical">
        <div className="max-w-7xl mx-auto px-6 md:px-8">
          <div className="text-center max-w-3xl mx-auto mb-12 md:mb-16">
            <span className="text-xs md:text-sm font-bold uppercase tracking-widest text-clinical-teal block mb-3 font-sans">
              Begin Your Evaluation
            </span>
            <h2 className="font-serif text-2xl md:text-3xl lg:text-4xl font-bold text-deep-navy mb-4">
              Patient Assessment & Treatment Pathways
            </h2>
            <p className="font-sans text-base md:text-lg text-text-secondary leading-relaxed">
              Select the area that best matches what you are looking for. Explore symptoms, conditions, treatments and injection options.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
            <Card
              category="Pathways"
              title="Symptoms Hub"
              description="Explore common knee concerns such as locking, pain on stairs, clicking, or swelling to learn about potential underlying issues."
              href="/symptoms"
              linkText="View symptoms"
            />
            <Card
              category="Pathways"
              title="Conditions Hub"
              description="Detailed explanations of knee arthritis, meniscus tears, ACL injuries, patellofemoral pain, and kneecap instability."
              href="/conditions"
              linkText="View conditions"
            />
            <Card
              category="Pathways"
              title="Treatments Hub"
              description="Learn about surgical and non-surgical procedures, from total knee replacements to arthroscopy and physiotherapy."
              href="/treatments"
              linkText="View treatments"
            />
            <Card
              category="Pathways"
              title="Injections Hub"
              description="Information about clinical knee injections including Cortisone, Hyaluronic Acid, PRP, and Arthrosamid therapies."
              href="/injections"
              linkText="View injections"
            />
          </div>
        </div>
      </section>

      {/* 3. Dedicated Consultant Section - Pale Clinical Blue Background */}
      <section className="bg-pale-clinical-blue py-20 md:py-28 border-b border-border-clinical w-full">
        <div className="max-w-7xl mx-auto px-6 md:px-8">

          {/* Text only: the portrait is at the top of the page */}
          <div className="max-w-3xl mx-auto space-y-5">
            <span className="text-xs md:text-sm font-bold uppercase tracking-widest text-clinical-teal block font-sans">
              Clinical Leadership
            </span>
            <h2 className="font-serif text-3xl font-bold text-deep-navy">
              Mr Ricardo J Pacheco
            </h2>
            <p className="text-sm font-bold text-clinical-teal uppercase tracking-wider leading-none">
              {CONSULTANT_TITLE}
            </p>
            <div className="text-xs text-text-secondary space-y-1 font-semibold">
              <p>GMC Specialist Register: 4145976</p>
              <p>Qualifications: MB BS, MRCS, FRCS (Tr &amp; Orth), PG Cert (Sports Injuries)</p>
            </div>

            <p className="font-sans text-base md:text-lg text-text-secondary leading-relaxed">
              Lincolnshire Knee Clinic is consultant-led and focused on specialist assessment and treatment of knee pain,
              knee arthritis, sports knee injuries, injections and knee replacement concerns.
            </p>

            <p className="font-sans text-base text-text-secondary leading-relaxed">
              All clinical investigations and surgical procedures are coordinated and performed under strict consultant
              governance. We outline the clinical evidence, risk rates, and rehabilitation pathways in full, ensuring
              shared, informed decision-making.
            </p>

            <div className="flex flex-wrap gap-4 pt-2">
              <Button href="/about" variant="secondary">
                Meet Your Consultant
              </Button>
              <Button href="/professional-registrations" variant="secondary">
                Professional Registrations
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Injection & Treatment Pathways - White Background */}
      <section className="bg-white py-20 md:py-28 w-full border-b border-border-clinical">
        <div className="max-w-7xl mx-auto px-6 md:px-8">
          <div className="text-center max-w-3xl mx-auto mb-12 md:mb-16">
            <span className="text-xs md:text-sm font-bold uppercase tracking-widest text-clinical-teal block mb-3 font-sans">
              Advanced Clinical Care
            </span>
            <h2 className="font-serif text-2xl md:text-3xl lg:text-4xl font-bold text-deep-navy mb-4">
              Advanced Knee Injections & Treatments
            </h2>
            <p className="font-sans text-base md:text-lg text-text-secondary leading-relaxed">
              We offer evidence-based non-surgical injections and joint preservation procedures
              alongside major reconstructive knee surgeries.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            <div className="bg-soft-blue border border-border-clinical/30 rounded-xl p-8 flex flex-col justify-between shadow-[0_4px_20px_rgba(8,47,73,0.02)]">
              <div>
                <h3 className="font-sans text-xl font-bold text-deep-navy mb-3">Injection Therapies</h3>
                <p className="text-text-secondary text-sm md:text-base leading-relaxed mb-6">
                  Learn about joint lubrication and anti-inflammatory procedures, including Cortisone, Hyaluronic Acid,
                  Platelet-Rich Plasma (PRP), and Arthrosamid hydrogel injections.
                </p>
              </div>
              <Button href="/injections" variant="secondary" className="w-fit">
                Learn About Injections
              </Button>
            </div>

            <div className="bg-soft-blue border border-border-clinical/30 rounded-xl p-8 flex flex-col justify-between shadow-[0_4px_20px_rgba(8,47,73,0.02)]">
              <div>
                <h3 className="font-sans text-xl font-bold text-deep-navy mb-3">Surgical & Physical Treatments</h3>
                <p className="text-text-secondary text-sm md:text-base leading-relaxed mb-6">
                  Information on total and partial knee replacement options, knee arthroscopy, patella realignment,
                  and structured physiotherapy rehabilitation paths.
                </p>
              </div>
              <Button href="/treatments" variant="secondary" className="w-fit">
                Explore Treatments
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Clinic Locations - Pale Clinical Blue Background */}
      <section className="bg-pale-clinical-blue py-20 md:py-28 w-full border-b border-border-clinical">
        <div className="max-w-7xl mx-auto px-6 md:px-8">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <span className="text-xs md:text-sm font-bold uppercase tracking-widest text-clinical-teal block mb-3 font-sans">
              Local Access
            </span>
            <h2 className="font-serif text-2xl md:text-3xl lg:text-4xl font-bold text-deep-navy mb-4">
              Our Clinical Locations
            </h2>
            <p className="font-sans text-base text-text-secondary leading-relaxed">
              We consult face-to-face and administer injections at private hospitals and clinics in{" "}
              {clinicTownList()}.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {clinicLocations.map((clinic, idx) => (
              <div key={idx} className="bg-white border border-border-clinical rounded-xl p-6 shadow-sm flex flex-col justify-between">
                <div>
                  <span className="text-[10px] font-bold text-clinical-teal uppercase tracking-widest block mb-1">
                    Private Practice Location
                  </span>
                  <h3 className="font-sans text-base font-bold text-deep-navy mb-2">{clinic.name}, {clinic.town}</h3>
                  <p className="text-xs text-text-secondary leading-relaxed mb-4">
                    {clinic.services}
                  </p>
                </div>
                <Link href={`/clinics/${clinic.id}`} className="text-xs font-bold text-clinical-teal hover:underline flex items-center gap-1">
                  View clinic details &gt;
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5.5. Patient Reviews & Experiences Section - White Background */}
      <section className="bg-white py-20 md:py-28 w-full border-b border-border-clinical">
        <div className="max-w-7xl mx-auto px-6 md:px-8">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <span className="text-xs md:text-sm font-bold uppercase tracking-widest text-clinical-teal block mb-3 font-sans">
              Feedback & transparency
            </span>
            <h2 className="font-serif text-2xl md:text-3xl lg:text-4xl font-bold text-deep-navy mb-4">
              Patient Reviews & Experiences
            </h2>
            <p className="font-sans text-base text-text-secondary leading-relaxed">
              We value patient feedback and continuously strive to provide high-quality, consultant-led care.
            </p>
          </div>

          {googleReviews && googleReviews.reviews.length > 0 ? (
            <div className="max-w-4xl mx-auto">
              <GoogleReviewsBlock data={googleReviews} limit={3} />
              <div className="text-center mt-6">
                <Button href="/patient-reviews" variant="secondary">
                  Read more patient reviews
                </Button>
              </div>
            </div>
          ) : (
          <div className="max-w-2xl mx-auto bg-soft-blue border border-border-clinical/30 rounded-xl p-6 md:p-8 text-center shadow-[0_4px_20px_rgba(8,47,73,0.02)] animate-fadeIn">
            <div className="flex items-center justify-center gap-4 mb-4">
              <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center border border-border-clinical text-[#4285F4] font-bold shrink-0 shadow-sm animate-fadeIn" title="Google Reviews">
                G
              </div>
              <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center border border-border-clinical text-[#00AFC8] font-bold shrink-0 shadow-sm animate-fadeIn" title="iWantGreatCare Reviews">
                i
              </div>
            </div>
            <p className="text-text-secondary text-sm leading-relaxed mb-6">
              Patients can review the clinic on Google and iWantGreatCare. See where our reviews come from and how
              to leave your own.
            </p>
            <Button href="/patient-reviews" variant="secondary">
              About Our Patient Reviews
            </Button>
          </div>
          )}
        </div>
      </section>

      {/* Your Knee Care Journey Section */}
      <section className="bg-pale-clinical-blue py-20 w-full border-b border-border-clinical">
        <div className="max-w-7xl mx-auto px-6 md:px-8">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <span className="text-xs md:text-sm font-bold uppercase tracking-widest text-clinical-teal block mb-3 font-sans">
              Patient Care Pathway
            </span>
            <h2 className="font-serif text-2xl md:text-3xl lg:text-4xl font-bold text-deep-navy mb-4">
              Your Knee Care Journey
            </h2>
            <p className="font-sans text-base text-text-secondary leading-relaxed">
              We guide you through a clear, educational patient journey from identifying symptoms to understanding recovery.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-6">
            {[
              { step: "1", title: "Symptoms", desc: "Identify joint presentation.", href: "/symptoms" },
              { step: "2", title: "Conditions", desc: "Learn about diagnoses.", href: "/conditions" },
              { step: "3", title: "Treatments", desc: "Explore care options.", href: "/treatments" },
              { step: "4", title: "Recovery", desc: "Understand rehab phases.", href: "/recovery" },
              { step: "5", title: "Booking", desc: "Arrange an assessment.", href: "/book-appointment" }
            ].map((journeyStep, idx) => (
              <Link
                key={idx}
                href={journeyStep.href}
                className="bg-white border border-border-clinical hover:border-clinical-teal rounded-xl p-5 text-center flex flex-col justify-between items-center shadow-sm hover:shadow transition-all group focus-visible:outline focus-visible:outline-2 focus-visible:outline-clinical-teal focus-visible:outline-offset-2"
              >
                <div className="flex flex-col items-center">
                  <span className="w-8 h-8 rounded-full bg-clinical-teal text-white flex items-center justify-center font-serif text-sm font-bold mb-3">
                    {journeyStep.step}
                  </span>
                  <h3 className="font-sans text-xs md:text-sm font-bold text-deep-navy mb-1 group-hover:text-clinical-teal transition-colors">
                    {journeyStep.title}
                  </h3>
                  <p className="text-[11px] text-text-secondary leading-normal mb-3 font-medium">
                    {journeyStep.desc}
                  </p>
                </div>
                <span className="text-[10px] font-bold text-clinical-teal group-hover:underline">
                  View Guide &rarr;
                </span>
              </Link>
            ))}
          </div>

          <div className="text-center mt-10">
            <Button href="/clinical-knowledge-hub" variant="teal">
              Understand Your Knee Journey
            </Button>
          </div>
        </div>
      </section>

      {/* 6. Booking CTA Section - Warm Off-White Background */}
      <section className="bg-warm-off-white py-20 md:py-28 w-full border-b border-border-clinical">
        <div className="max-w-3xl mx-auto bg-white border border-border-clinical p-8 md:p-16 rounded-xl shadow-[0_4px_20px_rgba(36,59,83,0.04)] text-center">
          <h2 className="font-serif text-2xl md:text-3xl font-bold text-deep-navy mb-4">
            Arrange Your Consultation
          </h2>
          <p className="font-sans text-base text-text-secondary leading-relaxed mb-8">
            Arrange your consultation by calling the clinic reception at your chosen hospital, asking us to call you
            back, or messaging us on WhatsApp (administrative enquiries only).
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8 text-left">
            <div className="p-4 bg-soft-blue border border-border-clinical rounded-xl space-y-1">
              <div className="text-xs font-bold uppercase tracking-wider text-clinical-teal">💳 Self-Pay</div>
              <p className="text-xs text-text-secondary leading-relaxed">
                Self-refer and schedule a consultation directly, no GP referral required.
              </p>
            </div>
            <div className="p-4 bg-soft-blue border border-border-clinical rounded-xl space-y-1">
              <div className="text-xs font-bold uppercase tracking-wider text-clinical-teal">🛡️ Private Insurance</div>
              <p className="text-xs text-text-secondary leading-relaxed">
                Recognised by Bupa, AXA, Aviva &amp; Vitality. Obtain a pre-authorisation code before your appointment.
              </p>
            </div>
            <div className="p-4 bg-soft-blue border border-border-clinical rounded-xl space-y-1">
              <div className="text-xs font-bold uppercase tracking-wider text-clinical-teal">🏥 NHS e-Referral</div>
              <p className="text-xs text-text-secondary leading-relaxed">
                NHS patients can be referred via the NHS e-Referral (Choose &amp; Book) service.
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Button href="/book-appointment" variant="teal">
              How to Book
            </Button>
            <Button href="/book-appointment#call-me-back" variant="secondary">
              Call me back
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
