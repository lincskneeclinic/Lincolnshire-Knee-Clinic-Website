"use client";

import React, { useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { UrgentAdviceBanner } from "@/components/UrgentAdviceBanner";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { MobileActionBar } from "@/components/MobileActionBar";
import { ProactivePagePrompt } from "@/components/ProactivePagePrompt";
import { PageInterestCapture } from "@/components/PageInterestCapture";
import { ClarityAnalytics } from "@/components/ClarityAnalytics";
import { GoogleAnalytics } from "@/components/GoogleAnalytics";
import { NoAnalyticsGuard } from "@/components/NoAnalyticsGuard";
import { ActionClickTracker } from "@/components/ActionClickTracker";
import { CookieConsentBanner } from "@/components/CookieConsentBanner";
import { isAnalyticsFreePath } from "@/lib/analyticsRules";
import { isStaffPreview } from "@/lib/staffPreview";

// Routes that should render fullscreen without the global header/footer/banner
const FULLSCREEN_ROUTES = ["/portal/clinician-intake", "/portal/business"];

export const LayoutShell: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const pathname = usePathname();
  // Always false on the server, so the first render matches what it sent
  const isPreview = useSyncExternalStore(() => () => {}, isStaffPreview, () => false);
  const isFullscreen = FULLSCREEN_ROUTES.some((route) =>
    pathname.startsWith(route)
  );

  if (isFullscreen) {
    return (
      <>
        <NoAnalyticsGuard />
        {/* Tells Microsoft Clarity to hide all content, as a second safeguard */}
        <main
          id="main-content"
          className="portal-palette flex-1 flex flex-col focus:outline-none"
          tabIndex={-1}
          data-clarity-mask="True"
        >
          {children}
        </main>
      </>
    );
  }

  const analyticsFree = isAnalyticsFreePath(pathname);

  return (
    <>
      {analyticsFree && <NoAnalyticsGuard />}
      <ClarityAnalytics />
      <GoogleAnalytics />
      <ActionClickTracker />
      {/* WCAG 2.1 AA Keyboard Access skip link */}
      <a href="#main-content" className="skip-link">
        Skip to Main Content
      </a>

      {/* Global Urgent Advice Banner */}
      <UrgentAdviceBanner />

      {/* Global Navigation Header */}
      <Header />

      {/* Main Content Area */}
      <main
        id="main-content"
        className="flex-1 flex flex-col focus:outline-none"
        tabIndex={-1}
        data-clarity-mask={analyticsFree ? "True" : undefined}
      >
        {children}
      </main>

      {/* Global Footer */}
      <Footer />

      {/* WhatsApp button on wider screens, and the Call, WhatsApp and Book bar
          on phones. Left off the medico-legal page, where solicitors must not
          send case details by WhatsApp. The spacer keeps the bar off the end
          of the footer. */}
      {!isPreview && !pathname?.startsWith("/medico-legal") && (
        <>
          <div aria-hidden="true" data-action-bar-space className="md:hidden h-[65px] bg-deep-navy" />
          <WhatsAppButton />
          <MobileActionBar />
        </>
      )}

      {/* Pop-ups are left off the staff preview, where they would cover the page */}
      {!isPreview && (
        <>
          {/* Proactive "need help?" nudge on specific pages (e.g. booking) */}
          <ProactivePagePrompt />

          {/* Quiet, dismissible email-interest capture on specific pages (e.g. treatments) */}
          <PageInterestCapture />

          {/* UK GDPR Cookie Consent Banner */}
          <CookieConsentBanner />
        </>
      )}
    </>
  );
};
