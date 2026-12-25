import { Metadata } from "next";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Your Community Account | Lincolnshire Knee Clinic",
  description: "Manage your Lincolnshire Knee Clinic patient community account.",
  alternates: { canonical: `${SITE_URL}/community/account` },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
