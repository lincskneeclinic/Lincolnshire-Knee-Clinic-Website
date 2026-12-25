import { Metadata } from "next";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Forgotten Community Password | Lincolnshire Knee Clinic",
  description: "Ask for a link to reset your Lincolnshire Knee Clinic patient community password.",
  alternates: { canonical: `${SITE_URL}/community/forgot-password` },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
