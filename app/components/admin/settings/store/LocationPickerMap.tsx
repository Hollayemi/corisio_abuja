"use client";

import { AdvancedMarker, Map, Pin, useMap } from "@vis.gl/react-google-maps";
import { useEffect } from "react";
import { MapsProvider } from "@/app/components/maps/MapsProvider";
import { ABUJA_CENTER } from "@/app/utils/geo";
import { MAP_ID } from "@/lib/maps/config";
import LocationPickerMapOsm from "./LocationPickerMapOsm";
import { PlaceSearch } from "./PlaceSearch";

/** Keeps the pin in view when the coordinates are typed, searched or taken from the phone. */
function KeepInView({ lat, lng }: { lat: number | null; lng: number | null }) {
  const map = useMap();
  useEffect(() => {
    if (!map || lat === null || lng === null) return;
    if (!map.getBounds()?.contains({ lat, lng })) {
      map.panTo({ lat, lng });
      if ((map.getZoom() ?? 0) < 15) map.setZoom(15);
    }
  }, [map, lat, lng]);
  return null;
}

export type LocationPickerMapProps = {
  latitude: number | null;
  longitude: number | null;
  onChange: (latitude: number, longitude: number) => void;
  disabled?: boolean;
};

/** Search, click the map or drag the pin to set where the store is. */
export default function LocationPickerMap(props: LocationPickerMapProps) {
  const { latitude, longitude, onChange, disabled } = props;
  const position = latitude !== null && longitude !== null ? { lat: latitude, lng: longitude } : null;

  return (
    <MapsProvider fallback={<LocationPickerMapOsm {...props} />}>
      {!disabled && <PlaceSearch onPick={onChange} />}
      <Map
        mapId={MAP_ID}
        defaultCenter={position ?? ABUJA_CENTER}
        defaultZoom={position ? 16 : 12}
        gestureHandling="cooperative"
        streetViewControl={false}
        mapTypeControl={false}
        className="h-72 w-full"
        onClick={(e) => {
          if (!disabled && e.detail.latLng) onChange(e.detail.latLng.lat, e.detail.latLng.lng);
        }}
      >
        <KeepInView lat={latitude} lng={longitude} />
        {position && (
          <AdvancedMarker
            position={position}
            draggable={!disabled}
            onDragEnd={(e) => e.latLng && onChange(e.latLng.lat(), e.latLng.lng())}
          >
            <Pin background="#2C337C" borderColor="#2C337C" glyphColor="#FCB415" />
          </AdvancedMarker>
        )}
      </Map>
    </MapsProvider>
  );
}
