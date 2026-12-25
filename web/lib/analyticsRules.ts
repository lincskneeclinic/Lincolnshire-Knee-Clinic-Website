function isUnder(pathname: string, section: string): boolean {
  return pathname === section || pathname.startsWith(`${section}/`);
}

/**
 * Pages where Google Analytics and Microsoft Clarity must never run: the staff
 * pages, which show patient details, and the community forum, where members
 * write about their health (post titles are also page titles, which Google
 * Analytics would record).
 */
export function isAnalyticsFreePath(pathname: string): boolean {
  return isUnder(pathname, "/portal") || isUnder(pathname, "/community");
}

/** True when the address itself holds something personal, such as the email in an unsubscribe link. */
export function hasPersonalDetails(search: string): boolean {
  const params = new URLSearchParams(search);
  return ["email", "code", "token", "token_hash"].some((name) => params.has(name));
}
