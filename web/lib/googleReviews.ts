// Server-side fetch of the clinic's Google rating and reviews (Places API (New)).
// Needs GOOGLE_PLACES_API_KEY and GOOGLE_PLACE_ID. If either is missing, or the
// request fails, this returns null and the site falls back to its static wording.

export interface GoogleReview {
  author: string;
  rating: number;
  text: string;
  relativeTime: string;
}

export interface GoogleReviewsData {
  rating: number;
  count: number;
  mapsUrl: string | null;
  /** Opens the clinic's full list of reviews on Google. */
  allReviewsUrl: string | null;
  reviews: GoogleReview[];
}

// Google's terms restrict long-term caching of Places content, so keep this short.
const REVALIDATE_SECONDS = 60 * 60;

// Google returns at most five reviews, however many the clinic has.
const FIELDS = "rating,userRatingCount,googleMapsUri,reviews";
const REVIEWS_LINK_FIELD = "googleMapsLinks.reviewsUri";

function requestPlace(placeId: string, apiKey: string, fieldMask: string) {
  return fetch(
    `https://places.googleapis.com/v1/places/${encodeURIComponent(placeId)}?languageCode=en-GB`,
    {
      headers: {
        "X-Goog-Api-Key": apiKey,
        "X-Goog-FieldMask": fieldMask,
      },
      next: { revalidate: REVALIDATE_SECONDS },
    }
  );
}

export async function getGoogleReviews(): Promise<GoogleReviewsData | null> {
  const apiKey = process.env.GOOGLE_PLACES_API_KEY;
  const placeId = process.env.GOOGLE_PLACE_ID;
  if (!apiKey || !placeId) return null;

  try {
    let res = await requestPlace(placeId, apiKey, `${FIELDS},${REVIEWS_LINK_FIELD}`);
    // The reviews link is a preview field. If Google stops accepting it, still show the reviews.
    if (res.status === 400) res = await requestPlace(placeId, apiKey, FIELDS);
    if (!res.ok) {
      console.error("Google Places request failed:", res.status);
      return null;
    }
    const data = await res.json();
    if (typeof data.rating !== "number" || !data.userRatingCount) return null;

    const reviews: GoogleReview[] = (Array.isArray(data.reviews) ? data.reviews : [])
      .map((r: any) => ({
        author: r?.authorAttribution?.displayName || "Google user",
        rating: Number(r?.rating) || 0,
        text: (r?.text?.text || r?.originalText?.text || "").trim(),
        relativeTime: r?.relativePublishTimeDescription || "",
      }))
      .filter((r: GoogleReview) => r.rating > 0 && r.text.length > 0);

    return {
      rating: data.rating,
      count: data.userRatingCount,
      mapsUrl: data.googleMapsUri || null,
      allReviewsUrl: data.googleMapsLinks?.reviewsUri || data.googleMapsUri || null,
      reviews,
    };
  } catch (err) {
    console.error("Google Places request error:", err);
    return null;
  }
}
