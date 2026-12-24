import crypto from "crypto";
import { readStoreValueStrict, setStoreValue } from "./dataStore";

const STORE_KEY = "newsletter-draft-key";

interface StoredDraftKey {
  /** Only the hash is stored, so the key itself can't be read back. */
  hash: string | null;
  createdAt: string | null;
}

const hashKey = (key: string) => crypto.createHash("sha256").update(key).digest("hex");

export async function getDraftKeyStatus(): Promise<{ active: boolean; createdAt: string | null }> {
  const stored = await readStoreValueStrict<StoredDraftKey>(STORE_KEY);
  return { active: Boolean(stored?.hash), createdAt: stored?.createdAt ?? null };
}

/** Makes a new key and replaces any earlier one. The key is returned once and never again. */
export async function createDraftKey(): Promise<string> {
  const key = `lkc_draft_${crypto.randomBytes(32).toString("base64url")}`;
  const saved = await setStoreValue(STORE_KEY, { hash: hashKey(key), createdAt: new Date().toISOString() });
  if (!saved) throw new Error("The key could not be saved.");
  return key;
}

export async function removeDraftKey(): Promise<boolean> {
  return setStoreValue(STORE_KEY, { hash: null, createdAt: null });
}

export async function isValidDraftKey(key: string): Promise<boolean> {
  if (!key) return false;
  const stored = await readStoreValueStrict<StoredDraftKey>(STORE_KEY);
  if (!stored?.hash) return false;
  return crypto.timingSafeEqual(Buffer.from(hashKey(key), "hex"), Buffer.from(stored.hash, "hex"));
}
