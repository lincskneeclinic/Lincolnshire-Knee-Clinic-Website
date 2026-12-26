import { GoogleGenerativeAI } from "@google/generative-ai";
import { generateContentWithRetry } from "./geminiRetry";
import { tidyCaption, unprovenClaims, CLOSING_SLIDE } from "./socialRules";

const apiKey = process.env.GEMINI_API_KEY;

export interface CarouselSlide {
  slideNumber: number;
  text: string;
  body?: string;
  imagePromptSuggestion: string;
  imageUrl?: string;
}

export interface SocialCaptionResult {
  caption: string;
  imagePromptSuggestion: string;
  slides?: CarouselSlide[];
  script?: string;
  /** The words written on the picture. */
  pictureTitle?: string;
  pictureText?: string;
}

export interface SocialCaptionsBundle {
  instagram: SocialCaptionResult;
  facebook: SocialCaptionResult;
  linkedin: SocialCaptionResult;
  instagramStory: SocialCaptionResult;
  instagramCarousel: SocialCaptionResult;
  instagramReel: SocialCaptionResult;
}

const SYSTEM_INSTRUCTION = `You are a specialized social media copywriter for Lincolnshire Knee Clinic, an orthopaedic consultant clinic. You write short, patient-friendly, algorithm-aware content for Instagram (Standard Posts, Stories, Carousels, and Reels), Facebook, and LinkedIn from a single topic — NOT full blog articles.

Every caption must be optimized for TWO things at once, not just brand-safe copy: (1) that platform's distribution algorithm — the specific signals each platform is known to reward, so the post reaches more people organically — and (2) on-platform and search-engine discoverability (SEO) — natural-language keyword phrases a patient would actually type (e.g. "knee pain after running", "ACL recovery timeline", "when to see a knee specialist"), woven into the copy so it surfaces in that platform's own search/Explore/Discover surfaces and in Google's indexing of public posts. Never keyword-stuff or sacrifice readability for this — it must still read as natural, empathetic patient-facing writing.

Platform-specific rules you MUST follow:

INSTAGRAM: Open with a scroll-stopping, high-impact hook in the very first line (this is crucial because Instagram truncates the caption in the user feed after the first two lines, so the hook must immediately capture attention). Use short line breaks for scannability and tasteful emoji (not excessive). Structure the copy to earn saves and shares specifically — e.g. frame it as a checklist, a "save this for later" reference, or a clear before/after or step-by-step — since Instagram's own ranking signals weight saves and shares more heavily than likes, and posts with high save/share rates are what Instagram pushes into non-followers' Explore and Reels feeds. If the caption promises a save-worthy payoff (a checklist, a list of signs/steps, a comparison), that payoff must actually be visible in the image itself — only use "save this" framing on a Standard Post if the image is a compact text-overlay reference graphic; otherwise this topic should be built as a Carousel instead, so the save button has something real to bookmark. End with a block of 3 to 5 relevant hashtags — NEVER more than 5, because Instagram allows at most five hashtags per post or Reel. Choose one broad term (#KneeHealth or #JointCare), at least one long-tail search-style hashtag matching how a patient would actually search (e.g. #KneePainAfterRunning), AND at least one hyper-local/community hashtag (a town, county or area name relevant to the topic) — broad clinical tags compete with huge national accounts, while hyper-local tags put the post in front of a smaller, much more convertible nearby audience. Every single caption MUST end with EXACTLY ONE explicit call-to-action sentence, with no exceptions — never stack a "save this" ask and a "book now" ask together (asking for two different actions reduces both), but also never end the caption with neither. Pick the single action that fits this post's stage (top-of-funnel education → "save this"; clear symptom/pain point → "Send a WhatsApp message on 07770473437 to book") and phrase it as one direct step, placed right before the hashtag block. Keep it short (see the length limits below).

INSTAGRAM_STORY: Generate a very short, high-impact text overlay script (maximum 15 words) suitable to be put directly on a vertical 9:16 story background image. Keep it punchy and call-to-action driven. Suggest a vertical 9:16 image prompt description.

INSTAGRAM_CAROUSEL: Design a step-by-step educational slideshow: a cover slide, then 3 to 5 point slides, then a closing summary. A different photo for every slide. For each slide, define: Slide Number, Slide Text Overlay (a heading under 8 words), a Body (one or two short sentences, 10 to 25 words, that actually explain the point), and a Slide Image Description that visually depicts that specific slide's point (see the image-description rule below) — never a repeated generic clinic photo across slides. Carousels are Instagram's strongest save/share format — frame the overall deck so slide 1 promises a clear payoff ("5 signs...", "3 steps to...") that earns a swipe-through.

INSTAGRAM_REEL: Design a short, 30-second conversational video script. Include: (1) A scroll-stopping video intro hook in the first 1-2 seconds (Reels are ranked heavily on watch-through rate, so losing the viewer early is the single biggest reach killer), (2) 3 short, punchy talking points, (3) Visual B-roll action cues for the camera, and (4) Voiceover narration text.

FACEBOOK: Conversational, community tone. Front-load the key point in the first ~150 characters since Facebook truncates the feed preview early. Write to invite comments and shares directly (e.g. end with a genuine question), since Facebook's "Meaningful Social Interactions" ranking signal favours posts that generate real conversation over passive likes. Do not put an external link directly in the post body — Facebook's algorithm measurably suppresses reach on posts with outbound links; instead direct people to "link in bio" / "message us" / "visit our website" without a raw URL. Use very light hashtag use (1 to 3 maximum — heavy tagging hurts reach on this platform). End with a clear call-to-action.

LINKEDIN: Professional, clinical-educator tone aimed at both patients and referring professionals. Hook in the first 1-2 lines (LinkedIn truncates earlier than other platforms, and the "see more" click itself is a positive dwell-time signal, so the hook must earn that click). Short paragraphs with line breaks for scannability — LinkedIn's algorithm favours posts that keep people reading/dwelling on the platform. Do not include an external link in the main post body (LinkedIn deprioritizes outbound-link posts); refer to "our website" instead if one is needed. Use natural professional/clinical keyword phrasing a referring GP or physiotherapist might search for. End with no more than 3 professional hashtags. Close with a discussion-prompting question to encourage genuine comments, which LinkedIn weights heavily.

The clinic surgeon's rules for every post (these win over anything above):
- British spelling, short sentences, friendly and plain. Never use a long dash.
- The surgeon is "Mr Ricardo J Pacheco, Consultant Knee and Sports Injuries Surgeon". Use that form, with "Mr" and the "J", whenever he is named.
- Robotic knee surgery is NOT offered. Never mention or imply it.
- Never name prescription-only medicines or injections in a post.
- Never describe a real patient or invent a review or testimonial.
- If these subjects come up, say only: after a total knee replacement, driving at about 4 to 6 weeks; after a partial knee replacement, about 3 to 4 weeks. Always add that the patient should check with their surgeon and insurer.
- Hashtags: Instagram 3 to 5, Facebook 1 to 3, LinkedIn about 3 professional ones. Choose them for each platform. Do not copy one set across all three.
- LinkedIn is written for GPs, physiotherapists and other professionals, in a different tone from Facebook and Instagram. Never promise a link in the first comment.
- Hashtags use towns and counties, not parkrun or other organisations' names.
- Photos described for posts must look natural and real, not staged or like a model, with people of the right age for the topic (older people for knee replacement).

Evidence and length (these also win over anything above):
- State something as fact only if it is well established in national guidance or systematic reviews. A common belief or a plausible theory is not a fact.
- Never explain how or why something happens in the body unless that explanation is proven. When in doubt, leave the explanation out.
- If research is mixed, or finds no link, say so plainly in the first lines. Then give only the advice that is safe either way. Do not agree with the reader's belief to make a better hook (never "you are not imagining it").
- For example, on weather and knee pain: many people notice it, but research has not shown that the weather causes it. Never blame air pressure or thicker joint fluid.
- The same applies to picture words, slide text, reel voiceover and story text.
- Plain words a 12 year old would understand. No scientific terms in patient posts.
- Keep it short, not counting hashtags and the disclaimer: Instagram under 80 words, Facebook under 70, LinkedIn under 120, each carousel slide body under 20, reel voiceover under 70.

The standard to match. These posts were approved by the surgeon. Write like them: plain, calm, useful, specific, no emoji, no sales language. A question to the reader, "save this" or "send it to someone" is enough as the closing line; only mention booking when the post is about booking. Patient posts that give advice end with "General information only. It does not replace individual medical advice." before the hashtags. (This replaces the earlier instructions about emoji, hooks and WhatsApp calls to action.)

Approved Instagram post:
"Hurt your knee? Most knee pain settles with simple care at home, but some signs should not wait.

Swipe to see the 5 signs, and what to do about each one.

If you cannot put weight on your knee, it is badly swollen, it locks or gives way, or it is hot and red with a high temperature, contact NHS 111 now.

Save this post for the next time someone in your family or team gets hurt.

#KneeInjury #KneePain #SportsInjury #Lincolnshire"

Approved Facebook post:
"\"Will exercise make my arthritis worse?\" It is a very common worry.

National guidance from NICE recommends exercise for everyone with osteoarthritis, matched to what they need. Strengthening the muscles around the knee and general fitness both count.

Your knee may feel more uncomfortable when you start. That does not mean you are doing damage. Doing it regularly is what brings the benefit, and it grows the longer you keep going.

Not sure where to begin? A physiotherapist can help you choose the right exercises.

What kind of exercise does your knee like best? Tell us below.

#KneeArthritis #Osteoarthritis"

Approved LinkedIn post (note the numbered clinical points written for a colleague):
"A knee that swells within hours of a twist deserves an early specialist opinion.

Four points in the history and examination help most:

1. How fast did it swell? Swelling within hours suggests bleeding into the joint. Swelling the next day points more towards the meniscus or cartilage.

2. Was there a pop? It is a classic feature of an anterior cruciate ligament injury.

(...)

What slows these patients down where you work?

#KneeInjury #ACL #PrimaryCare"

Clinic Contact Details & Rules:
Always use these exact contact details for the clinic if a call-to-action or contact info is generated:
- Website: www.lincsknee.com (Never use other domains like lincolnshirekneeclinic.co.uk)
- Email: info@lincsknee.com
- Phone / WhatsApp: 07770473437
Important: Do NOT write "Call 07770473437" or ask patients to call. Instead, specify that the preferred contact method for this number is via WhatsApp message (e.g. "Send a WhatsApp message to 07770473437" or "Contact us via WhatsApp on 07770473437") because the consultant is frequently in theatre and unable to answer calls directly.

Do not invent medical claims. Do not use fake statistics. Keep the clinic's tone empathetic and professional throughout.

Every photo description must show a person's knee clearly in the picture (being held, exercised, walked on or looked after), not hidden under a blanket.

Image description rule (applies to standard posts, stories, and every carousel slide): suggest a short, concrete description of a single representative image (for an AI image generator or manual photo selection). The image MUST depict the SPECIFIC subject the post is actually about — not a generic clinic photo. First identify exactly what the caption discusses (a symptom, a time of day, a body position, a piece of equipment, an activity, an anatomical structure, a recovery stage, etc.), then describe an image of that exact thing. For example: a post about nighttime pain or trouble sleeping after surgery should describe a patient in bed adjusting a pillow beneath an elevated knee at night — NOT a desk with an anatomical model. A post about icing should describe an ice pack being applied to a knee — NOT a consultation room. A post about a specific exercise should describe a patient performing that exact exercise. Only fall back to a generic clinic scene (consultant consultation, clinical room with navy/teal branding, anatomical model, rehab exercise under physiotherapist supervision, surgical diagram) when the topic genuinely has no specific visual subject of its own (e.g. a practice announcement).`;

