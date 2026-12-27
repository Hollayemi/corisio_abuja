"use client";

import { APILoadingStatus, APIProvider, useApiLoadingStatus } from "@vis.gl/react-google-maps";
import type { ReactNode } from "react";
import { MAPS_KEY, USE_GOOGLE_MAPS } from "@/lib/maps/config";

function OrFallback({ children, fallback }: { children: ReactNode; fallback: ReactNode }) {
  const status = useApiLoadingStatus();
  const broken = status === APILoadingStatus.FAILED || status === APILoadingStatus.AUTH_FAILURE;
  return broken ? fallback : children;
}

/**
 * Shows the Google map, or `fallback` (the OpenStreetMap one) when Google is switched off,
 * has no key, fails to load or rejects the key.
 */
export function MapsProvider({ children, fallback }: { children: ReactNode; fallback: ReactNode }) {
  if (!USE_GOOGLE_MAPS) return fallback;
  return (
    <APIProvider apiKey={MAPS_KEY} region="NG">
      <OrFallback fallback={fallback}>{children}</OrFallback>
    </APIProvider>
  );
}
