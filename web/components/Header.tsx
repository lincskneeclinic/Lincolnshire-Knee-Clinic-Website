"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "./Button";
import { clinicLocations } from "@/data/clinics";

const navigation = [
  {
    name: "Knee Problems",
    links: [
      { name: "Symptoms", href: "/symptoms" },
      { name: "Conditions", href: "/conditions" },
      { name: "Symptom Checker", href: "/symptom-checker" },
    ],
  },
  {
    name: "Treatments",
    links: [
      { name: "All Treatments", href: "/treatments" },
      { name: "Injections", href: "/injections" },
      { name: "Scans and Diagnostics", href: "/diagnostics" },
      { name: "Recovery", href: "/recovery" },
    ],
  },
  {
    name: "About Mr Pacheco",
    links: [
      { name: "Profile", href: "/about" },
      { name: "Patient Reviews", href: "/patient-reviews" },
      { name: "Research", href: "/research" },
      { name: "Medico-Legal Reports", href: "/medico-legal" },
    ],
  },
  {
    name: "Advice",
    links: [
      { name: "Articles", href: "/education" },
      { name: "Newsletter", href: "/newsletter" },
      { name: "Community", href: "/community" },
    ],
  },
  {
    name: "Clinics & Contact",
    links: [
      { name: "Our Clinics", href: "/clinics" },
      { name: "Contact Us", href: "/contact" },
    ],
  },
];

const CALL_MENU = "call";

const trackEvent = (eventType: "call_now" | "book_appointment") => {
  fetch("/api/events", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ eventType }),
  }).catch(() => {});
};

const Chevron: React.FC<{ open: boolean }> = ({ open }) => (
  <svg
    className={`w-4 h-4 shrink-0 transition-transform ${open ? "rotate-180" : ""}`}
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={2.5}
    aria-hidden="true"
  >
    <path strokeLinecap="round" strokeLinejoin="round" d="M6 9l6 6 6-6" />
  </svg>
);

const PhoneIcon: React.FC = () => (
  <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M3 5a2 2 0 012-2h3.28a1 1 0 01.95.68l1.5 4.5a1 1 0 01-.5 1.2l-2.26 1.14a11 11 0 005.52 5.52l1.13-2.26a1 1 0 011.21-.5l4.49 1.5a1 1 0 01.68.95V19a2 2 0 01-2 2h-1C9.72 21 3 14.28 3 6V5z"
    />
  </svg>
);

