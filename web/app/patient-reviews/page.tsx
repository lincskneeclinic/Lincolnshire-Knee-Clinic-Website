import React from "react";
import { Metadata } from "next";
import { SITE_URL } from "@/lib/site";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { PageHeader } from "@/components/PageHeader";
import { ReviewPlatformCard } from "@/components/ReviewPlatformCard";
import { MedicalDisclaimerBlock } from "@/components/MedicalDisclaimerBlock";
import { Button } from "@/components/Button";
import { GoogleReviewsBlock } from "@/components/GoogleReviewsBlock";
import { getGoogleReviews } from "@/lib/googleReviews";

export const metadata: Metadata = {
  title: "Patient Reviews | Lincolnshire Knee Clinic",
  alternates: { canonical: `${SITE_URL}/patient-reviews` },
  description: "Read what patients say about Lincolnshire Knee Clinic on Google and iWantGreatCare, and how to leave your own review.",
};

// The clinic's Google Maps listing, used if the reviews can't be fetched from Google.
const GOOGLE_LISTING_URL = "https://maps.google.com/?cid=9521126154379825802";

export default async function PatientReviewsPage() {
  const googleReviews = await getGoogleReviews();
  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-10 md:py-16 font-sans">
      <Breadcrumbs items={[{ label: "Patient Reviews" }]} />

      <PageHeader
        category="Patient Feedback"
        title="Patient Reviews & Experiences"
        subtitle="Lincolnshire Knee Clinic values transparency and strives to deliver high-quality, consultant-led orthopaedic care."
      />

      {/* Platform Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8 max-w-4xl mx-auto my-10">
        <ReviewPlatformCard
          platformName="Google"
          description="Read the ratings and reviews patients have left for the clinic on Google."
          platformUrl={googleReviews?.allReviewsUrl ?? GOOGLE_LISTING_URL}
          rating={googleReviews ? `${googleReviews.rating.toFixed(1)} / 5` : undefined}
          reviewCount={googleReviews ? String(googleReviews.count) : undefined}
        />
        <ReviewPlatformCard
          platformName="iWantGreatCare"
          description="Read or leave a review of Mr Pacheco on iWantGreatCare, a website for patient feedback on doctors."
          platformUrl="https://www.iwantgreatcare.org/doctors/mr-ricardo-pacheco"
        />
      </div>

      {/* Featured Patient Comments */}
      <div className="bg-white border border-border-clinical rounded-xl p-6 md:p-8 my-8 shadow-sm">
        <h3 className="font-serif text-xl font-bold text-deep-navy mb-4">Featured Patient Comments</h3>
        {googleReviews && googleReviews.reviews.length > 0 ? (
          <GoogleReviewsBlock data={googleReviews} limit={5} fullText showAllReviewsButton />
        ) : (
          <p className="text-sm text-text-secondary leading-relaxed">
            Our Google reviews can&apos;t be shown here at the moment. You can read them on Google using the button above.
          </p>
        )}
      </div>

      {/* Where the reviews come from */}
      <div className="bg-warm-off-white border border-border-clinical/40 rounded-xl p-6 md:p-8 my-8">
        <h3 className="font-sans text-lg font-bold text-deep-navy mb-3">About These Reviews</h3>
        <ul className="list-disc pl-5 text-sm text-text-secondary leading-relaxed space-y-2">
          <li>The reviews on this page come from Google. We show them in full and do not edit them.</li>
          <li>
            Google gives websites up to five written reviews and chooses which ones. We do not pick them. The full list
            is on Google.
          </li>
          <li>Reviews on iWantGreatCare are not shown here. You can read them on its own website.</li>
          <li>Google and iWantGreatCare each have their own rules for accepting and checking reviews.</li>
        </ul>
      </div>

      {/* Leave a Review Section */}
      <div className="bg-soft-blue border border-border-clinical/30 rounded-xl p-6 md:p-8 my-8 text-center">
        <h3 className="font-serif text-xl font-bold text-deep-navy mb-2">Leave a Review</h3>
        <p className="text-sm text-text-secondary leading-relaxed max-w-xl mx-auto mb-6">
          Help other patients by sharing your experience. We welcome constructive feedback to help refine and improve our services.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
          <Button
            href="https://g.page/r/CYqSfdXK1SGEEBM/review"
            target="_blank"
            rel="noopener noreferrer"
            variant="secondary"
            className="min-w-[200px]"
          >
            Leave a Google Review
          </Button>
          <Button
            href="https://www.iwantgreatcare.org/doctors/mr-ricardo-pacheco"
            target="_blank"
            rel="noopener noreferrer"
            variant="teal"
            className="min-w-[200px]"
          >
            Leave an iWantGreatCare Review
          </Button>
        </div>
      </div>

      <div className="mt-8">
        <MedicalDisclaimerBlock />
      </div>
    </div>
  );
}
