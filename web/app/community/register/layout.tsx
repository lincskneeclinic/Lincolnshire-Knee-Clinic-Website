import { Metadata } from "next";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Join the Patient Community | Lincolnshire Knee Clinic",
  description: "Create a free account to take part in the Lincolnshire Knee Clinic patient community.",
  alternates: { canonical: `${SITE_URL}/community/register` },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
