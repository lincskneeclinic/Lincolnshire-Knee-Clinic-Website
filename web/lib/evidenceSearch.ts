// Search terms and filtering for the portal's "Suggested Evidence Sources" panel.
//
// Searching the open web with general wording ("NICE guideline clinical evidence")
// matched unrelated guidelines and private clinics' marketing pages. Searches are now
// limited to trusted sites, and a result is only suggested if it mentions both the
// knee and the page's own subject.
import type { ReviewablePage } from "@/lib/clinicalReview";
import type { SerperSearchResult } from "@/lib/webSourceFetch";

const GUIDANCE_SITES = [
  "nhs.uk",
  "nice.org.uk",
  "boa.ac.uk",
  "baskonline.com",
  "rcseng.ac.uk",
  "nhsinform.scot",
  "arthritis-uk.org",
  "versusarthritis.org",
];

const RESEARCH_SITES = [
  "pubmed.ncbi.nlm.nih.gov",
  "pmc.ncbi.nlm.nih.gov",
  "cochrane.org",
  "cochranelibrary.com",
  "bmj.com",
  "boneandjoint.org.uk",
  "jamanetwork.com",
  "nejm.org",
];

const KNEE_TERMS = /\bknees?\b|kneecap|patell|menisc|cruciate|\bACL\b|\bTKR\b|baker.?s cyst|popliteal/i;

interface Topic {
  /** What to search for. */
  search: string;
  /** What a result must mention, besides the knee, to count as on topic. */
  mentions: RegExp;
}

const REPLACEMENT = /replacement|arthroplast/i;
const PAIN = /\bpain/i;

// Keyed by pageId. A page missing from here falls back to the words in its name.
const TOPICS: Record<string, Topic> = {
  "symptoms/knee-pain": { search: "knee pain", mentions: PAIN },
  "symptoms/front-of-knee-pain": { search: "anterior knee pain", mentions: /anterior|front|patellofemoral|kneecap/i },
  "symptoms/back-of-knee-pain": { search: "posterior knee pain", mentions: /posterior|back of|behind|baker|popliteal/i },
  "symptoms/inner-knee-pain": { search: "medial knee pain", mentions: /medial|inner|inside/i },
  "symptoms/outer-knee-pain": { search: "lateral knee pain", mentions: /lateral|outer|outside|iliotibial/i },
  "symptoms/knee-pain-after-injury": { search: "acute knee injury", mentions: /injur|trauma/i },
  "symptoms/swollen-knee": { search: "swollen knee effusion", mentions: /swoll|swelling|effusion/i },
  "symptoms/stiff-knee": { search: "knee stiffness", mentions: /stiff|range of motion/i },
  "symptoms/locked-knee": { search: "locked knee", mentions: /lock/i },
  "symptoms/clicking-knee": { search: "knee crepitus clicking", mentions: /crepitus|click|grinding|noise/i },
  "symptoms/knee-giving-way": { search: "knee giving way instability", mentions: /giv(?:es|ing|en) (?:way|out)|buckl|instability|unstable/i },
  "symptoms/unable-to-straighten-knee": { search: "knee extension loss locked knee", mentions: /straighten|extension|lock|contracture/i },

  "conditions/knee-arthritis": { search: "knee osteoarthritis", mentions: /arthritis/i },
  "conditions/loose-bodies": { search: "knee loose bodies", mentions: /loose bod/i },
  "conditions/bakers-cyst": { search: "Baker's cyst", mentions: /cyst/i },
  "conditions/acl-injury": { search: "anterior cruciate ligament injury", mentions: /cruciate|\bACL\b/i },
  "conditions/patellar-instability": { search: "patellar instability dislocation", mentions: /instability|dislocat/i },
  "conditions/patellofemoral-pain": { search: "patellofemoral pain", mentions: /patellofemoral|anterior knee|kneecap/i },
  "conditions/cartilage-injury": { search: "knee articular cartilage injury", mentions: /cartilage|chondral/i },
  "conditions/meniscal-tear": { search: "meniscal tear", mentions: /menisc/i },
  "conditions/knee-tendinopathy": { search: "patellar tendinopathy", mentions: /tendin|tendon|jumper/i },
  "conditions/knee-instability": { search: "knee ligament instability", mentions: /instability|unstable|ligament/i },

  "treatments/activity-modification": { search: "knee osteoarthritis exercise and activity", mentions: /activit|exercis/i },
  "treatments/pain-management": { search: "knee osteoarthritis pain management", mentions: PAIN },
  "treatments/physiotherapy": { search: "knee physiotherapy exercise", mentions: /physio|physical therapy|exercis|rehab/i },
  "treatments/weight-management": { search: "knee osteoarthritis weight loss", mentions: /weight|obes/i },
  "treatments/knee-bracing": { search: "knee brace osteoarthritis", mentions: /\bbrac(?:e|es|ing)\b|orthos[ie]s/i },
  "treatments/knee-arthroscopy": { search: "knee arthroscopy", mentions: /arthroscop|keyhole/i },
  "treatments/meniscal-surgery": { search: "meniscal repair meniscectomy", mentions: /menisc/i },
  "treatments/acl-reconstruction": { search: "anterior cruciate ligament reconstruction", mentions: /cruciate|\bACL\b/i },
  "treatments/cartilage-procedures": { search: "knee cartilage repair surgery", mentions: /cartilage|chondral|microfracture/i },
  "treatments/patellar-stabilisation": { search: "medial patellofemoral ligament reconstruction", mentions: /patellofemoral|MPFL|instability|dislocat/i },
  "treatments/osteotomy": { search: "knee osteotomy", mentions: /osteotom/i },
  "treatments/partial-knee-replacement": { search: "partial knee replacement", mentions: /partial|unicompartmental|unicondylar/i },
  "treatments/total-knee-replacement": { search: "total knee replacement", mentions: REPLACEMENT },
  "treatments/revision-knee-replacement": { search: "revision knee replacement", mentions: /revision/i },
  "treatments/preparing-for-surgery": { search: "preparing for knee replacement surgery", mentions: /prepar|prehab|pre-?operative|before (?:your|surgery)/i },
  "treatments/enhanced-recovery": { search: "enhanced recovery knee replacement", mentions: /enhanced recovery|\bERAS\b|recover/i },
  "treatments/physiotherapy-after-surgery": { search: "physiotherapy after knee replacement", mentions: /physio|physical therapy|rehab|exercis/i },
  "treatments/returning-to-work": { search: "return to work after knee replacement", mentions: /\bwork\b/i },
  "treatments/returning-to-driving": { search: "driving after knee surgery", mentions: /\bdriv(?:e|ing)\b/i },
  "treatments/returning-to-sport": { search: "return to sport after knee surgery", mentions: /\bsports?\b/i },
  "treatments/recovery-faqs": { search: "recovery after knee replacement", mentions: /recover|rehab/i },

  "injections/corticosteroid": { search: "knee corticosteroid injection", mentions: /steroid|glucocorticoid/i },
  "injections/hyaluronic-acid": { search: "knee hyaluronic acid injection", mentions: /hyaluron|viscosuppl/i },
  "injections/prp": { search: "knee platelet-rich plasma injection", mentions: /platelet|\bPRP\b/i },
  "injections/arthrosamid": { search: "knee polyacrylamide hydrogel Arthrosamid", mentions: /polyacrylamide|arthrosamid/i },
  "injections/hub": { search: "knee osteoarthritis injection", mentions: /inject|intra-?articular/i },
  "injections/ultrasound-guided-knee-injections": { search: "ultrasound guided knee injection", mentions: /ultrasound/i },
};

