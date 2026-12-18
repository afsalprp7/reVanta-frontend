"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import dynamic from "next/dynamic";
import { Check, Loader2, LocateFixed, MapPin, Search } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import type { MapPoint } from "@/lib/api/profile";
import { isInsideKerala } from "@/lib/kerala";
import { findPlaceName, searchPlaces, type FoundPlace } from "@/lib/place-search";
import { cn } from "@/lib/utils";

// The map only works in the browser, so it is not rendered on the server.
// A grey box shows while it loads.
const LocationMap = dynamic(() => import("./location-map"), {
  ssr: false,
  loading: () => <div className="size-full animate-pulse bg-muted" />,
});

type LocateError = "denied" | "outside" | "failed" | "notFound" | "searchFailed";

interface LocationPickerProps {
  point: MapPoint | null;
  /** Name of the place, e.g. "Pattambi, Palakkad". */
  placeName: string | null;
  /**
   * Called when the place changes. placeName is null at first when the user taps the map;
   * a moment later it is called again with the name (once we have looked it up).
   */
  onChange: (point: MapPoint, placeName: string | null) => void;
  /** Height of the map. Default: medium on phones, tall on computers. */
  mapHeight?: string;
}

/**
 * A big map with a search bar on top and a "Use my location" button.
 * Tap the map or drag the pin to change the place.
 */
