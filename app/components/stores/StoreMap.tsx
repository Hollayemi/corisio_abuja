"use client";

import { AdvancedMarker, Map, useMap } from "@vis.gl/react-google-maps";
import { useEffect } from "react";
import { MapsProvider } from "@/app/components/maps/MapsProvider";
import { MAP_ID } from "@/lib/maps/config";
import StoreMapOsm from "./StoreMapOsm";
import type { PublicStore } from "@/redux/types";

/** Name label over a logo badge; the tip of the pin sits on the location. */
function Pin({ store, active }: { store: PublicStore; active: boolean }) {
  const ring = active ? "#FCB415" : "#2C337C";
  return (
    <div className={`flex w-[130px] origin-bottom flex-col items-center transition-transform ${active ? "scale-115" : ""}`}>
      <span className="mb-0.5 max-w-full truncate rounded-full bg-white px-2 text-[11px] font-semibold leading-4 text-neutral-800 shadow">
        {store.name}
      </span>
      <span className="relative flex size-[60px] items-center justify-center overflow-hidden rounded-full border-4 text-2xl font-bold text-white shadow-lg" style={{ borderColor: ring, background: ring }}>
        {store.name.charAt(0)}
        {store.logo && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={store.logo} alt="" onError={(e) => (e.currentTarget.style.display = "none")} className="absolute inset-0 size-full rounded-full bg-white object-cover" />
        )}
      </span>
      <span className="-mt-px border-x-[9px] border-t-[12px] border-x-transparent" style={{ borderTopColor: ring }} />
    </div>
  );
}

export type MapView = { key: number; center?: [number, number]; zoom?: number; bounds?: [[number, number], [number, number]] };

/** Moves the map whenever `view.key` changes (user located, recenter, show nearest stores). */
function ViewTo({ view }: { view?: MapView }) {
  const map = useMap();
  useEffect(() => {
    if (!map || !view) return;
    if (view.bounds) {
      const [[aLat, aLng], [bLat, bLng]] = view.bounds;
      map.fitBounds(
        { south: Math.min(aLat, bLat), north: Math.max(aLat, bLat), west: Math.min(aLng, bLng), east: Math.max(aLng, bLng) },
        60,
      );
    } else if (view.center) {
      map.panTo({ lat: view.center[0], lng: view.center[1] });
      map.setZoom(view.zoom ?? 13);
    }
  }, [view, map]);
  return null;
}

/** Takes plain numbers so it only moves when the target really moves, not on every re-render. */
function FlyTo({ lat, lng }: { lat?: number; lng?: number }) {
  const map = useMap();
  useEffect(() => {
    if (!map || lat === undefined || lng === undefined) return;
    map.panTo({ lat, lng });
    if ((map.getZoom() ?? 0) < 14) map.setZoom(14);
  }, [lat, lng, map]);
  return null;
}

type Props = {
  stores: PublicStore[];
  selectedSlug: string | null;
  /** Which of the selected store's locations to fly to. Defaults to its first (closest). */
  selectedLocationId?: string | null;
  /** `locationId` is the pin that was clicked, so a branch pin opens on that branch */
  onSelect: (slug: string | null, locationId?: string) => void;
  center: { lat: number; lng: number };
  user: { lat: number; lng: number } | null;
  view?: MapView;
};

export default function StoreMap(props: Props) {
  const { stores, selectedSlug, selectedLocationId, onSelect, center, user, view } = props;
  const selected = stores.find((s) => s.slug === selectedSlug);
  const selectedLoc = selected?.locations.find((l) => l.id === selectedLocationId) ?? selected?.locations[0];
  return (
    <MapsProvider fallback={<StoreMapOsm {...props} />}>
      {/* "cooperative": scrolling the page never zooms the map by accident */}
      <Map mapId={MAP_ID} defaultCenter={center} defaultZoom={12} gestureHandling="cooperative" streetViewControl={false} mapTypeControl={false} className="h-full w-full">
        <ViewTo view={view} />
        <FlyTo lat={selectedLoc?.latitude} lng={selectedLoc?.longitude} />
        {user && (
          <AdvancedMarker position={user} title="You">
            <div className="size-[18px] translate-y-1/2 rounded-full border-[3px] border-white bg-blue-600 ring-6 ring-blue-600/25" />
          </AdvancedMarker>
        )}
        {/* One pin per location: a store with branches shows on the map once for each */}
        {stores.flatMap((s) =>
          s.locations.map((l) => (
            <AdvancedMarker
              key={`${s.slug}:${l.id}`}
              position={{ lat: l.latitude, lng: l.longitude }}
              zIndex={s.slug === selectedSlug ? 1000 : 0}
              onClick={() => onSelect(s.slug, l.id)}
              title={s.locations.length > 1 ? `${s.name} · ${l.label}` : s.name}
            >
              <Pin store={s} active={s.slug === selectedSlug} />
            </AdvancedMarker>
          )),
        )}
      </Map>
    </MapsProvider>
  );
}
