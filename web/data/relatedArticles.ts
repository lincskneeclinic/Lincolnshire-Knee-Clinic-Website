/**
 * Education Hub articles worth reading alongside each page, keyed by
 * "section/slug". Kept separate from the page content in data/*.ts so that
 * changing a link never cancels a clinical sign-off. Articles that have been
 * removed or hidden are skipped at render (see components/RelatedReading.tsx).
 */
const ARTHROSAMID = "arthrosamid-injection-for-knee-arthritis";
const ARTHRITIS = [
  "best-exercises-for-knee-arthritis",
  "non-surgical-preservation-options",
  "understanding-cartilage-wear",
];
const REPLACEMENT_TIMING = "when-is-it-time-for-a-knee-replacement";
const REPLACEMENT = [
  "how-long-does-knee-replacement-last",
  "knee-replacement-survivorship-registry-data",
];
const SPORT = ["returning-to-sport-safely", "rehabilitation-guide"];

export const relatedArticleSlugs: Record<string, string[]> = {
  "conditions/knee-arthritis": [...ARTHRITIS, ARTHROSAMID, REPLACEMENT_TIMING, "how-long-does-knee-replacement-last"],
  "conditions/cartilage-injury": ["understanding-cartilage-wear", "is-running-bad-for-knees"],
  "conditions/meniscal-tear": ["returning-to-sport-safely", "why-knee-clicks-pops"],
  "conditions/acl-injury": SPORT,
  "conditions/knee-instability": SPORT,
  "conditions/patellar-instability": SPORT,
  "conditions/patellofemoral-pain": ["is-running-bad-for-knees", "why-knee-clicks-pops"],
  "conditions/knee-tendinopathy": ["is-running-bad-for-knees", "returning-to-sport-safely"],
  "conditions/loose-bodies": ["why-knee-clicks-pops"],
  "symptoms/knee-pain": ["non-surgical-preservation-options", "prepare-for-consultation"],
  "symptoms/clicking-knee": ["why-knee-clicks-pops"],
  "symptoms/stiff-knee": ["best-exercises-for-knee-arthritis", "understanding-cartilage-wear"],
  "symptoms/knee-pain-after-injury": ["returning-to-sport-safely", "prepare-for-consultation"],
  "treatments/total-knee-replacement": [REPLACEMENT_TIMING, ...REPLACEMENT, "rehabilitation-guide"],
  "treatments/partial-knee-replacement": [REPLACEMENT_TIMING, ...REPLACEMENT, "rehabilitation-guide"],
  "treatments/revision-knee-replacement": REPLACEMENT,
  "treatments/acl-reconstruction": SPORT,
  "treatments/meniscal-surgery": SPORT,
  "treatments/cartilage-procedures": ["understanding-cartilage-wear", "returning-to-sport-safely"],
  "treatments/physiotherapy": ["best-exercises-for-knee-arthritis", "rehabilitation-guide"],
  "treatments/physiotherapy-after-surgery": ["rehabilitation-guide"],
  "treatments/returning-to-sport": SPORT,
  "treatments/weight-management": ["best-exercises-for-knee-arthritis", "non-surgical-preservation-options"],
  "treatments/activity-modification": ["best-exercises-for-knee-arthritis", "is-running-bad-for-knees"],
  "injections/arthrosamid": [ARTHROSAMID, "non-surgical-preservation-options"],
  "injections/corticosteroid": ["non-surgical-preservation-options"],
  "injections/hyaluronic-acid": ["non-surgical-preservation-options"],
  "injections/prp": ["non-surgical-preservation-options"],
};

/** The main page about an article's treatment, linked near the top of that article. */
export const articleServicePage: Record<string, { href: string; text: string; label: string }> = {
  [ARTHROSAMID]: {
    href: "/injections/arthrosamid",
    text: "Thinking about this injection?",
    label: "Arthrosamid injection: suitability, risks and where to book",
  },
  [REPLACEMENT_TIMING]: {
    href: "/treatments/total-knee-replacement",
    text: "Already thinking about surgery?",
    label: "Total knee replacement: what it involves, risks and recovery",
  },
};