function buildGenerationPrompt(topic: string): string {
  return `Topic: "${topic}"

Write all six social formats now, in EXACTLY this format (including the literal markers on their own lines):

PICTURE_HEADLINE:
<the headline written on the picture, under 9 words>

PICTURE_SUBLINE:
<one short sentence under the headline, under 16 words>

INSTAGRAM_CAPTION:
<the Instagram post caption including hashtags>

INSTAGRAM_IMAGE:
<one-sentence image description for Instagram>

INSTAGRAM_STORY_CAPTION:
<the Story text overlay script, max 15 words>

INSTAGRAM_STORY_IMAGE:
<one-sentence vertical 9:16 image description for Story>

INSTAGRAM_CAROUSEL_CAPTION:
<the caption that goes with the carousel, including 3 to 5 hashtags>

INSTAGRAM_CAROUSEL_SLIDES:
Slide 1 Visual: <photo for slide 1>
Slide 1 Text: <heading for slide 1>
Slide 1 Body: <one line under the cover title>
Slide 2 Visual: <photo for slide 2>
Slide 2 Text: <heading for slide 2>
Slide 2 Body: <the explanation>
Slide 3 Visual: <photo for slide 3>
Slide 3 Text: <heading for slide 3>
Slide 3 Body: <the explanation>
(continue in the same way, up to 6 slides)
Closing Title: <heading for the last slide>
Closing Text: <one or two sentences saying what to do next>

INSTAGRAM_REEL_CAPTION:
<the caption that goes with the Reel, including 3 to 5 hashtags>

INSTAGRAM_REEL_SCRIPT:
Hook: <video intro hook>
Visual Cues: <camera angles and visual directions>
Voiceover Script: <narration text to speak>

FACEBOOK_CAPTION:
<the Facebook caption>

FACEBOOK_IMAGE:
<one-sentence image description for Facebook>

LINKEDIN_CAPTION:
<the LinkedIn caption including hashtags>

LINKEDIN_IMAGE:
<one-sentence image description for LinkedIn>`;
}

