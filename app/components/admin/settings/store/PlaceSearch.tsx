"use client";

import { useMapsLibrary } from "@vis.gl/react-google-maps";
import { useEffect, useRef, useState } from "react";

/**
 * Find an address by typing it. To keep the Places bill down it waits for a pause in
 * typing, needs 3 characters, and groups the keystrokes and the pick into one session.
 */
export function PlaceSearch({ onPick }: { onPick: (latitude: number, longitude: number) => void }) {
  const places = useMapsLibrary("places");
  const session = useRef<google.maps.places.AutocompleteSessionToken | null>(null);
  const [query, setQuery] = useState("");
  const [found, setFound] = useState<google.maps.places.PlacePrediction[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const input = query.trim();
    if (!places || input.length < 3) return;
    let stale = false;
    const timer = setTimeout(async () => {
      try {
        session.current ??= new places.AutocompleteSessionToken();
        const { suggestions } = await places.AutocompleteSuggestion.fetchAutocompleteSuggestions({
          input,
          sessionToken: session.current,
          includedRegionCodes: ["ng"],
        });
        if (!stale) {
          setFound(suggestions.flatMap((s) => (s.placePrediction ? [s.placePrediction] : [])));
          setError("");
        }
      } catch {
        if (!stale) setError("Address search isn't available. Click the map instead.");
      }
    }, 400);
    return () => {
      stale = true;
      clearTimeout(timer);
    };
  }, [query, places]);

  async function pick(prediction: google.maps.places.PlacePrediction) {
    setFound([]);
    setQuery("");
    try {
      const place = prediction.toPlace();
      await place.fetchFields({ fields: ["location"] });
      session.current = null;
      if (place.location) onPick(place.location.lat(), place.location.lng());
    } catch {
      setError("Couldn't open that address. Click the map instead.");
    }
  }

  return (
    <div className="relative bg-white">
      <input
        type="search"
        aria-label="Search for an address"
        placeholder="Search for an address or landmark"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          if (e.target.value.trim().length < 3) setFound([]);
        }}
        onKeyDown={(e) => e.key === "Enter" && e.preventDefault()}
        className="h-11 w-full border-b border-neutral-200 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-inset focus:ring-corisio-blue/30"
      />
      {found.length > 0 && (
        <ul className="absolute inset-x-0 top-full z-10 max-h-60 overflow-y-auto border-b border-neutral-200 bg-white shadow-lg">
          {found.map((p) => (
            <li key={p.placeId}>
              <button type="button" onClick={() => pick(p)} className="w-full px-3 py-2.5 text-left text-sm hover:bg-neutral-50">
                {p.text.text}
              </button>
            </li>
          ))}
        </ul>
      )}
      {error && <p role="alert" className="px-3 py-2 text-xs text-red-600">{error}</p>}
    </div>
  );
}