const COMMON_WORDS = new Set(["knee", "after", "with", "from", "your", "surgery"]);

function topicFor(page: Pick<ReviewablePage, "pageId" | "name">): Topic {
  const known = TOPICS[page.pageId];
  if (known) return known;

  const words = (page.name.toLowerCase().match(/[a-z]{4,}/g) || []).filter((word) => !COMMON_WORDS.has(word));
  return {
    search: /knee/i.test(page.name) ? page.name : `${page.name} knee`,
    mentions: words.length > 0 ? new RegExp(words.join("|"), "i") : KNEE_TERMS,
  };
}

const onSites = (sites: string[]) => `(${sites.map((site) => `site:${site}`).join(" OR ")})`;

/** One search of UK guidance and patient information, and one of published research. */
export function buildEvidenceQueries(page: Pick<ReviewablePage, "pageId" | "name">): string[] {
  const { search } = topicFor(page);
  return [`${search} ${onSites(GUIDANCE_SITES)}`, `${search} systematic review ${onSites(RESEARCH_SITES)}`];
}

function isTrustedSite(source: string): boolean {
  return [...GUIDANCE_SITES, ...RESEARCH_SITES].some((site) => source === site || source.endsWith(`.${site}`));
}

/** Drops off-topic and untrusted results, and puts those with the subject in their title first. */
export function selectRelevantResults(
  page: Pick<ReviewablePage, "pageId" | "name">,
  results: SerperSearchResult[]
): SerperSearchResult[] {
  const { mentions } = topicFor(page);
  const relevant = results.filter(({ title, summary, source }) => {
    const text = `${title} ${summary}`;
    return isTrustedSite(source) && KNEE_TERMS.test(text) && mentions.test(text);
  });
  const inTitle = (result: SerperSearchResult) => mentions.test(result.title);
  return [...relevant.filter(inTitle), ...relevant.filter((result) => !inTitle(result))];
}