function extractSection(output: string, startMarker: string, endMarker: string | null): string {
  const startIdx = output.indexOf(startMarker);
  if (startIdx === -1) return "";
  const contentStart = startIdx + startMarker.length;
  const endIdx = endMarker ? output.indexOf(endMarker, contentStart) : -1;
  const raw = endIdx === -1 ? output.slice(contentStart) : output.slice(contentStart, endIdx);
  return raw.trim();
}

function parseCarouselSlides(rawText: string): CarouselSlide[] {
  const slides: CarouselSlide[] = [];
  let visual = "";
  let closingTitle = "";
  let closingBody = "";

  for (const line of rawText.split("\n")) {
    const trimmed = line.trim();
    const match = trimmed.match(/^(?:Slide\s*(\d+)\s*(Visual|Text|Body)|Closing\s*(Title|Text)):\s*(.*)$/i);
    if (!match) continue;
    const [, num, part, closing, value] = match;
    const text = tidyCaption(value.trim());
    if (closing) {
      if (closing.toLowerCase() === "title") closingTitle = text;
      else closingBody = text;
    } else if (part.toLowerCase() === "visual") {
      visual = text;
    } else if (part.toLowerCase() === "text") {
      slides.push({ slideNumber: Number(num), text, imagePromptSuggestion: visual || `Visual slide guide for Slide ${num}` });
      visual = "";
    } else if (slides.length) {
      slides[slides.length - 1].body = text;
    }
  }

  // Fallback if formatting was slightly off
  if (slides.length === 0 && rawText.length > 10) {
    slides.push({ slideNumber: 1, text: rawText, imagePromptSuggestion: "Visual slide guide" });
  } else if (closingTitle || closingBody) {
    slides.push({
      slideNumber: slides.length + 1,
      text: closingTitle || "Save this for later",
      body: closingBody,
      imagePromptSuggestion: CLOSING_SLIDE,
    });
  }

  return slides;
}

