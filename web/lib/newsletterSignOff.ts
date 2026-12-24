export const NEWSLETTER_SIGNATURE = `Warm regards,

**Mr Ricardo J Pacheco**
Consultant Knee and Sports Injuries Surgeon
Lincolnshire Knee Clinic`;

/** Greeting for the festive season, or null for the rest of the year. */
export function seasonalGreeting(date: Date = new Date()): string | null {
  const month = date.getMonth();
  if (month === 11) return "Merry Christmas and a very happy New Year from all of us at Lincolnshire Knee Clinic.";
  if (month === 0) return "Wishing you a happy and healthy New Year from all of us at Lincolnshire Knee Clinic.";
  return null;
}

/** Tells the AI writers how every newsletter must end. */
export function signOffInstructions(date: Date = new Date()): string {
  const greeting = seasonalGreeting(date);
  const friendlyLine = greeting
    ? `the line "${greeting}"`
    : "one short, warm, original line of your own about knees, movement, recovery or everyday life. Never quote or name a real person, and never promise a medical result";
  return `End with ${friendlyLine}. Follow it with a blank line and then exactly this signature, keeping its line breaks:\n${NEWSLETTER_SIGNATURE}`;
}
