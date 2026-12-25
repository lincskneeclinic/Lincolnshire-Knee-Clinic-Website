import React from "react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { PageHeader } from "@/components/PageHeader";

/** Shows text in {{double braces}} in yellow: it is still to be confirmed. */
export const marked = (text: string) =>
  text.split(/\{\{(.*?)\}\}/).map((part, i) =>
    i % 2 ? (
      <mark key={i} className="rounded bg-status-warning-bg px-1 font-semibold text-[#7A4F0E]">
        {part}
      </mark>
    ) : (
      part
    )
  );

interface Props {
  crumb: string;
  title: string;
  subtitle: string;
  draft: boolean;
  sections: { title: string; blocks: (string | string[])[] }[];
}

export const MedicoLegalDocument: React.FC<Props> = ({ crumb, title, subtitle, draft, sections }) => (
  <div className="max-w-4xl mx-auto px-6 md:px-8 py-10 md:py-16 font-sans">
    <Breadcrumbs items={[{ label: "Medico-Legal Reports", href: "/medico-legal" }, { label: crumb }]} />
    {draft && (
      <p className="bg-status-warning-bg border border-status-warning/30 text-[#7A4F0E] p-4 rounded-xl my-4 text-base">
        <strong>Draft, not yet in force.</strong> Words marked in yellow are still to be confirmed.
      </p>
    )}
    <PageHeader category="Medico-legal" title={title} subtitle={subtitle} />
    <div className="space-y-8 mt-6 text-base text-text-secondary leading-relaxed">
      {sections.map((section) => (
        <section key={section.title}>
          <h2 className="font-serif text-xl md:text-2xl font-bold text-deep-navy mb-3">{section.title}</h2>
          <div className="space-y-3">
            {section.blocks.map((block, i) =>
              typeof block === "string" ? (
                <p key={i}>{marked(block)}</p>
              ) : (
                <ul key={i} className="list-disc pl-6 space-y-2">
                  {block.map((item) => (
                    <li key={item}>{marked(item)}</li>
                  ))}
                </ul>
              )
            )}
          </div>
        </section>
      ))}
    </div>
  </div>
);