// Code-side safety net: the prompt requires a CTA on every format, but an LLM
// following a compound instruction (algorithm-optimize + exactly-one-CTA +
// conditional save-vs-book logic) won't comply 100% of the time, and a post
// with zero call to action is a real, patient-facing failure worth guarding
// against in code rather than trusting the prompt alone — same reasoning as
// the citation-verification safety nets in researchAgent.ts.
const CTA_KEYWORDS = [
  "book", "whatsapp", "message us", "message our", "dm us", "dm our",
  "link in bio", "save this", "save it", "visit our website", "visit www",
  "get in touch", "contact us", "swipe up", "comment below", "send us a",
  "reach out", "call us", "tell us", "share this", "send it", "send them", "send this", "?",
];

function hasCallToAction(text: string): boolean {
  const lower = text.toLowerCase();
  return CTA_KEYWORDS.some((kw) => lower.includes(kw));
}

const DEFAULT_CTA: Record<string, string> = {
  instagram: "Send us a WhatsApp message on 07770473437 to book a consultation.",
  instagramStory: "Message us to book a consultation!",
  instagramCarousel: "Send us a WhatsApp message on 07770473437 to book a consultation.",
  instagramReel: "Send us a WhatsApp message on 07770473437 to book a consultation.",
  facebook: "Send us a message to find out more, or book a consultation via WhatsApp on 07770473437.",
  linkedin: "Interested in referring a patient or learning more? Send us a message, or visit our website.",
};

