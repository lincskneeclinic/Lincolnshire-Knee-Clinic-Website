// What kind of post an article is (News, Research and so on), separate from its
// knee topic. Safe to import in the browser; staff changes are saved by
// postTypeStore.ts.

export const POST_TYPES = [
  { value: "news", label: "News", color: "#1D4ED8" },
  { value: "research", label: "Research", color: "#6D28D9" },
  { value: "education", label: "Education", color: "#007080" },
  { value: "exercise", label: "Exercise & recovery", color: "#15803D" },
  { value: "did-you-know", label: "Did you know?", color: "#B45309" },
  { value: "behind-the-scenes", label: "Behind the scenes", color: "#BE185D" },
] as const;

export type PostType = (typeof POST_TYPES)[number]["value"];

export function isPostType(value: unknown): value is PostType {
  return POST_TYPES.some((type) => type.value === value);
}

// Articles that are not plain "Education" (or, for in-depth articles, "Research").
const DEFAULT_TYPES: Record<string, PostType> = {
  "best-exercises-for-knee-arthritis": "exercise",
  "returning-to-sport-safely": "exercise",
  "rehabilitation-guide": "exercise",
  "returning-to-driving-safely": "exercise",
  "returning-to-work-checklist": "exercise",
  "milestone-targets-replacement": "exercise",
  "is-running-bad-for-knees": "did-you-know",
  "why-knee-clicks-pops": "did-you-know",
};

export type PostTypeChoices = Record<string, PostType>;

/** The staff's choice if there is one, otherwise the usual type for this article. */
export function postTypeFor(article: { slug: string; contentType?: string }, choices: PostTypeChoices): PostType {
  return (
    choices[article.slug] ??
    DEFAULT_TYPES[article.slug] ??
    (article.contentType === "article" ? "research" : "education")
  );
}
