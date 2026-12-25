// Server-only: business contacts of solicitors and agencies who have sent an
// enquiry. Never add anything about a case, a claimant or their reference.
import { readStoreValueStrict, setStoreValue } from "@/lib/dataStore";
import { londonToday } from "@/lib/newsBanner";

const KEY = "medico-legal-contacts";

export interface MedicoLegalContact {
  firm: string;
  name: string;
  email: string;
  phone: string;
  /** The day they ticked the box for news about our services, or null. */
  newsSince: string | null;
  firstEnquiry: string;
  lastEnquiry: string;
}

type Contacts = Record<string, MedicoLegalContact>;

const read = async () => (await readStoreValueStrict<Contacts>(KEY)) ?? {};

// One at a time: each save rewrites the whole list, so two at once would lose one.
let queue: Promise<unknown> = Promise.resolve();

function change(update: (contacts: Contacts) => void): Promise<void> {
  const saved = queue.then(async () => {
    const contacts = await read();
    update(contacts);
    if (!(await setStoreValue(KEY, contacts))) throw new Error("Could not save the medico-legal contacts");
  });
  queue = saved.catch(() => {});
  return saved;
}

export function saveMedicoLegalContact(
  details: Pick<MedicoLegalContact, "firm" | "name" | "email" | "phone">,
  wantsNews: boolean
): Promise<void> {
  const today = londonToday();
  const email = details.email.toLowerCase();
  return change((contacts) => {
    const known = Object.hasOwn(contacts, email) ? contacts[email] : undefined;
    contacts[email] = {
      firm: details.firm,
      name: details.name,
      email,
      phone: details.phone || known?.phone || "",
      // Leaving the box empty on a later enquiry does not undo an earlier yes
      newsSince: known?.newsSince ?? (wantsNews ? today : null),
      firstEnquiry: known?.firstEnquiry ?? today,
      lastEnquiry: today,
    };
  });
}

export const stopMedicoLegalNews = (email: string) =>
  change((contacts) => {
    if (Object.hasOwn(contacts, email)) contacts[email].newsSince = null;
  });

export const deleteMedicoLegalContact = (email: string) =>
  change((contacts) => {
    delete contacts[email];
  });

/** Most recent enquiry first. */
export async function listMedicoLegalContacts(): Promise<MedicoLegalContact[]> {
  return Object.values(await read()).sort((a, b) => b.lastEnquiry.localeCompare(a.lastEnquiry));
}
