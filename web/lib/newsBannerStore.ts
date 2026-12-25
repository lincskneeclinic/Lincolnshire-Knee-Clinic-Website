// Server-only: reads and saves the homepage news banner.
import { readStoreValueStrict, setStoreValue } from "@/lib/dataStore";
import {
  DEFAULT_NEWS_BANNER,
  isNewsItemShowing,
  londonToday,
  type NewsBannerSettings,
} from "@/lib/newsBanner";

const NEWS_BANNER_STORE_KEY = "homepage-news-banner";

/** Throws if the database can't be read, so the portal never offers to save over content it could not load. */
export async function readNewsBanner(): Promise<NewsBannerSettings> {
  return (await readStoreValueStrict<NewsBannerSettings>(NEWS_BANNER_STORE_KEY)) ?? DEFAULT_NEWS_BANNER;
}

export function saveNewsBanner(settings: NewsBannerSettings): Promise<boolean> {
  return setStoreValue(NEWS_BANNER_STORE_KEY, settings);
}

/**
 * What the homepage shows today, or null for no banner. A failed read also
 * gives null: showing the starting content could bring back items that were
 * switched off.
 */
export async function getHomepageNews(): Promise<Pick<NewsBannerSettings, "moving" | "items"> | null> {
  try {
    const settings = await readNewsBanner();
    if (!settings.enabled) return null;
    const today = londonToday();
    const items = settings.items.filter((item) => isNewsItemShowing(item, today));
    return items.length > 0 ? { moving: settings.moving, items } : null;
  } catch (error) {
    console.error("Failed to load the homepage news banner:", error);
    return null;
  }
}
