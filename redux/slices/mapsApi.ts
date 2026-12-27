import type { ApiSuccess } from "../types/api";
import baseApi from "./baseApi";

export type RouteResult = { distanceMeters: number; durationSeconds: number; polyline: string };

export type RouteRequest = {
  origin: { lat: number; lng: number };
  destination: { lat?: number; lng?: number; address?: string };
};

/** Routes come from our API, which holds the Google key and caps how many are bought a day. */
export const mapsApi = baseApi.injectEndpoints({
  endpoints: (b) => ({
    getRoute: b.mutation<ApiSuccess<RouteResult>, RouteRequest>({
      query: (data) => ({ url: "/maps/route", method: "POST", data }),
    }),
  }),
});

export const { useGetRouteMutation } = mapsApi;
