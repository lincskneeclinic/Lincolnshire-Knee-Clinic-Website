"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/Button";
import { clinicLocations } from "@/data/clinics";
import { callbackClinics, callbackFunding, isValidPhone } from "@/lib/callback";
import { trackAction } from "@/lib/trackAction";

const phoneOnlyClinics = clinicLocations.filter((c) => c.bookByPhone);

const fieldStyle =
  "w-full min-h-[48px] border border-text-muted rounded-lg px-3 py-2.5 bg-white text-base text-text-main focus:border-clinical-teal";
const labelStyle = "block font-semibold text-text-main mb-1";

/** Asks only for contact details. Never add health questions: this is emailed through Brevo. */
export const CallbackForm: React.FC = () => {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [clinic, setClinic] = useState("");
  const [funding, setFunding] = useState("");
  const [website, setWebsite] = useState(""); // honeypot — real users never see or fill this
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const messageRef = useRef<HTMLDivElement>(null);

  const phoneOnlyClinic = phoneOnlyClinics.find((c) => c.id === clinic);

  // Move to the message, so it is seen on a phone and read out by screen readers.
  useEffect(() => {
    if (sent || error) messageRef.current?.focus();
  }, [sent, error]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!name.trim() || !clinic || !funding) {
      setError("Please fill in all four boxes.");
      return;
    }
    if (!isValidPhone(phone.trim())) {
      setError("Please enter a full phone number, including the area code.");
      return;
    }

    setSending(true);
    try {
      const res = await fetch("/api/callback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone: phone.trim(), clinic, funding, website }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setSent(true);
        trackAction("callback_request");
      } else setError(data.error || "We couldn't send your request. Please call the clinic instead.");
    } catch {
      setError("We couldn't send your request. Please check your connection, or call the clinic instead.");
    } finally {
      setSending(false);
    }
  };

  return (
    <section
      id="call-me-back"
      aria-labelledby="call-me-back-title"
      className="my-8 scroll-mt-6 bg-soft-blue border border-border-clinical rounded-xl p-5 md:p-8"
    >
      <h2 id="call-me-back-title" className="font-serif text-2xl font-bold text-deep-navy mb-2">
        Call me back
      </h2>

      {sent ? (
        <div ref={messageRef} tabIndex={-1} role="status" className="text-text-secondary">
          <p className="font-bold text-deep-navy text-lg mb-1">Thank you. We have your request.</p>
          <p>
            We aim to call you within two working days. If you need urgent help before then, call 999 in an emergency
            or NHS 111 for urgent advice.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate data-clarity-mask="True">
          <p className="text-text-secondary mb-5">
            Leave your number and we will ring you to help arrange an appointment. Please do not use this form for
            urgent medical problems.
          </p>

          {error && (
            <div
              ref={messageRef}
              tabIndex={-1}
              role="alert"
              className="mb-4 p-3 rounded-lg bg-status-error-bg text-status-error border border-status-error/30 font-semibold"
            >
              {error}
            </div>
          )}

          <div aria-hidden="true" className="absolute opacity-0 pointer-events-none h-0 w-0 overflow-hidden -z-10">
            <label htmlFor="callback-website">Leave this field blank</label>
            <input
              type="text"
              id="callback-website"
              tabIndex={-1}
              autoComplete="off"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="callback-name" className={labelStyle}>Your name</label>
              <input
                type="text"
                id="callback-name"
                autoComplete="name"
                required
                maxLength={120}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={fieldStyle}
              />
            </div>
            <div>
              <label htmlFor="callback-phone" className={labelStyle}>Phone number</label>
              <input
                type="tel"
                id="callback-phone"
                autoComplete="tel"
                required
                maxLength={40}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className={fieldStyle}
              />
            </div>
            <div>
              <label htmlFor="callback-clinic" className={labelStyle}>Preferred clinic</label>
              <select
                id="callback-clinic"
                required
                value={clinic}
                onChange={(e) => {
                  setClinic(e.target.value);
                  setError("");
                }}
                className={fieldStyle}
              >
                <option value="">Please choose</option>
                {callbackClinics.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
                {phoneOnlyClinics.map((c) => (
                  <option key={c.id} value={c.id}>{`${c.town} (${c.name})`}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="callback-funding" className={labelStyle}>How are you paying?</label>
              <select
                id="callback-funding"
                required
                value={funding}
                onChange={(e) => setFunding(e.target.value)}
                className={fieldStyle}
              >
                <option value="">Please choose</option>
                {callbackFunding.map((f) => (
                  <option key={f} value={f}>{f}</option>
                ))}
              </select>
            </div>
          </div>

          {phoneOnlyClinic ? (
            <div role="status" className="mt-5 p-4 rounded-lg bg-white border border-border-clinical">
              <p className="text-text-secondary mb-3">
                {phoneOnlyClinic.town} appointments are booked with the hospital directly
                {phoneOnlyClinic.clinicDays && ` (${phoneOnlyClinic.clinicDays})`}.
              </p>
              <Button href={`tel:${phoneOnlyClinic.phone.replace(/\s/g, "")}`} variant="teal">
                Call {phoneOnlyClinic.phone}
              </Button>
            </div>
          ) : (
            <>
              <Button type="submit" variant="teal" disabled={sending} className="mt-5 w-full md:w-auto">
                {sending ? "Sending..." : "Ask us to call you"}
              </Button>
              <p className="mt-3 !text-sm text-text-secondary">
                We use these details only to call you about an appointment. See our{" "}
                <Link href="/privacy-policy" className="text-clinical-teal font-semibold underline">
                  Privacy Policy
                </Link>
                .
              </p>
            </>
          )}
        </form>
      )}
    </section>
  );
};
