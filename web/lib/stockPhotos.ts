// Server-only. Suggests photos for social posts from Pexels (free stock photos)
// using PEXELS_API_KEY. https://www.pexels.com/api/documentation/
import { GoogleGenerativeAI } from "@google/generative-ai";
import { generateContentWithRetry } from "./geminiRetry";
import { readStoreValueStrict, setStoreValue } from "./dataStore";

const API = "https://api.pexels.com/v1";
const USED_KEY = "social-used-photos";

// Already used in posts made and scheduled before this tab offered photos.
const USED_BEFORE = [
  4422912, 5356694, 7298631, 7476954, 7500424, 7657884, 7658779, 7658787, 7658795, 7729140, 7880277,
  8497929, 8518990, 8763984, 9400762, 9517935, 9519544, 10387321, 11099504, 11267186, 11349880, 17979447,
];

export function photosConfigured(): boolean {
  return !!process.env.PEXELS_API_KEY;
}

export interface SuggestedPhoto {
  id: number;
  thumbnail: string;
  alt: string;
  photographer: string;
  page: string;
}

interface PexelsPhoto {
  id: number;
  url: string;
  alt: string;
  photographer: string;
  src: { medium: string; large2x: string };
}

async function pexels<T>(path: string): Promise<T> {
  const res = await fetch(`${API}${path}`, {
    headers: { Authorization: process.env.PEXELS_API_KEY! },
    cache: "no-store",
  });
  if (res.status === 401 || res.status === 403) throw new Error("Pexels refused the key.");
  if (res.status === 429) throw new Error("Too many photo searches for now. Try again in an hour.");
  if (!res.ok) throw new Error(`Photo search failed (${res.status}).`);
  return res.json() as Promise<T>;
}

const OLDER_TOPICS = /replacement|arthritis|osteoarthritis|wear|older|retire/i;

/** A few search words for the photo, with the person's age suited to the subject. */
export async function photoSearchWords(description: string, topic: string): Promise<string> {
  const age = OLDER_TOPICS.test(`${topic} ${description}`) ? "senior " : "";
  const fallback = `${age}${description.replace(/[^\p{L}\s]/gu, " ").split(/\s+/).filter((w) => w.length > 3).slice(0, 5).join(" ")}`.trim();
  if (!process.env.GEMINI_API_KEY) return fallback || `${age}knee`;
  try {
    const model = new GoogleGenerativeAI(process.env.GEMINI_API_KEY).getGenerativeModel({ model: "gemini-3.5-flash" });
    const result = await generateContentWithRetry(
      model,
      `Write a 3 to 6 word stock photo search for this social post picture. The photo must look natural and real, not staged or like a model. The person's age must fit the subject (say "senior" or "older" for arthritis and joint replacement). Where it suits the subject, the knee should be in view, so include "knee". Reply with the search words only.\n\nPost topic: ${topic}\nPicture wanted: ${description}`
    );
    const words = (result.response.text() || "").replace(/["'\n.]/g, " ").trim();
    return words && words.length < 80 ? words : fallback;
  } catch (error) {
    console.error("Photo search words failed, using the description:", error);
    return fallback || `${age}knee`;
  }
}

async function usedIds(): Promise<number[]> {
  return (await readStoreValueStrict<number[]>(USED_KEY)) || [];
}

/** Up to eight photos the clinic has not used yet. */
export async function suggestPhotos(words: string): Promise<SuggestedPhoto[]> {
  const [data, used] = await Promise.all([
    pexels<{ photos: PexelsPhoto[] }>(`/search?query=${encodeURIComponent(words)}&per_page=40`),
    usedIds(),
  ]);
  const taken = new Set([...USED_BEFORE, ...used]);
  return data.photos
    .filter((p) => !taken.has(p.id))
    .slice(0, 8)
    .map((p) => ({ id: p.id, thumbnail: p.src.medium, alt: p.alt, photographer: p.photographer, page: p.url }));
}

/** Copies the chosen photo into the website's own storage and remembers it, so it is not suggested again. */
export async function keepPhoto(id: number): Promise<string> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "");
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("Image storage is not configured.");

  const photo = await pexels<PexelsPhoto>(`/photos/${id}`);
  const image = await fetch(photo.src.large2x);
  if (!image.ok) throw new Error("The photo could not be downloaded.");

  const path = `content-pipeline-images/pexels-${id}.jpg`;
  const upload = await fetch(`${url}/storage/v1/object/${path}`, {
    method: "POST",
    headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "image/jpeg", "x-upsert": "true" },
    body: new Uint8Array(await image.arrayBuffer()),
  });
  if (!upload.ok) throw new Error(`The photo could not be saved (${upload.status}).`);

  const used = await usedIds();
  if (!used.includes(id)) await setStoreValue(USED_KEY, [...used, id]);
  return `${url}/storage/v1/object/public/${path}`;
}
