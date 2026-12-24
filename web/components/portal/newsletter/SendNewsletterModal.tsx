"use client";

import React, { useState } from "react";
import { PortalModal } from "@/components/portal/ui";
import { formatLondonDateTime, londonTimeToDate } from "@/lib/londonTime";

interface Subscriber {
  name: string;
  email: string;
  primary_interest?: string;
}

interface SendNewsletterModalProps {
  newsletter: { status: "draft" | "sent"; recipientsCount?: number; dateSent?: string };
  subject: string;
  subscribers: Subscriber[];
  topic: string;
  onTopicChange: (value: string) => void;
  /** One subscriber's email, or "all". */
  patient: string;
  onPatientChange: (value: string) => void;
  isBusy: boolean;
  onClose: () => void;
  onSend: (expectedCount: number) => void;
  onSchedule: (sendAt: string) => void;
}

const people = (count: number) => `${count} ${count === 1 ? "person" : "people"}`;
const interestOf = (subscriber: Subscriber) => subscriber.primary_interest || "General Knee Health";

export function SendNewsletterModal({
  newsletter,
  subject,
  subscribers,
  topic,
  onTopicChange,
  patient,
  onPatientChange,
  isBusy,
  onClose,
  onSend,
  onSchedule,
}: SendNewsletterModalProps) {
  const [when, setWhen] = useState<"now" | "later">("now");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("09:00");
  const [checked, setChecked] = useState(false);
  const [openedAt] = useState(() => Date.now());

  const isResend = newsletter.status === "sent";
  const isLater = when === "later" && !isResend;
  const recipients = isLater
    ? subscribers
    : patient !== "all"
      ? subscribers.filter((s) => s.email === patient)
      : topic === "all"
        ? subscribers
        : subscribers.filter((s) => interestOf(s) === topic);
  const sendAt = isLater ? londonTimeToDate(date, time) : null;
  const isPast = sendAt !== null && sendAt.getTime() <= openedAt;
  const canConfirm = checked && recipients.length > 0 && !isBusy && (!isLater || (sendAt !== null && !isPast));

  // Any change to who or when needs a fresh tick.
  const change = <T,>(apply: (value: T) => void) => (value: T) => {
    setChecked(false);
    apply(value);
  };
  const changeWhen = change(setWhen);
  const changeTopic = change(onTopicChange);
  const changePatient = change(onPatientChange);

  const choice = (label: string, isOn: boolean, onClick: () => void) => (
    <button
      type="button"
      aria-pressed={isOn}
      onClick={onClick}
      className={`flex-1 min-h-10 px-3 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
        isOn ? "bg-clinical-teal border-clinical-teal text-white" : "border-portal-border/20 text-portal-text/80 hover:bg-portal-text/10"
      }`}
    >
      {label}
    </button>
  );
  const field = "w-full min-h-10 bg-portal-surface border border-portal-border/20 text-portal-text text-sm rounded-lg p-2 focus:outline-none focus:border-clinical-teal";

  return (
    <PortalModal isOpen maxWidth="lg">
      <div role="dialog" aria-modal="true" aria-label="Send newsletter" className="space-y-4 max-h-[80vh] overflow-y-auto text-sm text-portal-text">
        <div>
          <h3 className="font-serif text-lg font-bold">{isResend ? "Send this newsletter again?" : "Send this newsletter?"}</h3>
          <p className="text-portal-text/80 mt-1">{subject}</p>
        </div>

        {isResend && (
          <p className="text-xs text-amber-300 bg-amber-500/10 border border-amber-500/25 rounded-lg p-3">
            This already went to {people(newsletter.recipientsCount ?? 0)}
            {newsletter.dateSent ? ` on ${formatLondonDateTime(newsletter.dateSent)}` : ""}. Anyone you choose below may get it twice.
          </p>
        )}

        {!isResend && (
          <div className="space-y-2">
            <p className="text-xs font-bold">When?</p>
            <div className="flex gap-2">
              {choice("Send now", !isLater, () => changeWhen("now"))}
              {choice("Schedule for later", isLater, () => changeWhen("later"))}
            </div>
            {isLater && (
              <div className="grid grid-cols-2 gap-2">
                <label className="text-xs space-y-1">
                  <span className="block">Date</span>
                  <input type="date" value={date} onChange={(e) => change(setDate)(e.target.value)} className={`${field} portal-date-field`} />
                </label>
                <label className="text-xs space-y-1">
                  <span className="block">Time (UK)</span>
                  <input type="time" value={time} onChange={(e) => change(setTime)(e.target.value)} className={`${field} portal-date-field`} />
                </label>
                {isPast && <p role="alert" className="col-span-2 text-xs text-amber-300">That time has already passed.</p>}
              </div>
            )}
          </div>
        )}

        {!isLater && (
          <div className="space-y-2">
            <p className="text-xs font-bold">Who gets it?</p>
            <div className="flex gap-2">
              {choice("Subscribers", patient === "all", () => changePatient("all"))}
              {choice("One person", patient !== "all", () => changePatient(subscribers[0]?.email ?? "none"))}
            </div>
            {patient === "all" ? (
              <select aria-label="Which subscribers" value={topic} onChange={(e) => changeTopic(e.target.value)} className={field}>
                <option value="all">All subscribers ({subscribers.length})</option>
                {Array.from(new Set(subscribers.map(interestOf))).map((interest) => (
                  <option key={interest} value={interest}>
                    Interested in {interest} ({subscribers.filter((s) => interestOf(s) === interest).length})
                  </option>
                ))}
              </select>
            ) : (
              <select aria-label="Which person" value={patient} onChange={(e) => changePatient(e.target.value)} className={field}>
                {subscribers.length === 0 && <option value="none">No subscribers found</option>}
                {subscribers.map((s) => (
                  <option key={s.email} value={s.email}>
                    {s.name} ({s.email})
                  </option>
                ))}
              </select>
            )}
          </div>
        )}

        <div className="bg-portal-surface-alt border border-portal-border/15 rounded-xl p-4 space-y-2">
          <p className="text-2xl font-bold">{people(recipients.length)}</p>
          <p className="text-xs text-portal-text/80">
            {isLater
              ? sendAt && !isPast
                ? `This is today's number. It goes to everyone subscribed on ${formatLondonDateTime(sendAt)}.`
                : "This is today's number. Choose a date and time."
              : "will receive this email straight away. It can't be taken back."}
          </p>
          {recipients.length > 0 && (
            <details className="text-xs">
              <summary className="cursor-pointer font-semibold">See who</summary>
              <ul className="mt-2 max-h-32 overflow-y-auto space-y-1">
                {recipients.map((s) => (
                  <li key={s.email}>
                    {s.name} ({s.email})
                  </li>
                ))}
              </ul>
            </details>
          )}
          {!isResend && <p className="text-xs text-portal-text/80">It will also appear on the Past Newsletters page of your website.</p>}
        </div>

        <label className="flex gap-3 items-start text-xs cursor-pointer">
          <input type="checkbox" checked={checked} onChange={(e) => setChecked(e.target.checked)} className="mt-0.5 w-4 h-4 accent-clinical-teal" />
          <span>I have checked a test email and I am ready to {isLater ? "schedule" : "send"} this newsletter.</span>
        </label>

        <div className="flex gap-3">
          <button type="button" onClick={onClose} disabled={isBusy} className="flex-1 min-h-11 rounded-xl text-xs font-semibold border border-portal-border/20 hover:bg-portal-text/10 cursor-pointer disabled:opacity-50">
            Go back
          </button>
          <button
            type="button"
            disabled={!canConfirm}
            onClick={() => (isLater ? onSchedule(sendAt!.toISOString()) : onSend(recipients.length))}
            className="flex-1 min-h-11 rounded-xl text-xs font-bold bg-clinical-teal hover:bg-clinical-teal-hover text-white cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {isBusy ? "Please wait..." : isLater ? "Schedule newsletter" : `Send to ${people(recipients.length)}`}
          </button>
        </div>
      </div>
    </PortalModal>
  );
}
