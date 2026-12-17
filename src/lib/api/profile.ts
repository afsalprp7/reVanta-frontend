import { api } from "./client";

/** A point on the map. */
export interface MapPoint {
  lat: number;
  lng: number;
}

export interface Profile {
  /** Saved as +91XXXXXXXXXX, or null if not added yet. */
  phone: string | null;
  whatsappEnabled: boolean;
  district: string | null;
  location: MapPoint | null;
  /** Name of the place, e.g. "Pattambi, Palakkad". */
  placeName: string | null;
}

/** What can be saved. Only the fields that are sent are changed. */
export interface ProfileChanges {
  phone?: string;
  whatsappEnabled?: boolean;
  district?: string;
  location?: MapPoint | null;
  /** Only together with location. */
  placeName?: string;
}

/** React Query key for the logged-in user's profile. */
export const PROFILE_QUERY_KEY = ["users", "me", "profile"] as const;

export const profileApi = {
  get: (signal?: AbortSignal) => api.get<{ profile: Profile }>("/users/me/profile", { signal }),
  save: (changes: ProfileChanges) => api.patch<{ profile: Profile }>("/users/me/profile", changes),
};
