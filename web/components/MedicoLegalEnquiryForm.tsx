"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/Button";
import {
  OTHER_REPORT,
  emptyEnquiry,
  enquiryActingFor,
  enquiryMaxLength,
  enquiryProblem,
  enquiryRecordPages,
  enquiryReportTypes,
  type MedicoLegalEnquiry,
} from "@/lib/medicoLegalEnquiry";
import { londonToday } from "@/lib/newsBanner";

const fieldStyle =
  "w-full min-h-[48px] border border-text-muted rounded-lg px-3 py-2.5 bg-white text-base text-text-main focus:border-clinical-teal";

type Field = keyof MedicoLegalEnquiry;

interface EnquiryFormProps {
  /** Ready-made email, for people who would rather not use the form. */
  emailLink: string;
  email: string;
}

/** Asks about the firm and the work only. Never add claimant or health questions: this is emailed through Brevo. */
const REQUEST_TERMS_EVENT = "medico-legal:request-terms";

/** Takes them to the form, set to ask for the terms only. */
export const RequestTermsButton: React.FC = () => (
  <Button href="#enquiry" variant="teal" onClick={() => window.dispatchEvent(new Event(REQUEST_TERMS_EVENT))}>
    Request our terms
  </Button>
);

export const MedicoLegalEnquiryForm: React.FC<EnquiryFormProps> = ({ emailLink, email }) => {
  const [enquiry, setEnquiry] = useState(emptyEnquiry);
  const [termsOnly, setTermsOnly] = useState(false);
  const [wantsNews, setWantsNews] = useState(false);
  const [website, setWebsite] = useState(""); // honeypot — real users never see or fill this
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const messageRef = useRef<HTMLDivElement>(null);

  // Move to the message, so it is seen on a phone and read out by screen readers.
  useEffect(() => {
    if (sent || error) messageRef.current?.focus();
  }, [sent, error]);

  useEffect(() => {
    const requestTerms = () => {
      setTermsOnly(true);
      setSent(false);
      setError("");
    };
    window.addEventListener(REQUEST_TERMS_EVENT, requestTerms);
    return () => window.removeEventListener(REQUEST_TERMS_EVENT, requestTerms);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const trimmed = Object.fromEntries(
      Object.entries(enquiry).map(([key, value]) => [key, value.trim()])
    ) as unknown as MedicoLegalEnquiry;
    if (trimmed.reportType !== OTHER_REPORT) trimmed.otherReport = "";
    const problem = enquiryProblem(trimmed, termsOnly);
    if (problem) {
      setError(problem);
      return;
    }

    setSending(true);
    try {
      const res = await fetch("/api/medico-legal-enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          // Nothing about a case goes with a request for the terms
          ...(termsOnly
            ? { ...emptyEnquiry, firm: trimmed.firm, name: trimmed.name, email: trimmed.email, phone: trimmed.phone }
            : trimmed),
          termsOnly,
          wantsNews,
          website,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) setSent(true);
      else setError(data.error || "We couldn't send your enquiry. Please email us instead.");
    } catch {
      setError("We couldn't send your enquiry. Please check your connection, or email us instead.");
    } finally {
      setSending(false);
    }
  };

  const field = (name: Field) => ({
    id: `enquiry-${name}`,
    name,
    value: enquiry[name],
    maxLength: enquiryMaxLength[name],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => setEnquiry({ ...enquiry, [name]: e.target.value }),
    className: fieldStyle,
  });

  const label = (name: Field, text: string, optional = false) => (
    <label htmlFor={`enquiry-${name}`} className="block font-semibold text-text-main mb-1">
      {text}
      {optional && <span className="font-normal text-text-secondary"> (optional)</span>}
    </label>
  );

  const select = (name: Field, choices: string[], required = true) => (
    <select
      id={`enquiry-${name}`}
      name={name}
      required={required}
      value={enquiry[name]}
      onChange={(e) => setEnquiry({ ...enquiry, [name]: e.target.value })}
      className={fieldStyle}
    >
      <option value="">Please choose</option>
      {choices.map((choice) => (
        <option key={choice} value={choice}>{choice}</option>
      ))}
    </select>
  );

  const datePicker = (name: Field) => (
    <input
      type="date"
      {...field(name)}
      maxLength={undefined}
      // Set when used, because the page itself is built ahead of time
      onFocus={(e) => {
        e.currentTarget.min = londonToday();
      }}
      // Opens the calendar from anywhere in the box, not only its small icon
      onClick={(e) => {
        try {
          e.currentTarget.showPicker();
        } catch {
          // Older browsers: the box still works by typing or with its own icon
        }
      }}
    />
  );

  if (sent) {
    return (
      <div ref={messageRef} tabIndex={-1} role="status" className="text-center text-text-secondary">
        <p className="font-bold text-deep-navy text-lg mb-1">
          Thank you. We have your {termsOnly ? "request" : "enquiry"}.
        </p>
        <p>
          {termsOnly
            ? "We will email you our terms and conditions."
            : "We will reply by email. Please wait for our reply before you send the parties' names or any records."}
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate data-clarity-mask="True">
      <p className="mb-8 rounded-xl bg-soft-blue border border-border-clinical px-5 py-4 text-base text-text-main text-center">
        <strong>Please protect the claimant.</strong>{" "}
        Do not type the claimant&apos;s name or any medical details in
        this form.
      </p>

      <fieldset className="mb-8">
        <legend className="sr-only">What would you like to do?</legend>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {[
            { value: false, text: "Ask about a case" },
            { value: true, text: "Request our terms only" },
          ].map((choice) => (
            <label
              key={choice.text}
              className={`flex items-center justify-center gap-3 rounded-xl border px-4 py-3 text-base font-semibold text-deep-navy cursor-pointer ${
                termsOnly === choice.value ? "border-clinical-teal bg-soft-blue" : "border-border-clinical"
              }`}
            >
              <input
                type="radio"
                name="enquiry-kind"
                checked={termsOnly === choice.value}
                onChange={() => {
                  setTermsOnly(choice.value);
                  setError("");
                }}
                className="w-5 h-5 shrink-0 accent-clinical-teal"
              />
              {choice.text}
            </label>
          ))}
        </div>
      </fieldset>

      {error && (
        <div
          ref={messageRef}
          tabIndex={-1}
          role="alert"
          className="mb-6 p-4 text-center rounded-lg bg-status-error-bg text-status-error border border-status-error/30 font-semibold"
        >
          {error}
        </div>
      )}

      <div aria-hidden="true" className="absolute opacity-0 pointer-events-none h-0 w-0 overflow-hidden -z-10">
        <label htmlFor="enquiry-website">Leave this field blank</label>
        <input
          type="text"
          id="enquiry-website"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
        <div>
          {label("firm", "Firm or agency")}
          <input type="text" autoComplete="organization" required {...field("firm")} />
        </div>
        <div>
          {label("name", "Your name")}
          <input type="text" autoComplete="name" required {...field("name")} />
        </div>
        <div>
          {label("email", "Your email")}
          <input type="email" autoComplete="email" required {...field("email")} />
        </div>
        <div>
          {label("phone", "Your phone number", true)}
          <input type="tel" autoComplete="tel" {...field("phone")} />
        </div>
        {!termsOnly && (
          <>
            <div>
              {label("actingFor", "Acting for")}
              {select("actingFor", enquiryActingFor)}
            </div>
            <div>
              {label("reportType", "Type of report")}
              {select("reportType", enquiryReportTypes)}
              {enquiry.reportType === OTHER_REPORT && (
                <div className="mt-6">
                  {label("otherReport", "Please type the report you need")}
                  <input type="text" required {...field("otherReport")} />
                </div>
              )}
            </div>
            <div>
              {label("neededBy", "Date the report is needed", true)}
              {datePicker("neededBy")}
            </div>
            <div>
              {label("courtDeadline", "Next court deadline", true)}
              {datePicker("courtDeadline")}
            </div>
            <div>
              {label("recordPages", "Pages of records", true)}
              {select("recordPages", enquiryRecordPages, false)}
            </div>
            <div>
              {label("reference", "Your reference", true)}
              <input type="text" autoComplete="off" aria-describedby="enquiry-reference-hint" {...field("reference")} />
              <p id="enquiry-reference-hint" className="mt-1 !text-sm text-text-secondary">
                Leave this blank if it contains the claimant&apos;s name.
              </p>
            </div>
          </>
        )}
      </div>

      <label className="mt-8 flex items-start gap-3 text-base text-text-main cursor-pointer">
        <input
          type="checkbox"
          checked={wantsNews}
          onChange={(e) => setWantsNews(e.target.checked)}
          className="mt-1 w-5 h-5 shrink-0 accent-clinical-teal"
        />
        <span>
          Email me occasional news about Mr Pacheco&apos;s medico-legal services. You can stop at any time.{" "}
          <span className="text-text-secondary">(optional)</span>
        </span>
      </label>

      <div className="mt-8 text-center">
        <Button type="submit" variant="teal" disabled={sending} className="w-full sm:w-auto sm:min-w-[260px]">
          {sending ? "Sending..." : termsOnly ? "Request terms" : "Send enquiry"}
        </Button>
      </div>
      <p className="mt-5 !text-sm text-text-secondary text-center">
        We use these details to answer you, and keep your name, firm, email and phone number for future work
        together. See our{" "}
        <Link href="/privacy-policy" className="text-clinical-teal font-semibold underline">
          Privacy Policy
        </Link>
        . If you prefer, email{" "}
        <a href={emailLink} className="text-clinical-teal font-semibold underline break-words">
          {email}
        </a>
        .
      </p>
    </form>
  );
};
