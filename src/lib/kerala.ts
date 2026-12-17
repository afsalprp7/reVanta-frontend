/**
 * Kerala data for forms and maps. Same as the backend list (packages/constants/src/kerala.ts).
 * District names on screen come from the messages files ("Districts"), these are the saved values.
 */
export const KERALA_DISTRICTS = [
  "Thiruvananthapuram",
  "Kollam",
  "Pathanamthitta",
  "Alappuzha",
  "Kottayam",
  "Idukki",
  "Ernakulam",
  "Thrissur",
  "Palakkad",
  "Malappuram",
  "Kozhikode",
  "Wayanad",
  "Kannur",
  "Kasaragod",
] as const;

export type KeralaDistrict = (typeof KERALA_DISTRICTS)[number];

/** A box around Kerala. The backend refuses points outside it. */
export const KERALA_MAP_BOX = {
  minLat: 8.0,
  maxLat: 13.0,
  minLng: 74.7,
  maxLng: 77.6,
} as const;

/** Where the map starts when no location is saved yet (middle of Kerala). */
export const KERALA_CENTER = { lat: 10.5, lng: 76.3 } as const;

export function isDistrict(value: string | null): value is KeralaDistrict {
  return value !== null && (KERALA_DISTRICTS as readonly string[]).includes(value);
}

export function isInsideKerala(point: { lat: number; lng: number }): boolean {
  return (
    point.lat >= KERALA_MAP_BOX.minLat &&
    point.lat <= KERALA_MAP_BOX.maxLat &&
    point.lng >= KERALA_MAP_BOX.minLng &&
    point.lng <= KERALA_MAP_BOX.maxLng
  );
}
