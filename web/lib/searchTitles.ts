const BRAND_SUFFIX = " | Lincolnshire Knee Clinic";

/**
 * Browser/search title for an operation or injection Mr Pacheco provides,
 * worded the way patients search ("knee replacement Lincolnshire"). Built here
 * rather than stored in data/*.ts because editing an entry there cancels that
 * page's clinical sign-off (see lib/clinicalReview.ts).
 */
export function localServiceTitle(name: string): string {
  return `${name.replace(BRAND_SUFFIX, "")} in Lincolnshire | Mr Pacheco`;
}

/** Article title plus the clinic name, unless that would be cut off in search results. */
export function articleSearchTitle(title: string): string {
  const full = `${title}${BRAND_SUFFIX}`;
  return full.length <= 75 ? full : title;
}

/**
 * Search-result descriptions that name the towns, used instead of the stored
 * metaDescription. Here for the same reason as localServiceTitle.
 */
export const localInjectionDescriptions: Record<string, string> = {
  arthrosamid:
    "Arthrosamid knee injection for arthritis: who it may suit, benefits, risks and recovery. Available with Mr Pacheco in Grimsby and Scunthorpe.",
};
