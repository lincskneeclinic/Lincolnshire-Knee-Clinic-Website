/** Mr Pacheco's professional title, in his own wording. Use this rather than retyping it. */
export const CONSULTANT_TITLE = "Consultant Knee and Sports Injuries Surgeon";

/**
 * Title to display next to a person's name. Published articles and clinical
 * sign-offs stored in the database carry the title used at the time, so
 * Mr Pacheco's current title is applied at display and the records stay as they are.
 */
export function professionalTitle(name?: string, storedTitle?: string): string | undefined {
  return name?.includes("Pacheco") ? CONSULTANT_TITLE : storedTitle;
}
