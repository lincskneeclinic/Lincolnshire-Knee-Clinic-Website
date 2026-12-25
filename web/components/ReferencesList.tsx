import React from "react";
import { parseEvidenceSource, withoutRepeats, type EvidenceReference } from "@/lib/evidenceSources";

interface ReferencesListProps {
  staticReferences?: (string | EvidenceReference)[];
  evidenceSource?: string;
  defaultReferences?: string[];
  title?: string;
}

export const ReferencesList: React.FC<ReferencesListProps> = ({
  staticReferences,
  evidenceSource,
  defaultReferences = [],
  title = "References",
}) => {
  // Helper to turn inline URLs into clickable links
  const renderClickableText = (text: string) => {
    const urlRegex = /(https?:\/\/[^\s)]+)/g;
    const parts = text.split(urlRegex);
    return parts.map((part, i) => {
      if (part.match(urlRegex)) {
        return (
          <a
            key={i}
            href={part}
            target="_blank"
            rel="noopener noreferrer"
            className="text-clinical-teal hover:underline break-all"
          >
            {part}
          </a>
        );
      }
      return <span key={i}>{part}</span>;
    });
  };

  const parsedEvidence = evidenceSource ? parseEvidenceSource(evidenceSource) : [];

  // Convert staticReferences into normalized { text, url } objects
  const normalizedStatic: EvidenceReference[] = [];
  if (staticReferences && staticReferences.length > 0) {
    staticReferences.forEach((ref) => {
      if (typeof ref === "string") {
        normalizedStatic.push({ text: ref });
      } else {
        normalizedStatic.push(ref);
      }
    });
  }

  // The page's own references come first, so a saved source that repeats one is left out.
  const references = withoutRepeats([...normalizedStatic, ...parsedEvidence]);
  const hasReferences = references.length > 0;

  if (!hasReferences && defaultReferences.length === 0) {
    return null;
  }

  return (
    <section id="references" className="scroll-mt-8 border-t border-border-clinical/30 pt-6 text-xs text-text-muted leading-relaxed space-y-2.5">
      <span className="block text-xs font-bold uppercase tracking-wider text-text-muted mb-2.5">
        {title}
      </span>
      <ol className="list-decimal pl-5 space-y-1.5 font-medium">
        {references.map((ref, idx) => (
          <li key={`reference-${idx}`}>
            {ref.url ? (
              <a
                href={ref.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-clinical-teal hover:underline"
              >
                {ref.text}
              </a>
            ) : (
              <>{renderClickableText(ref.text)}</>
            )}
          </li>
        ))}
        {!hasReferences &&
          defaultReferences.map((ref, idx) => (
            <li key={`default-${idx}`}>
              <>{renderClickableText(ref)}</>
            </li>
          ))}
      </ol>
    </section>
  );
};
