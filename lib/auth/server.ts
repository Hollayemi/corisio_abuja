import { cache } from "react";
import { cookies } from "next/headers";
import { API_ROUTES } from "@/redux/config/apiRoutes";
import { isApiSuccess } from "@/redux/config/errors";
import type { User } from "@/redux/types";
import { backendUrl, proxySecretHeaders } from "./proxy";
import { TOKEN_COOKIE } from "./token";

/**
 * The signed-in user, for server components (route guards).
 * Reads the auth cookie and asks the backend who it belongs to, once per request.
 * Returns null when there's no cookie, or the backend doesn't accept the token.
 */
export const getServerUser = cache(async (): Promise<User | null> => {
  const token = (await cookies()).get(TOKEN_COOKIE)?.value;
  if (!token) return null;

  const baseUrl = backendUrl();
  if (!baseUrl) return null;

  try {
    const res = await fetch(`${baseUrl}${API_ROUTES.users.me}`, {
      headers: { ...proxySecretHeaders(), Authorization: `Bearer ${token}`, Accept: "application/json" },
      cache: "no-store",
      signal: AbortSignal.timeout(15_000),
    });
    if (!res.ok) return null;

    const body: unknown = await res.json();
    return isApiSuccess(body) ? (body.data as User) : null;
  } catch {
    return null;
  }
});
