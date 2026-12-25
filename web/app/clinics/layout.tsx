import { Metadata } from "next";
import { SITE_URL } from "@/lib/site";
import { COVERAGE_AREA, clinicTownList } from "@/data/clinics";

const DESC = `Mr Ricardo J Pacheco consults privately in ${clinicTownList()}. Knee clinics across ${COVERAGE_AREA}.`;

export const metadata: Metadata = {
  title: "Private Practice Locations | Lincolnshire Knee Clinic",
  description: DESC,
  alternates: {
    canonical: `${SITE_URL}/clinics`,
  },
  openGraph: {
    title: "Private Practice Locations | Lincolnshire Knee Clinic",
    description: DESC,
    url: `${SITE_URL}/clinics`,
    type: "website",
    images: [
      {
        url: `${SITE_URL}/brand/lkc-logo-k-transparent.png`,
        width: 800,
        height: 800,
        alt: "Lincolnshire Knee Clinic logo",
      },
    ],
  },
  twitter: {
    card: "summary",
    title: "Private Practice Locations | Lincolnshire Knee Clinic",
    description: DESC,
  },
};

export default function ClinicsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
