import axios, { type AxiosRequestConfig, type InternalAxiosRequestConfig } from "axios";
import type { BaseQueryFn } from "@reduxjs/toolkit/query";
import { clearSession, readSession } from "@/lib/auth/token";
import { reportUnauthorized } from "@/lib/auth/unauthorized";
import { isApiFailure, isApiSuccess, toApiError } from "./errors";
import type { ApiError, ApiSuccess } from "../types";
import { locationHeaders } from "@/lib/location/store";

export const axiosInstance = axios.create({
  // Same-origin proxy: it holds the token (see app/api/backend)
  baseURL: "/api/backend",
  timeout: 15_000,
  // No default Content-Type — axios sets it per request.
  // JSON → application/json. FormData → multipart/form-data; boundary=...
});

// Every request carries the visitor's location (X-User-Lat / X-User-Lng) when we know it,
// so the backend can put the closest stores and products first without every
// endpoint having to take coordinates. See lib/location/store.ts.
axiosInstance.interceptors.request.use((config) => {
  for (const [name, value] of Object.entries(locationHeaders())) {
    if (!config.headers.has(name)) config.headers.set(name, value);
  }
  return config;
});

// Hosting platforms cap how much a request through our own proxy can carry. Bigger
// uploads go straight to the API with a token that only works for uploading.
const PROXY_BODY_LIMIT = 4 * 1024 * 1024;
const DIRECT_API_URL = process.env.NEXT_PUBLIC_API_URL;

const fileBytes = (form: FormData) =>
  [...form.values()].reduce((sum, v) => sum + (typeof v === "string" ? 0 : v.size), 0);

axiosInstance.interceptors.request.use(async (config) => {
  if (!DIRECT_API_URL || !(config.data instanceof FormData) || fileBytes(config.data) <= PROXY_BODY_LIMIT) {
    return config;
  }
  const { data } = await axiosInstance.post("/auth/upload-ticket");
  config.baseURL = DIRECT_API_URL;
  config.headers.set("Authorization", `Bearer ${data.data.ticket}`);
  config.timeout = 120_000;
  return config;
});

type SessionConfig = InternalAxiosRequestConfig & { hadSession?: boolean };

axiosInstance.interceptors.request.use((config) => {
  (config as SessionConfig).hadSession = readSession() !== null;
  return config;
});

// A 401 means "sign in first" (no token) or "your session ran out" (the token was
// rejected). Either way: drop a rejected token so the app flips to signed out, and tell
// the sign-in prompt (lib/auth/unauthorized.ts) so it can open the login dialog.
//
// The backend sends 401 as a real HTTP status, but its error body also carries the code
// (errorDetails.statusCode), so both are checked.
function handleUnauthorized(config: InternalAxiosRequestConfig | undefined) {
  // Wrong password or code is an answer, not an expired session
  if (/\/(login|google|two-factor|password)$/.test(config?.url ?? "")) return;
  // Judged by how things stood when the request left: the 401 response removes the cookie
  const hadToken = (config as SessionConfig | undefined)?.hadSession ?? false;
  if (hadToken) clearSession();
  reportUnauthorized({ url: config?.url, method: config?.method, hadToken });
}

const is401Body = (body: unknown) => isApiFailure(body) && body.errorDetails.statusCode === 401;

axiosInstance.interceptors.response.use(
  (response) => {
    if (is401Body(response.data)) handleUnauthorized(response.config);
    return response;
  },
  (error: unknown) => {
    if (axios.isAxiosError(error) && (error.response?.status === 401 || is401Body(error.response?.data))) {
      handleUnauthorized(error.config);
    }
    return Promise.reject(error);
  },
);

export type AxiosBaseQueryArgs = {
  url: string;
  method?: AxiosRequestConfig["method"];
  data?: AxiosRequestConfig["data"];
  params?: AxiosRequestConfig["params"];
  headers?: Record<string, string | undefined>;
  /** For the few requests that take longer than usual */
  timeout?: number;
};

const axiosBaseQuery = (): BaseQueryFn<AxiosBaseQueryArgs, unknown, ApiError> =>
  async ({ url, method = "GET", data, params, headers, timeout }, { signal }) => {
    try {
      const response = await axiosInstance.request({
        url,
        method,
        data,
        params,
        signal,
        headers,
        ...(timeout ? { timeout } : {}),
      });

      const body: unknown = response.data;

      if (isApiFailure(body)) return { error: toApiError(body) };
      if (isApiSuccess(body)) return { data: body };

      const fallback: ApiSuccess<unknown> = {
        success: true,
        message: "",
        data: body ?? null,
      };
      return { data: fallback };
    } catch (error) {
      return { error: toApiError(error) };
    }
  };

export default axiosBaseQuery;