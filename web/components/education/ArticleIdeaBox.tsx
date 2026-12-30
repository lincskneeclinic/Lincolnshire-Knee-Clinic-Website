"use client";

import { useState } from "react";

/** A private suggestion for a future article. Only the clinic's staff see it. */
export function ArticleIdeaBox({ slug }: { slug: string }) {
  const [text, setText] = useState("");
  const [website, setWebsite] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState("");

  const send = async (event: React.FormEvent) => {
    event.preventDefault();
    setState("sending");
    setError("");
    try {
      const response = await fetch("/api/education-ideas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, text, website }),
      });
      const result = await response.json();
      if (!result.success) throw new Error(result.error);
      setState("sent");
    } catch (failure) {
      setError(failure instanceof Error && failure.message ? failure.message : "Sorry, that did not send.");
      setState("idle");
    }
  };

  return (
    <section className="bg-pale-clinical-blue/20 border border-border-clinical/30 rounded-xl p-5">
      {state === "sent" ? (
        <p role="status" className="text-sm font-semibold text-deep-navy text-center">
          Thank you. We read every suggestion.
        </p>
      ) : (
        <form onSubmit={send} className="space-y-3">
          <label htmlFor="article-idea" className="block text-base font-bold text-deep-navy">
            What should we write about next?
          </label>
          <p id="article-idea-note" className="text-sm text-text-secondary">
            Only our team sees this, and we can&apos;t reply to it. Please don&apos;t include your name or any
            personal medical details.
          </p>
          <textarea
            id="article-idea"
            aria-describedby="article-idea-note"
            rows={3}
            maxLength={500}
            required
            value={text}
            onChange={(event) => setText(event.target.value)}
            className="w-full px-3 py-2.5 text-base bg-white border border-border-clinical rounded-lg text-text-main focus:outline-none focus:border-clinical-teal resize-none"
          />
          <input
            type="text"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            value={website}
            onChange={(event) => setWebsite(event.target.value)}
            className="hidden"
          />
          {error && (
            <p role="alert" className="text-sm font-semibold text-status-error">
              {error}
            </p>
          )}
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={state === "sending"}
              className="bg-deep-navy hover:bg-clinical-teal text-white text-base font-bold px-4 py-2 rounded-lg transition-colors cursor-pointer disabled:opacity-50"
            >
              {state === "sending" ? "Sending…" : "Send suggestion"}
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
