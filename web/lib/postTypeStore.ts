// Server-only: the types staff have chosen for articles.
import type { PostType, PostTypeChoices } from "@/lib/postTypes";
import { getStoreValue, readStoreValueStrict, setStoreValue } from "@/lib/dataStore";

const TYPES_KEY = "article-post-types";

export async function getPostTypeChoices(): Promise<PostTypeChoices> {
  return getStoreValue<PostTypeChoices>(TYPES_KEY, {});
}

export async function setPostType(slug: string, type: PostType): Promise<void> {
  const choices = (await readStoreValueStrict<PostTypeChoices>(TYPES_KEY)) ?? {};
  choices[slug] = type;
  if (!(await setStoreValue(TYPES_KEY, choices))) throw new Error("Could not save the post type");
}
