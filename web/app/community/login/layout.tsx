import { Metadata } from "next";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Community Log In | Lincolnshire Knee Clinic",
  description: "Log in to the Lincolnshire Knee Clinic patient community to start a discussion or reply to one.",
  alternates: { canonical: `${SITE_URL}/community/login` },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
