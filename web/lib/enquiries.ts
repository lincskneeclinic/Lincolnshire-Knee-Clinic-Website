// Server-only: the staff list of people waiting to hear from the clinic. It holds
// contact details only. Never save what someone wrote, a symptom or a scan here.
import { createAdminClient } from "@/lib/supabase/admin";
import { setStoreValue, readStoreValueStrict } from "@/lib/dataStore";
import { ENQUIRY_KEEP_DAYS, type Enquiry, type EnquiryStatus } from "@/lib/enquiryTypes";

// One row each, so two forms sent at once cannot overwrite one another
const PREFIX = "enquiry:";

type NewEnquiry = Pick<Enquiry, "kind" | "name" | "phone"> & Partial<Pick<Enquiry, "email" | "clinic" | "funding">>;

/** Never throws: the email to the clinic has already gone, so a problem here must not fail the form. */
export async function saveEnquiry(details: NewEnquiry): Promise<void> {
  const now = new Date().toISOString();
  const enquiry: Enquiry = {
    email: "",
    clinic: "",
    funding: "",
    ...details,
    id: crypto.randomUUID(),
    status: "new",
    received: now,
    updated: now,
  };
  if (!(await setStoreValue(PREFIX + enquiry.id, enquiry))) console.error("Enquiry not added to the staff list");
  // Clears out old entries even if nobody opens the staff screen
  await listEnquiries().catch((error) => console.error("Old enquiries not cleared:", error));
}

/** Deletes enquiries older than ENQUIRY_KEEP_DAYS, then returns the rest, newest first. */
export async function listEnquiries(): Promise<Enquiry[]> {
  const admin = createAdminClient();
  const { data, error } = await admin.from("app_kv_store").select("key, value").like("key", `${PREFIX}%`);
  if (error) throw new Error(`Could not read the enquiries: ${error.message}`);

  const cutoff = new Date(Date.now() - ENQUIRY_KEEP_DAYS * 24 * 60 * 60 * 1000).toISOString();
  const rows = (data ?? []) as { key: string; value: Enquiry }[];
  const old = rows.filter((row) => row.value.received < cutoff).map((row) => row.key);
  if (old.length) {
    const { error: deleteError } = await admin.from("app_kv_store").delete().in("key", old);
    if (deleteError) console.error("Old enquiries not deleted:", deleteError);
  }
  return rows
    .map((row) => row.value)
    .filter((enquiry) => enquiry.received >= cutoff)
    .sort((a, b) => b.received.localeCompare(a.received));
}

export async function setEnquiryStatus(id: string, status: EnquiryStatus): Promise<void> {
  const enquiry = await readStoreValueStrict<Enquiry>(PREFIX + id);
  if (!enquiry) return;
  const saved = await setStoreValue(PREFIX + id, { ...enquiry, status, updated: new Date().toISOString() });
  if (!saved) throw new Error("Could not save the enquiry");
}

export async function deleteEnquiry(id: string): Promise<void> {
  const { error } = await createAdminClient().from("app_kv_store").delete().eq("key", PREFIX + id);
  if (error) throw new Error(`Could not delete the enquiry: ${error.message}`);
}
