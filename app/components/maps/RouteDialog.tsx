"use client";

import { AdvancedMarker, Map, Pin, useMap } from "@vis.gl/react-google-maps";
import { useEffect, useRef, useState } from "react";
import { googleDirectionsUrl, MAP_ID, type Destination } from "@/lib/maps/config";
import { decodePolyline, shouldReroute, type Point } from "@/lib/maps/route";
import { getErrorMessage } from "@/redux/config/errors";
import { useGetRouteMutation, type RouteResult } from "@/redux/slices/mapsApi";
import { MapsProvider } from "./MapsProvider";

function RouteLine({ path }: { path: Point[] }) {
  const map = useMap();
  useEffect(() => {
    if (!map || path.length === 0) return;
    const line = new google.maps.Polyline({ map, path, strokeColor: "#2C337C", strokeOpacity: 0.9, strokeWeight: 5 });
    const bounds = new google.maps.LatLngBounds();
    path.forEach((p) => bounds.extend(p));
    map.fitBounds(bounds, 50);
    return () => line.setMap(null);
  }, [map, path]);
  return null;
}

/**
 * The road route from wherever the person is to `destination`. Moving along it costs
 * nothing; a new route is only bought after really leaving it (see lib/maps/route.ts).
 */
export function RouteDialog({ destination, label, close }: { destination: Destination; label: string; close: () => void }) {
  const [getRoute] = useGetRouteMutation();
  const [me, setMe] = useState<Point | null>(null);
  const [route, setRoute] = useState<{ info: RouteResult; path: Point[] } | null>(null);
  const [error, setError] = useState("");
  const trip = useRef({ path: [] as Point[], askedAt: 0, asked: 0, busy: false });

  const { lat, lng, address } = destination;

  useEffect(() => {
    const t = trip.current;
    Object.assign(t, { path: [], askedAt: 0, asked: 0, busy: false });
    if (!("geolocation" in navigator)) {
      queueMicrotask(() => setError("This device can't share its location."));
      return;
    }

    async function ask(origin: Point) {
      t.busy = true;
      t.askedAt = Date.now();
      t.asked += 1;
      try {
        const to = lat != null && lng != null ? { lat, lng } : { address: address ?? "" };
        const info = (await getRoute({ origin, destination: to }).unwrap()).data;
        t.path = decodePolyline(info.polyline);
        setRoute({ info, path: t.path });
        setError("");
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        t.busy = false;
      }
    }

    const watch = navigator.geolocation.watchPosition(
      ({ coords }) => {
        const here = { lat: coords.latitude, lng: coords.longitude };
        setMe(here);
        // The first request is not a reroute, and a failed one is not retried on its own
        if (t.busy) return;
        if (t.asked === 0 || shouldReroute(here, t.path, t.askedAt, t.asked - 1, Date.now())) void ask(here);
      },
      () => setError("Allow location access to see the route from where you are."),
      { enableHighAccuracy: true, maximumAge: 10_000 },
    );
    return () => navigator.geolocation.clearWatch(watch);
  }, [lat, lng, address, getRoute]);

  const end = route?.path.at(-1) ?? (lat != null && lng != null ? { lat, lng } : null);

  return (
    <div className="flex flex-col">
      <div className="flex items-start justify-between gap-4 border-b border-neutral-200 p-4">
        <div>
          <h2 className="text-base font-semibold text-neutral-900">{label}</h2>
          <p className="text-sm text-neutral-500" aria-live="polite">
            {route
              ? `${(route.info.distanceMeters / 1000).toFixed(1)} km · about ${Math.max(1, Math.round(route.info.durationSeconds / 60))} min by road`
              : error
                ? "No route shown"
                : "Finding your route..."}
          </p>
        </div>
        <button type="button" onClick={close} aria-label="Close" className="flex size-8 shrink-0 items-center justify-center rounded-full text-neutral-600 hover:bg-neutral-100">✕</button>
      </div>
      {error && <p role="alert" className="px-4 pt-3 text-sm text-red-600">{error}</p>}
      <MapsProvider fallback={<p className="p-4 text-sm text-neutral-500">The map couldn&apos;t load. Use the button below.</p>}>
        <Map mapId={MAP_ID} defaultCenter={end ?? { lat: 9.0765, lng: 7.4986 }} defaultZoom={13} gestureHandling="greedy" streetViewControl={false} mapTypeControl={false} className="h-[50dvh] w-full">
          {route && <RouteLine path={route.path} />}
          {me && (
            <AdvancedMarker position={me} title="You">
              <div className="size-[18px] translate-y-1/2 rounded-full border-[3px] border-white bg-blue-600 ring-6 ring-blue-600/25" />
            </AdvancedMarker>
          )}
          {end && (
            <AdvancedMarker position={end} title={label}>
              <Pin background="#2C337C" borderColor="#2C337C" glyphColor="#FCB415" />
            </AdvancedMarker>
          )}
        </Map>
      </MapsProvider>
      <div className="p-4">
        <a href={googleDirectionsUrl(destination)} target="_blank" rel="noopener noreferrer" className="block rounded-lg bg-corisio-blue px-4 py-3 text-center text-sm font-semibold text-white">
          Navigate in Google Maps
        </a>
      </div>
    </div>
  );
}
