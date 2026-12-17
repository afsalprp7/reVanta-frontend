import { KERALA_MAP_BOX } from "@/lib/kerala";
import type { MapPoint } from "@/lib/api/profile";

/**
 * Place names from OpenStreetMap's free service (Nominatim):
 *   searchPlaces("Pattambi")      -> places matching a name
 *   findPlaceName({ lat, lng })   -> the name of a spot on the map
 *
 * Their rules (https://operations.osmfoundation.org/policies/nominatim/):
 *   - no search-as-you-type (only when the user presses Search)
 *   - at most 1 request per second
 *   - show "© OpenStreetMap" (the map already shows it)
 */
const BASE_URL = "https://nominatim.openstreetmap.org";

export interface FoundPlace {
  /** Full name, e.g. "Pattambi, Ottapalam, Palakkad, Kerala, 679303, India". Shown in the results list. */
  fullName: string;
  /** Short name we save, e.g. "Pattambi, Palakkad". */
  shortName: string;
  point: MapPoint;
}

/** The parts of an address that Nominatim sends back (only the ones we use). */
interface Address {
  neighbourhood?: string;
  suburb?: string;
  hamlet?: string;
  village?: string;
  town?: string;
  city?: string;
  municipality?: string;
  county?: string;
  state_district?: string;
}

interface NominatimPlace {
  name?: string;
  display_name: string;
  lat: string;
  lon: string;
  address?: Address;
}

/**
 * Makes a short name like "Pattambi, Palakkad" or "Kizhayur, Pattambi, Palakkad":
 * the place itself, its area, its town, and its district. Repeated parts are skipped.
 */
function makeShortName(place: NominatimPlace, includeOwnName: boolean): string {
  const a = place.address ?? {};
  const parts = [
    includeOwnName ? place.name : undefined,
    a.suburb ?? a.neighbourhood ?? a.village ?? a.hamlet,
    a.town ?? a.city ?? a.municipality,
    a.state_district ?? a.county,
  ];

  const unique: string[] = [];
  for (const part of parts) {
    const clean = part?.trim();
    if (clean && !unique.includes(clean)) {
      unique.push(clean);
    }
  }

  // Keep it short: at most 3 parts, at most 120 letters (the backend limit).
  const name = unique.slice(0, 3).join(", ");
  return name.length > 0 ? name.slice(0, 120) : place.display_name.split(",").slice(0, 2).join(",").trim();
}

async function askNominatim(path: string, params: URLSearchParams): Promise<unknown> {
  const response = await fetch(`${BASE_URL}${path}?${params}`, { signal: AbortSignal.timeout(10000) });
  if (!response.ok) {
    throw new Error(`Place lookup failed: ${response.status}`);
  }
  return response.json();
}

/** Places in Kerala that match the text. */
export async function searchPlaces(text: string, language: string): Promise<FoundPlace[]> {
  const params = new URLSearchParams({
    q: text,
    format: "jsonv2",
    addressdetails: "1",
    limit: "5",
    countrycodes: "in",
    // Only places inside the Kerala box: left, top, right, bottom.
    viewbox: `${KERALA_MAP_BOX.minLng},${KERALA_MAP_BOX.maxLat},${KERALA_MAP_BOX.maxLng},${KERALA_MAP_BOX.minLat}`,
    bounded: "1",
    "accept-language": language,
  });

  const results = (await askNominatim("/search", params)) as NominatimPlace[];
  return results.map((place) => ({
    fullName: place.display_name,
    shortName: makeShortName(place, true),
    point: { lat: Number(place.lat), lng: Number(place.lon) },
  }));
}

/** The name of the area at a point on the map, e.g. "Kizhayur, Pattambi, Palakkad". null if unknown. */
export async function findPlaceName(point: MapPoint, language: string): Promise<string | null> {
  const params = new URLSearchParams({
    lat: String(point.lat),
    lon: String(point.lng),
    format: "jsonv2",
    addressdetails: "1",
    zoom: "16", // area level (village / suburb), not a single building
    "accept-language": language,
  });

  const place = (await askNominatim("/reverse", params)) as NominatimPlace | { error: string };
  if ("error" in place) {
    return null;
  }
  // For a tapped spot, the "own name" is usually a road or building, so we skip it.
  return makeShortName(place, false);
}
