import { Metadata } from "next";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Reset Your Community Password | Lincolnshire Knee Clinic",
  description: "Choose a new password for your Lincolnshire Knee Clinic patient community account.",
  alternates: { canonical: `${SITE_URL}/community/reset-password` },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
