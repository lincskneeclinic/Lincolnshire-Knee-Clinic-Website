import React from "react";
import type { GuideStep } from "@/types/visuals";

const toneClasses = {
  emergency: { card: "border-red-700 bg-red-50", title: "text-red-700" },
  urgent: { card: "border-amber-700 bg-orange-50", title: "text-amber-700" },
  "same-day": { card: "border-clinical-teal bg-clinical-teal/5", title: "text-clinical-teal" },
};

/** Short guide shown as text cards, sized to match the cards on the rest of the page. */
export const GuideCards: React.FC<{ steps: GuideStep[] }> = ({ steps }) => {
  if (steps.some((step) => step.tone)) {
    return (
      <ul className="space-y-3">
        {steps.map((step) => {
          const tone = toneClasses[step.tone ?? "same-day"];
          return (
            <li key={step.title} className={`border-l-4 rounded-lg px-4 py-3 ${tone.card}`}>
              <p className={`text-sm md:text-base font-bold ${tone.title}`}>{step.title}</p>
              <p className="text-sm text-deep-navy leading-relaxed font-medium mt-0.5">{step.text}</p>
            </li>
          );
        })}
      </ul>
    );
  }

  return (
    <ol className={`grid grid-cols-1 sm:grid-cols-2 gap-4 ${steps.length > 4 ? "lg:grid-cols-3" : ""}`}>
      {steps.map((step, idx) => (
        <li key={step.title} className="bg-white border border-border-clinical/80 p-4 rounded-xl shadow-sm flex items-start gap-3">
          <span className="w-6 h-6 rounded-full bg-clinical-teal flex items-center justify-center font-bold text-xs text-white shrink-0">
            {idx + 1}
          </span>
          <div>
            <p className="text-sm font-bold text-deep-navy leading-6">{step.title}</p>
            <p className="text-sm text-text-secondary leading-relaxed font-medium">{step.text}</p>
          </div>
        </li>
      ))}
    </ol>
  );
};
