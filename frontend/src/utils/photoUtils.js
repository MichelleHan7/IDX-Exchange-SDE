
/**
 * Normalize legacy MLS photo data into an array of usable URLs.
 *
 * MySQL responses may contain serialized JSON, an already
 * parsed array, null values, or malformed legacy data.
 *
 * Returning an empty array for invalid input allows image
 * components to display a fallback instead of crashing.
 */
export function getPhotoUrls(rawPhotos) {
  if (!rawPhotos) return [];

  try {
    // Parse only strings because some database responses
    // may already contain a JavaScript array.
    const parsed =
      typeof rawPhotos === "string"
        ? JSON.parse(rawPhotos)
        : rawPhotos;

    // Valid JSON is not necessarily a photo array.
    // Reject objects, numbers, null, and other data types.
    if (!Array.isArray(parsed)) {
      return [];
    }

    // Remove non-string entries and whitespace before
    // retaining only HTTP(S) URL candidates.
    // Actual image availability is handled by the components.
    return parsed
      .filter((photo) => typeof photo === "string")
      .map((photo) => photo.trim())
      .filter((photo) => /^https?:\/\/\S+$/i.test(photo));
  } catch {
    // Malformed JSON should affect only the photo display,
    // not the rendering of the entire property card.
    return [];
  }
}
