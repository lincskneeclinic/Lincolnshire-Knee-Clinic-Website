import { clinicLocations } from "@/data/clinics";

/** Choices on the "Call me back" form, shared by the form and the API route. */
export const NO_CLINIC_PREFERENCE = "No preference";

/** Clinics that book only through the hospital are left out: the form gives their number instead. */
export const callbackClinics = [
  ...clinicLocations.filter((c) => !c.bookByPhone).map((c) => `${c.town} (${c.name})`),
  NO_CLINIC_PREFERENCE,
];

export const callbackFunding = ["Paying for myself", "Private health insurance", "NHS referral", "Not sure yet"];

/** Accepts UK and international numbers however they are spaced. */
export function isValidPhone(phone: string): boolean {
  return /^[+\d\s().-]+$/.test(phone) && /^\d{10,15}$/.test(phone.replace(/\D/g, ""));
}