export function LocationPicker({ point, placeName, onChange, mapHeight = "h-[26rem] sm:h-[30rem] lg:h-[36rem]" }: LocationPickerProps) {
  const t = useTranslations("MapPicker");
  const locale = useLocale();
  const [locating, setLocating] = useState(false);
  const [error, setError] = useState<LocateError | null>(null);
  // Goes up by 1 each time the map should move to the pin.
  const [flyKey, setFlyKey] = useState(0);

  // Place search
  const [searchText, setSearchText] = useState("");
  const [searching, setSearching] = useState(false);
  const [places, setPlaces] = useState<FoundPlace[]>([]);
  const lastSearchTime = useRef(0);

  // Looking up the name of a tapped spot
  const [findingName, setFindingName] = useState(false);
  const nameTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const nameRequestNumber = useRef(0);

  // Stop a waiting lookup when the page closes.
  useEffect(() => {
    return () => {
      if (nameTimer.current) {
        clearTimeout(nameTimer.current);
      }
    };
  }, []);

  /**
   * Looks up the name of a spot, 1 second after the last tap
   * (OpenStreetMap allows 1 request per second, and people often tap a few times).
   */
  const lookUpName = (spot: MapPoint) => {
    if (nameTimer.current) {
      clearTimeout(nameTimer.current);
    }
    nameRequestNumber.current += 1;
    const myNumber = nameRequestNumber.current;
    setFindingName(true);

    nameTimer.current = setTimeout(async () => {
      let name: string | null = null;
      try {
        name = await findPlaceName(spot, locale);
      } catch {
        name = null; // no name is fine: the map point is still saved
      }
      // Only use the answer if the user has not picked another spot meanwhile.
      if (myNumber === nameRequestNumber.current) {
        setFindingName(false);
        if (name) {
          onChange(spot, name);
        }
      }
    }, 1000);
  };

  /** Stop any name lookup (e.g. when a search result already gives us the name). */
  const stopLookingUpName = () => {
    if (nameTimer.current) {
      clearTimeout(nameTimer.current);
    }
    nameRequestNumber.current += 1;
    setFindingName(false);
  };

  // Tap on the map or drag the pin.
  const pick = (newPoint: MapPoint) => {
    if (!isInsideKerala(newPoint)) {
      setError("outside");
      return;
    }
    setError(null);
    onChange(newPoint, null);
    lookUpName(newPoint);
  };

  const search = async () => {
    const text = searchText.trim();
    // OpenStreetMap allows at most 1 search per second.
    if (text.length < 2 || searching || Date.now() - lastSearchTime.current < 1000) {
      return;
    }
    lastSearchTime.current = Date.now();
    setSearching(true);
    setError(null);
    setPlaces([]);
    try {
      const found = await searchPlaces(text, locale);
      if (found.length === 0) {
        setError("notFound");
      }
      setPlaces(found);
    } catch {
      setError("searchFailed");
    } finally {
      setSearching(false);
    }
  };

  // Enter in the search box searches (instead of saving the whole form). Escape closes the results.
  const handleSearchKeys = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      event.preventDefault();
      search();
    }
    if (event.key === "Escape") {
      setPlaces([]);
    }
  };

  // A search result: we already know its name.
  const choosePlace = (place: FoundPlace) => {
    setPlaces([]);
    if (!isInsideKerala(place.point)) {
      setError("outside");
      return;
    }
    setError(null);
    stopLookingUpName();
    onChange(place.point, place.shortName);
    setFlyKey((key) => key + 1);
  };

  const useMyLocation = () => {
    if (!navigator.geolocation) {
      setError("failed");
      return;
    }
    setLocating(true);
    setError(null);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocating(false);
        const here = { lat: position.coords.latitude, lng: position.coords.longitude };
        if (!isInsideKerala(here)) {
          setError("outside");
          return;
        }
        onChange(here, null);
        lookUpName(here);
        setFlyKey((key) => key + 1);
      },
      (problem) => {
        setLocating(false);
        if (problem.code === problem.PERMISSION_DENIED) {
          setError("denied");
        } else {
          setError("failed");
        }
      },
      { enableHighAccuracy: true, timeout: 15000 },
    );
  };

  return (
    <div>
      {/* "isolate" keeps the map's layers inside this box (so they never cover the header or save bar). */}
      <div className={cn("relative isolate", mapHeight)}>
        <LocationMap point={point} onPick={pick} flyKey={flyKey} label={t("mapLabel")} />

        {/* Search bar, floating on top of the map */}
        <div className="absolute inset-x-3 top-3 z-[1000] sm:right-auto sm:w-[26rem]">
          <div className="flex items-center gap-1 rounded-xl border bg-card p-1 shadow-lg">
            <Search className="ml-2 size-4 shrink-0 text-muted-foreground" aria-hidden />
            <input
              type="search"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              onKeyDown={handleSearchKeys}
              placeholder={t("searchPlaceholder")}
              aria-label={t("searchLabel")}
              maxLength={120}
              className="h-9 min-w-0 flex-1 bg-transparent px-1 text-sm outline-none placeholder:text-muted-foreground"
            />
            <Button type="button" size="sm" onClick={search} disabled={searching || searchText.trim().length < 2}>
              {searching ? <Loader2 className="animate-spin" aria-hidden /> : null}
              {t("search")}
            </Button>
          </div>

          {/* Search results: tap one to move the pin there */}
          {places.length > 0 && (
            <ul className="mt-2 max-h-64 divide-y overflow-y-auto rounded-xl border bg-card shadow-lg" aria-label={t("results")}>
              {places.map((place) => (
                <li key={`${place.point.lat},${place.point.lng}`}>
                  <button
                    type="button"
                    onClick={() => choosePlace(place)}
                    className="flex w-full items-start gap-2 px-3 py-2.5 text-left text-sm hover:bg-muted focus-visible:bg-muted focus-visible:outline-none"
                  >
                    <MapPin className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                    {place.fullName}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* "Use my location", floating at the bottom left of the map */}
        <div className="absolute bottom-4 left-3 z-[1000]">
          <Button type="button" variant="outline" onClick={useMyLocation} disabled={locating} className="bg-card shadow-lg">
            {locating ? <Loader2 className="animate-spin" aria-hidden /> : <LocateFixed aria-hidden />}
            {locating ? t("finding") : t("useMine")}
          </Button>
        </div>
      </div>

      {/* Under the map: where the pin is, or what went wrong */}
      <div className="space-y-1 border-t px-5 py-3 text-sm">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-muted-foreground" aria-live="polite">
          {point ? (
            <>
              <Check className="size-4 text-primary" aria-hidden />
              {findingName ? (
                <span className="flex items-center gap-1.5">
                  <Loader2 className="size-3.5 animate-spin" aria-hidden /> {t("findingName")}
                </span>
              ) : (
                <span className="font-medium text-foreground">{placeName ?? t("set")}</span>
              )}
              <span className="font-mono text-xs">
                {point.lat.toFixed(5)}° N, {point.lng.toFixed(5)}° E
              </span>
            </>
          ) : (
            <>
              <MapPin className="size-4" aria-hidden /> {t("hint")}
            </>
          )}
        </div>
        {error && (
          <p role="alert" className="font-medium text-destructive">
            {t(`errors.${error}`)}
          </p>
        )}
      </div>
    </div>
  );
}