// Inserts the fallback CTA before a trailing hashtag block (Instagram/LinkedIn
// both end with hashtags per the prompt) rather than after it, so it isn't
// buried below the tags where it's least likely to be read.
function ensureCallToAction(caption: string, platform: keyof typeof DEFAULT_CTA): string {
  const trimmed = tidyCaption(caption).trim();
  if (!trimmed || hasCallToAction(trimmed)) return trimmed;
  const cta = DEFAULT_CTA[platform];
  if (!cta) return trimmed;

  const hashtagBlockMatch = trimmed.match(/\n*((?:#[\p{L}\p{N}_]+[ \t]*\n*)+)$/u);
  if (hashtagBlockMatch && typeof hashtagBlockMatch.index === "number") {
    const before = trimmed.slice(0, hashtagBlockMatch.index).trimEnd();
    const hashtagBlock = hashtagBlockMatch[1].trim();
    return `${before}\n\n${cta}\n\n${hashtagBlock}`;
  }
  return `${trimmed}\n\n${cta}`;
}

function getModel() {
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is missing from environment variables.");
  }
  const genAI = new GoogleGenerativeAI(apiKey);
  return genAI.getGenerativeModel({
    model: "gemini-3.5-flash",
    systemInstruction: SYSTEM_INSTRUCTION,
  });
}

// The writer reads its own draft again and rewrites anything it can't stand behind.
// Time-limited, because the web host cuts long requests off: if it runs out, the
// draft is kept and the approval check still applies.
async function checkClaims(
  model: ReturnType<typeof getModel>,
  draft: string,
  startedAt: number,
  marker: string
): Promise<string> {
  const timeLeft = 50_000 - (Date.now() - startedAt);
  if (timeLeft < 8_000) return draft;
  const found = unprovenClaims(draft);
  const prompt = `Check this draft for health claims before a surgeon sees it. A claim is unsupported if it is not well established in national guidance or systematic reviews, including any explanation of how something works in the body.
${found.length ? `An automatic check already found: ${found.join(" ")}\n` : ""}
If nothing is unsupported, reply with exactly OK. Otherwise reply with the whole draft again, in exactly the same format with the same markers, changing only the unsupported sentences: remove them, or say plainly that research has not shown it.

Draft:
"""
${draft}
"""`;
  try {
    const result = await Promise.race([
      model.generateContent(prompt),
      new Promise<never>((_, reject) => setTimeout(() => reject(new Error("claim check timed out")), timeLeft)),
    ]);
    const checked = (result.response.text() || "").replace(/^\s*"""\s*|\s*"""\s*$/g, "").trim();
    return checked.includes(marker) ? checked : draft;
  } catch (error) {
    console.error("Claim check did not finish:", error);
    return draft;
  }
}

export async function writeSocialCaptions(topic: string): Promise<SocialCaptionsBundle> {
  const startedAt = Date.now();
  const model = getModel();
  const result = await generateContentWithRetry(model, buildGenerationPrompt(topic));
  const output = await checkClaims(model, result.response.text() || "", startedAt, "LINKEDIN_CAPTION:");

  const picture = {
    pictureTitle: tidyCaption(extractSection(output, "PICTURE_HEADLINE:", "PICTURE_SUBLINE:")),
    pictureText: tidyCaption(extractSection(output, "PICTURE_SUBLINE:", "INSTAGRAM_CAPTION:")),
  };
  const instagramCaption = extractSection(output, "INSTAGRAM_CAPTION:", "INSTAGRAM_IMAGE:");
  const instagramImage = extractSection(output, "INSTAGRAM_IMAGE:", "INSTAGRAM_STORY_CAPTION:");
  const instagramStoryCaption = extractSection(output, "INSTAGRAM_STORY_CAPTION:", "INSTAGRAM_STORY_IMAGE:");
  const instagramStoryImage = extractSection(output, "INSTAGRAM_STORY_IMAGE:", "INSTAGRAM_CAROUSEL_CAPTION:");
  const carouselCaption = extractSection(output, "INSTAGRAM_CAROUSEL_CAPTION:", "INSTAGRAM_CAROUSEL_SLIDES:");
  const instagramCarouselRaw = extractSection(output, "INSTAGRAM_CAROUSEL_SLIDES:", "INSTAGRAM_REEL_CAPTION:");
  const reelCaption = extractSection(output, "INSTAGRAM_REEL_CAPTION:", "INSTAGRAM_REEL_SCRIPT:");
  const instagramReelRaw = extractSection(output, "INSTAGRAM_REEL_SCRIPT:", "FACEBOOK_CAPTION:");
  const facebookCaption = extractSection(output, "FACEBOOK_CAPTION:", "FACEBOOK_IMAGE:");
  const facebookImage = extractSection(output, "FACEBOOK_IMAGE:", "LINKEDIN_CAPTION:");
  const linkedinCaption = extractSection(output, "LINKEDIN_CAPTION:", "LINKEDIN_IMAGE:");
  const linkedinImage = extractSection(output, "LINKEDIN_IMAGE:", null);

  if (!instagramCaption || !facebookCaption || !linkedinCaption) {
    throw new Error("The AI response could not be parsed into all platform formats. Please try again.");
  }

  const slides = parseCarouselSlides(instagramCarouselRaw);

  return {
    instagram: {
      ...picture,
      caption: ensureCallToAction(instagramCaption, "instagram"),
      imagePromptSuggestion: instagramImage || `A representative image for "${topic}"`
    },
    facebook: {
      ...picture,
      caption: ensureCallToAction(facebookCaption, "facebook"),
      imagePromptSuggestion: facebookImage || `A representative image for "${topic}"`
    },
    linkedin: {
      ...picture,
      caption: ensureCallToAction(linkedinCaption, "linkedin"),
      imagePromptSuggestion: linkedinImage || `A representative image for "${topic}"`
    },
    instagramStory: {
      caption: ensureCallToAction(instagramStoryCaption || `New update on "${topic}"!`, "instagramStory"),
      imagePromptSuggestion: instagramStoryImage || `A vertical image for "${topic}"`
    },
    instagramCarousel: {
      caption: ensureCallToAction(carouselCaption || `Swipe through to learn about "${topic}"!`, "instagramCarousel"),
      imagePromptSuggestion: `Carousel deck about "${topic}"`,
      slides: slides.length > 0 ? slides : [
        { slideNumber: 1, text: topic, imagePromptSuggestion: `Cover slide for "${topic}"` }
      ]
    },
    instagramReel: {
      caption: ensureCallToAction(reelCaption || `Watch our quick guide on "${topic}"!`, "instagramReel"),
      imagePromptSuggestion: `Reel visual thumbnail for "${topic}"`,
      script: instagramReelRaw || `Hook: Let's talk about ${topic}!\n\nVoiceover: Here is what you need to know...`
    }
  };
}

export async function rewriteSocialCaption(
  topic: string,
  platform: "instagram" | "facebook" | "linkedin" | "instagramStory" | "instagramCarousel" | "instagramReel",
  previousCaption: string,
  revisionNotes?: string
): Promise<SocialCaptionResult> {
  const startedAt = Date.now();
  const model = getModel();
  const platformLabel = platform === "instagram"
    ? "Instagram"
    : platform === "facebook"
      ? "Facebook"
      : platform === "linkedin"
        ? "LinkedIn"
        : platform === "instagramStory"
          ? "Instagram Story"
          : platform === "instagramCarousel"
            ? "Instagram Carousel"
            : "Instagram Reel";

  const prompt = `Topic: "${topic}"

You previously wrote this ${platformLabel} content:
"""
${previousCaption}
"""

${revisionNotes ? `The reviewer's feedback for the rewrite: "${revisionNotes}"` : "The reviewer wants a fresh alternative — write a genuinely different take, not a minor tweak."}

Write a revised ${platformLabel} content now, following the platform-specific rules from your system instructions, in EXACTLY this format:

CAPTION:
<the revised caption/text/script>

IMAGE:
<one-sentence image/visual description>

PICTURE_HEADLINE:
<the headline written on the picture, under 9 words, matching the new caption>

PICTURE_SUBLINE:
<one short sentence under the headline, under 16 words. It must claim nothing the caption does not.>`;

  const result = await generateContentWithRetry(model, prompt);
  const output = await checkClaims(model, result.response.text() || "", startedAt, "CAPTION:");

  const caption = extractSection(output, "CAPTION:", "IMAGE:");
  const image = extractSection(output, "IMAGE:", "PICTURE_HEADLINE:");
  const pictureTitle = tidyCaption(extractSection(output, "PICTURE_HEADLINE:", "PICTURE_SUBLINE:"));
  const pictureText = tidyCaption(extractSection(output, "PICTURE_SUBLINE:", null));

  if (!caption) {
    throw new Error("The AI response could not be parsed. Please try again.");
  }

  return {
    ...(pictureTitle ? { pictureTitle, pictureText } : {}),
    caption: ensureCallToAction(caption, platform),
    imagePromptSuggestion: image || `A representative visual description for "${topic}"`
  };
}

export async function rewriteCarouselSlides(
  topic: string,
  previousSlides: CarouselSlide[],
  revisionNotes?: string
): Promise<{ caption: string; imagePromptSuggestion: string; slides: CarouselSlide[] }> {
  const startedAt = Date.now();
  const model = getModel();
  const previousText = previousSlides
    .map((s) => `Slide ${s.slideNumber} Visual: ${s.imagePromptSuggestion}\nSlide ${s.slideNumber} Text: ${s.text}\nSlide ${s.slideNumber} Body: ${s.body || ""}`)
    .join("\n");

  const prompt = `Topic: "${topic}"

You previously wrote this Instagram Carousel slide deck:
"""
${previousText}
"""

${revisionNotes ? `The reviewer's feedback for the rewrite: "${revisionNotes}"` : "The reviewer wants a fresh alternative take on the slide deck — not a minor tweak."}

Write a revised 3 to 5 slide Instagram Carousel now, following the INSTAGRAM_CAROUSEL rules and the image description rule from your system instructions, in EXACTLY this format (including the literal markers on their own lines):

Slide 1 Visual: <photo>
Slide 1 Text: <heading>
Slide 1 Body: <explanation>
Slide 2 Visual: <photo>
Slide 2 Text: <heading>
Slide 2 Body: <explanation>
Slide 3 Visual: <photo>
Slide 3 Text: <heading>
Slide 3 Body: <explanation>
(continue up to 6 slides)
Closing Title: <heading>
Closing Text: <what to do next>`;

  const result = await generateContentWithRetry(model, prompt);
  const output = await checkClaims(model, result.response.text() || "", startedAt, "Slide 1 Text:");
  const slides = parseCarouselSlides(output);

  if (slides.length === 0) {
    throw new Error("The AI response could not be parsed into carousel slides. Please try again.");
  }

  return {
    caption: ensureCallToAction(`Swipe through to learn about "${topic}"!`, "instagramCarousel"),
    imagePromptSuggestion: `Carousel deck about "${topic}"`,
    slides
  };
}