export const Header: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<string | null>(null); // desktop dropdown or the clinic phone list
  const [openGroup, setOpenGroup] = useState<string | null>(null); // section expanded in the phone menu
  const [logoError, setLogoError] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const pathname = usePathname();

  // Lock page scroll behind the drawer while it's open — standard off-canvas
  // nav behaviour, and also means the backdrop can't reveal a scrolled-away
  // page underneath.
  useEffect(() => {
    if (mobileMenuOpen) {
      const previousOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = previousOverflow;
      };
    }
  }, [mobileMenuOpen]);

  // Close on route change — otherwise the menus stay open over the new page.
  useEffect(() => {
    setMobileMenuOpen(false);
    setOpenMenu(null);
    setOpenGroup(null);
  }, [pathname]);

  // Dropdowns also close on Escape, on a click elsewhere, and when keyboard focus leaves.
  useEffect(() => {
    if (!openMenu) return;
    const closeIfOutside = (e: Event) => {
      const menu = headerRef.current?.querySelector(`[data-menu="${openMenu}"]`);
      if (!menu?.contains(e.target as Node)) setOpenMenu(null);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      headerRef.current?.querySelector<HTMLButtonElement>(`[data-menu="${openMenu}"] button`)?.focus();
      setOpenMenu(null);
    };
    document.addEventListener("pointerdown", closeIfOutside);
    document.addEventListener("focusin", closeIfOutside);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", closeIfOutside);
      document.removeEventListener("focusin", closeIfOutside);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [openMenu]);

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);
  const toggleMenu = (name: string) => setOpenMenu((current) => (current === name ? null : name));
  const callOpen = openMenu === CALL_MENU;

  return (
    <header
      ref={headerRef}
      className={`relative w-full ${mobileMenuOpen ? "z-[60]" : "z-40"} bg-white border-b border-border-clinical shadow-[0_2px_15px_rgba(0,43,69,0.03)]`}
    >
      <div className="max-w-[1600px] mx-auto px-3 sm:px-6 md:px-8 lg:px-16 xl:px-6 py-3.5 sm:py-4 flex items-center justify-between gap-2 sm:gap-4">
        {/* Logo Lockup - Left Side */}
        <Link
          href="/"
          className="flex items-center gap-2 sm:gap-3 shrink-0 group focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-clinical-teal"
          aria-label="Lincolnshire Knee Clinic — home"
        >
          <div className="w-8 h-8 sm:w-10 sm:h-10 flex items-center justify-center overflow-hidden shrink-0">
            {logoError ? (
              // Clean fall-back abstract teal K SVG if image has error
              <svg
                className="w-8 h-8 sm:w-9 sm:h-9 text-clinical-teal"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M6 3v18" />
                <path d="M18 4l-10 8 10 8" />
              </svg>
            ) : (
              <img
                src="/brand/lkc-logo-k-transparent.png"
                alt=""
                aria-hidden="true"
                className="w-8 h-8 sm:w-10 sm:h-10 object-contain"
                onError={() => setLogoError(true)}
              />
            )}
          </div>
          <div className="font-serif text-[11px] min-[380px]:text-sm sm:text-base md:text-lg lg:text-base xl:text-lg 2xl:text-xl font-bold text-deep-navy tracking-tight leading-none whitespace-nowrap">
            {/* Two lines where the header is tight: the smallest phones and smaller laptops */}
            Lincolnshire{" "}
            <br className="hidden max-[359px]:inline xl:max-[1439px]:inline" />
            Knee Clinic
          </div>
        </Link>

        {/* Main navigation: each heading opens a short list */}
        <nav className="hidden xl:flex items-center gap-1 min-[1440px]:gap-3" aria-label="Main navigation">
          {navigation.map((group, idx) => {
            const open = openMenu === group.name;
            const active = group.links.some((link) => isActive(link.href));
            return (
              <div key={group.name} className="relative" data-menu={group.name}>
                <button
                  type="button"
                  onClick={() => toggleMenu(group.name)}
                  aria-expanded={open}
                  aria-controls={`nav-menu-${idx}`}
                  className={`flex items-center gap-1 min-h-[44px] px-2 font-sans text-base font-semibold whitespace-nowrap border-b-2 transition-colors cursor-pointer ${
                    open || active
                      ? "text-deep-navy border-clinical-teal"
                      : "text-text-secondary border-transparent hover:text-deep-navy"
                  }`}
                >
                  {group.name}
                  <Chevron open={open} />
                </button>
                <ul
                  id={`nav-menu-${idx}`}
                  hidden={!open}
                  className="absolute left-0 top-full mt-2 min-w-[230px] bg-white border border-border-clinical rounded-xl shadow-xl p-2"
                >
                  {group.links.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        onClick={() => setOpenMenu(null)}
                        aria-current={pathname === link.href ? "page" : undefined}
                        className={`flex items-center min-h-[44px] px-3 rounded-md font-sans text-base font-semibold hover:bg-soft-blue hover:text-deep-navy ${
                          isActive(link.href) ? "bg-soft-blue text-deep-navy" : "text-text-secondary"
                        }`}
                      >
                        {link.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </nav>

        {/* Call, Book and the phone menu button - Far Right */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {/* Lists the clinic receptions, because they take the bookings. The
              clinic's own mobile is for WhatsApp: it often can't be answered. */}
          <div data-menu={CALL_MENU}>
            <button
              type="button"
              onClick={() => toggleMenu(CALL_MENU)}
              aria-expanded={callOpen}
              aria-controls="call-menu"
              className="flex items-center gap-1.5 min-h-[44px] px-3 rounded-lg border border-clinical-teal text-clinical-teal hover:bg-soft-blue font-sans text-base font-semibold whitespace-nowrap transition-colors cursor-pointer"
            >
              <PhoneIcon />
              Call<span className="sr-only sm:not-sr-only xl:max-[1439px]:sr-only"> a clinic</span>
            </button>
            <div
              id="call-menu"
              hidden={!callOpen}
              className="absolute top-full inset-x-3 sm:left-auto sm:right-6 sm:w-[400px] mt-2 bg-white border border-border-clinical rounded-xl shadow-xl p-3"
            >
              <p className="px-2 pb-2 font-sans font-bold text-deep-navy">Call your nearest clinic to book</p>
              <ul className="space-y-2">
                {clinicLocations.map((clinic) => (
                  <li key={clinic.id}>
                    <a
                      href={`tel:${clinic.phone.replace(/\s/g, "")}`}
                      onClick={() => trackEvent("call_now")}
                      className="flex items-center justify-between gap-3 min-h-[56px] px-3 py-1.5 rounded-lg bg-soft-blue hover:bg-border-clinical/60 text-deep-navy"
                    >
                      <span className="leading-snug">
                        <span className="block font-bold">{clinic.town}</span>
                        <span className="block !text-sm text-text-secondary">{clinic.name}</span>
                        {clinic.clinicDays && (
                          <span className="block !text-sm text-text-secondary">{clinic.clinicDays}</span>
                        )}
                      </span>
                      <span className="font-bold text-clinical-teal whitespace-nowrap">{clinic.phone}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Visibility is controlled by this wrapper, not a "hidden" class on
              Button itself — Button's baseStyle hardcodes "inline-flex"
              unconditionally, which wins the same-specificity conflict over
              a "hidden" override passed via className regardless of source
              order, silently keeping the button visible at every width. */}
          <div className="hidden md:block">
            <Button
              href="/book-appointment"
              onClick={() => trackEvent("book_appointment")}
              className="py-2 !px-3 !min-h-[44px] whitespace-nowrap"
              variant="teal"
            >
              Book Appointment
            </Button>
          </div>

          {/* Mobile Menu Hamburger Button */}
          <button
            type="button"
            className="xl:hidden min-w-[44px] min-h-[44px] flex items-center justify-center text-deep-navy rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-clinical-teal"
            onClick={() => {
              setOpenMenu(null);
              setMobileMenuOpen(true);
            }}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-menu"
            aria-label="Open navigation menu"
          >
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        </div>
      </div>

      {/* Backdrop — dims the rest of the page instead of covering it solid,
          so the page is still visible behind the drawer. Clicking it closes
          the menu. Always rendered (not conditionally mounted) so the
          opacity transition can actually animate; pointer-events disabled
          while hidden so it doesn't block clicks on the page underneath. */}
      <div
        className={`xl:hidden fixed inset-0 bg-deep-navy/50 transition-opacity duration-300 z-[45] ${
          mobileMenuOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
        onClick={() => setMobileMenuOpen(false)}
        aria-hidden="true"
      />

      {/* Mobile/Tablet Drawer — a left-side box over a dimmed page, not a
          full-width opaque panel, so the rest of the page stays visible
          behind it. Always rendered (off-screen via translate-x when
          closed) so the slide-in/out can transition smoothly. */}
      <div
        id="mobile-menu"
        className={`xl:hidden fixed top-0 left-0 w-[75%] sm:w-[50%] md:w-[35%] min-w-[240px] max-w-[320px] max-h-[92dvh] rounded-br-2xl bg-white shadow-2xl z-50 flex flex-col transition-transform duration-300 ease-out ${
          mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
        inert={!mobileMenuOpen}
        role="dialog"
        aria-modal="true"
        aria-label="Site navigation"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-border-clinical shrink-0">
          <span className="font-serif text-lg font-bold text-deep-navy">Menu</span>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="min-w-[40px] min-h-[40px] flex items-center justify-center text-text-secondary hover:text-deep-navy rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-clinical-teal"
            aria-label="Close navigation menu"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto py-2.5 px-3 flex flex-col gap-3">
          <nav aria-label="Mobile navigation">
            {navigation.map((group, idx) => {
              const open = openGroup === group.name;
              return (
                <div key={group.name} className="border-b border-border-clinical/60">
                  <button
                    type="button"
                    onClick={() => setOpenGroup(open ? null : group.name)}
                    aria-expanded={open}
                    aria-controls={`mobile-group-${idx}`}
                    className="w-full flex items-center justify-between min-h-[48px] px-3 font-sans text-base font-bold text-deep-navy cursor-pointer"
                  >
                    {group.name}
                    <Chevron open={open} />
                  </button>
                  <ul id={`mobile-group-${idx}`} hidden={!open} className="pb-2">
                    {group.links.map((link) => (
                      <li key={link.href}>
                        <Link
                          href={link.href}
                          onClick={() => setMobileMenuOpen(false)}
                          aria-current={pathname === link.href ? "page" : undefined}
                          className={`flex items-center min-h-[44px] pl-6 pr-3 rounded-md font-sans text-base font-semibold ${
                            isActive(link.href) ? "bg-soft-blue text-deep-navy" : "text-text-secondary hover:bg-warm-off-white"
                          }`}
                        >
                          {link.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
            <Link
              href="/urgent-advice"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center min-h-[48px] px-3 font-sans text-base font-bold text-status-error"
            >
              Urgent Advice
            </Link>
          </nav>

          <Button
            href="/book-appointment"
            className="w-full justify-center shadow-md"
            variant="teal"
            onClick={() => setMobileMenuOpen(false)}
          >
            Book Appointment
          </Button>
        </div>
      </div>
    </header>
  );
};
