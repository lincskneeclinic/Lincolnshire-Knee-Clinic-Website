import { checkCaption } from "./socialRules";

export interface ScoreReason {
  text: string;
  ok: boolean;
}

export interface EstimatedPostScore {
  /**
   * 0-100, a checklist against the clinic's own rules, worked out from the words
   * only. It is not a prediction of reach: the real, Graph-API-grounded score is
   * in socialPerformanceAgent.ts.
   */
  score: number;
  /** Clinic rules broken or claims that need checking. These cap the score. */
  warnings: string[];
  reasons: ScoreReason[];
}

type Platform = "instagram" | "facebook" | "linkedin";
type PostType = "post" | "story" | "carousel" | "reel";

const HASHTAGS: Record<Platform, { min: number; max: number; label: string }> = {
  instagram: { min: 3, max: 5, label: "3 to 5" },
  facebook: { min: 1, max: 3, label: "1 to 3" },
  linkedin: { min: 2, max: 3, label: "about 3" },
};

const DISCLAIMER = /general information only\.?\s*(it )?does not replace (individual )?medical advice\.?/i;
const NEXT_STEP = /\?|\b(save (this|it)|send (this|it|them)|share this|tell us|comment|book|message us|whatsapp|link in bio|visit|get in touch|swipe)\b/i;

// A few phrases that state more than the evidence does. This cannot check facts in general.
const UNPROVEN: Array<[RegExp, string]> = [
  [/barometric|air pressure|atmospheric pressure/i, "Blames air pressure for pain. Research has not shown this."],
  [/(joint|synovial) fluid[^.]{0,40}(thick|viscous)|thicken(s|ed)?[^.]{0,20}(joint|synovial) fluid/i, "Says joint fluid thickens. This is not proven."],
  [/not imagining (it|things)/i, "Tells the reader their belief is right. Check the evidence says so."],
  [/\b(cures?|guarantee[ds]?|painless|pain[- ]free|100%|completely safe|no risk)\b/i, "Promises a result (cure, guarantee or pain free)."],
];

export function estimatePostScore(params: {
  text: string;
  platform: Platform;
  postType: PostType;
  /** Other words to check for claims, such as carousel slides. */
  otherText?: string;
}): EstimatedPostScore {
  const { platform, postType } = params;
  const text = (params.text || "").trim();
  if (!text) return { score: 0, warnings: [], reasons: [{ ok: false, text: "Add some words to get an estimate." }] };

  const reasons: ScoreReason[] = [];
  let earned = 0;
  let possible = 0;
  const mark = (points: number, max: number, good: string, bad: string) => {
    earned += points;
    possible += max;
    reasons.push({ ok: points === max, text: points === max ? good : bad });
  };

  // The disclaimer and hashtags don't count towards length.
  const body = text.replace(DISCLAIMER, "").replace(/#[\p{L}\p{N}_]+/gu, "").trim();
  const words = body.split(/\s+/).filter(Boolean).length;
  const [min, max] =
    postType === "story" ? [3, 15] : postType === "reel" ? [20, 150] : platform === "linkedin" ? [40, 120] : [20, platform === "facebook" ? 70 : 80];
  mark(
    words < min ? 10 : words <= max ? 25 : words <= max * 1.4 ? 15 : 5,
    25,
    `Good length (${words} words).`,
    words < min ? `Short (${words} words). Aim for at least ${min}.` : `Long (${words} words). Aim for ${max} or fewer.`
  );

  const firstLine = body.split("\n")[0];
  mark(firstLine.length <= 100 ? 10 : 4, 10, "Short opening line.", "The first line is long. It gets cut off in the feed.");

  mark(NEXT_STEP.test(body) ? 20 : 0, 20, "Gives the reader something to do (question, save, send or book).", "Add a question, “save this” or “send this to someone”.");

  if (postType === "post" || postType === "carousel") {
    const tags = (text.match(/(^|\s)#[\p{L}\p{N}_]+/gu) || []).length;
    const range = HASHTAGS[platform];
    mark(tags >= range.min && tags <= range.max ? 20 : tags === 0 ? 0 : 8, 20, `Hashtags: ${tags}.`, `Hashtags: ${tags}. Use ${range.label}.`);
    if (platform !== "linkedin") {
      mark(DISCLAIMER.test(text) ? 10 : 0, 10, "Has the general information line.", "If this gives advice, add “General information only. It does not replace individual medical advice.”");
    }
  }

  const sentences = body.split(/[.!?]+\s|\n+/).filter((s) => s.trim());
  const average = words / Math.max(1, sentences.length);
  mark(average <= 20 ? 15 : 6, 15, "Short, easy sentences.", "Sentences are long. Split them up.");

  const all = `${text}\n${params.otherText || ""}`;
  const warnings = [
    ...UNPROVEN.filter(([pattern]) => pattern.test(all)).map(([, message]) => message),
    // Robotic surgery, long dashes and prescription-only medicines. Hashtags are scored above.
    ...checkCaption(platform, all)
      .map((i) => i.text)
      .filter((t) => !/hashtags/i.test(t)),
    ...(/\bcall\b[^.\n]{0,20}07770/i.test(all) ? ["Asks people to call. Ask them to send a WhatsApp message."] : []),
    ...(/lincolnshirekneeclinic\.co/i.test(all) ? ["Wrong website address. Use www.lincsknee.com."] : []),
  ];

  let score = Math.round((earned / possible) * 100) - warnings.length * 15;
  if (warnings.length) score = Math.min(score, 50);
  return { score: Math.max(0, score), warnings, reasons };
}
