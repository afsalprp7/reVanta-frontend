"use client";

// This file uses Leaflet, which only works in the browser.
// Always load it through location-picker.tsx (which turns off server rendering for it).
//
// We use Leaflet directly (not react-leaflet): the map is created when the page shows
// and removed when it hides. Next.js can hide a page and show it again later
// (when you go back to it), and this keeps the map working in that case.
import "leaflet/dist/leaflet.css";
import { useEffect, useRef } from "react";
import L from "leaflet";
import { KERALA_CENTER, KERALA_MAP_BOX } from "@/lib/kerala";
import type { MapPoint } from "@/lib/api/profile";

// The pin. Drawn with CSS (no image files), in the brand green.
const pinIcon = L.divIcon({
  className: "",
  html: '<div style="width:28px;height:28px;border-radius:50% 50% 50% 0;background:#2f6b2a;border:3px solid #fff;transform:rotate(-45deg);box-shadow:0 2px 6px rgba(0,0,0,.35)"></div>',
  iconSize: [28, 28],
  iconAnchor: [14, 28], // the tip of the pin touches the point
});

// The map can't be dragged far away from Kerala.
const keralaLimits = L.latLngBounds(
  [KERALA_MAP_BOX.minLat - 0.5, KERALA_MAP_BOX.minLng - 0.5],
  [KERALA_MAP_BOX.maxLat + 0.5, KERALA_MAP_BOX.maxLng + 0.5],
);

interface LocationMapProps {
  /** Where the pin is, or null for no pin. */
  point: MapPoint | null;
  /** Called when the user taps the map or drags the pin. */
  onPick: (point: MapPoint) => void;
  /** Changes when the map should move to the pin (e.g. after "Use my location"). */
  flyKey: number;
  /** Text for screen readers. */
  label: string;
}

export default function LocationMap({ point, onPick, flyKey, label }: LocationMapProps) {
  const boxRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const pinRef = useRef<L.Marker | null>(null);

  // The newest point and onPick, for the map's click/drag handlers.
  const latest = useRef({ point, onPick });
  useEffect(() => {
    latest.current = { point, onPick };
  });

  // 1. Create the map when the page shows, remove it when the page hides.
  useEffect(() => {
    if (!boxRef.current) {
      return;
    }
    const start = latest.current.point ?? KERALA_CENTER;
    const map = L.map(boxRef.current, {
      center: [start.lat, start.lng],
      zoom: latest.current.point ? 15 : 7,
      minZoom: 7,
      maxBounds: keralaLimits,
      scrollWheelZoom: false,
      zoomControl: false, // added below, at the bottom right (the search bar is at the top)
    });
    L.control.zoom({ position: "bottomright" }).addTo(map);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(map);

    // Tap on the map = put the pin there.
    map.on("click", (event) => latest.current.onPick({ lat: event.latlng.lat, lng: event.latlng.lng }));

    mapRef.current = map;
    return () => {
      map.remove();
      mapRef.current = null;
      pinRef.current = null;
    };
  }, []);

  // 2. Put the pin where the point is (or remove it).
  useEffect(() => {
    const map = mapRef.current;
    if (!map) {
      return;
    }
    if (!point) {
      pinRef.current?.remove();
      pinRef.current = null;
      return;
    }
    if (pinRef.current) {
      pinRef.current.setLatLng([point.lat, point.lng]);
      return;
    }
    // First pin: create it. It can be dragged.
    const pin = L.marker([point.lat, point.lng], { icon: pinIcon, draggable: true }).addTo(map);
    pin.on("dragend", () => {
      const where = pin.getLatLng();
      latest.current.onPick({ lat: where.lat, lng: where.lng });
    });
    pinRef.current = pin;
  }, [point]);

  // 3. Move the map to the pin when flyKey changes (after a search or "Use my location").
  useEffect(() => {
    const map = mapRef.current;
    const target = latest.current.point;
    if (flyKey > 0 && map && target) {
      map.flyTo([target.lat, target.lng], 16);
    }
  }, [flyKey]);

  // Fills the box it is placed in (location-picker.tsx sets the size).
  return <div ref={boxRef} role="group" aria-label={label} className="size-full" />;
}
