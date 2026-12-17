import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";
import { env } from "./src/env";

const isDev = process.env.NODE_ENV !== "production";
const apiOrigin = new URL(env.NEXT_PUBLIC_API_URL).origin;

/**
 * Content Security Policy: the browser only loads scripts, styles, images and
 * API calls from the places listed here. Add origins only when a feature needs them
 * (Cloudinary and Razorpay come in later steps).
 *
 * 'unsafe-inline' for scripts is needed for Next.js's inline bootstrap scripts on
 * static pages. A stricter nonce-based CSP can replace it later (it makes every page dynamic).
 */
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  // Map pictures (tiles) come from OpenStreetMap.
  "img-src 'self' data: blob: https://tile.openstreetmap.org",
  "font-src 'self'",
  // Place search on the map uses OpenStreetMap (nominatim).
  `connect-src 'self' ${apiOrigin} https://nominatim.openstreetmap.org${isDev ? " ws://localhost:*" : ""}`,
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
  ...(isDev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  // Location is used for "shops near me"; everything else is off.
  { key: "Permissions-Policy", value: "geolocation=(self), camera=(), microphone=(), payment=(), usb=()" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Hide the floating "N" button in development (errors still show when something breaks).
  devIndicators: false,
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

// Connects next-intl's per-request config (which messages file to load).
const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

export default withNextIntl(nextConfig);
