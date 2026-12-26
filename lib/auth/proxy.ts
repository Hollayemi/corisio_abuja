import type { NextRequest, NextResponse } from "next/server";
import { LEGACY_TOKEN_COOKIE, SESSION_COOKIE, TOKEN_COOKIE } from "./token";

/** Server only. Helpers for calling the NestJS API on a visitor's behalf. */

const REMEMBER_MAX_AGE = 30 * 24 * 60 * 60;

export const backendUrl = () => process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL;

/** Proves to the API that a call comes from this website (see the backend's FRONT_PROXY_SECRET). */
export function proxySecretHeaders(): Record<string, string> {
  const secret = process.env.FRONT_PROXY_SECRET;
  return secret ? { "X-Proxy-Secret": secret } : {};
}

/** The visitor's address as set by the hosting platform, for the API's rate limits. */
export function visitorIp(req: NextRequest): string {
  return (
    req.headers.get("x-real-ip") ??
    req.headers.get("x-forwarded-for")?.split(",").pop()?.trim() ??
    "unknown"
  );
}

/** Cookies are sent automatically, so refuse changes that another site triggered. */
export function isCrossSite(req: NextRequest): boolean {
  const fetchSite = req.headers.get("sec-fetch-site");
  if (fetchSite) return fetchSite !== "same-origin" && fetchSite !== "none";
  const origin = req.headers.get("origin");
  if (!origin) return false;
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  try {
    return new URL(origin).host !== host;
  } catch {
    return true;
  }
}

export function setSessionCookies(req: NextRequest, res: NextResponse, token: string, remember: boolean) {
  const base = {
    path: "/",
    sameSite: "lax" as const,
    secure: req.nextUrl.protocol === "https:" || req.headers.get("x-forwarded-proto") === "https",
    ...(remember ? { maxAge: REMEMBER_MAX_AGE } : {}),
  };
  res.cookies.set(TOKEN_COOKIE, token, { ...base, httpOnly: true });
  res.cookies.set(SESSION_COOKIE, `${remember ? 1 : 0}.${Date.now()}`, base);
  res.cookies.delete(LEGACY_TOKEN_COOKIE);
}

export function clearSessionCookies(res: NextResponse) {
  res.cookies.delete(TOKEN_COOKIE);
  res.cookies.delete(SESSION_COOKIE);
  res.cookies.delete(LEGACY_TOKEN_COOKIE);
}
