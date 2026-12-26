import { NextResponse, type NextRequest } from "next/server";
import {
  backendUrl,
  clearSessionCookies,
  isCrossSite,
  proxySecretHeaders,
  setSessionCookies,
  visitorIp,
} from "@/lib/auth/proxy";
import { SESSION_COOKIE, TOKEN_COOKIE } from "@/lib/auth/token";

/**
 * The browser's only way to the API: /api/backend/<path> -> <API_URL>/<path>.
 * The token is attached here from the httpOnly cookie, and any token the API hands
 * back is moved into that cookie, so page scripts never see it.
 */

const FORWARDED_REQUEST_HEADERS = ["accept", "content-type", "user-agent", "x-user-lat", "x-user-lng"];
const FORWARDED_RESPONSE_HEADERS = ["content-type", "content-disposition", "cache-control", "retry-after"];
/** A 401 here means "wrong password or code", not "your session ended". */
const KEEP_SESSION_ON_401 = /^(auth\/(login|google|two-factor)|users\/me\/password|admin\/settings\/security\/password)$/;

async function handle(req: NextRequest, ctx: { params: Promise<{ path: string[] }> }) {
  const base = backendUrl();
  if (!base) return failure(500, "The API address is not configured");

  const { path } = await ctx.params;
  if (path.some((p) => p === "." || p === "..") || path[0] === "webhooks") {
    return failure(404, "Not found");
  }
  const changes = req.method !== "GET" && req.method !== "HEAD";
  if (changes && isCrossSite(req)) return failure(403, "Cross-site request refused");

  const headers = new Headers(proxySecretHeaders());
  for (const name of FORWARDED_REQUEST_HEADERS) {
    const value = req.headers.get(name);
    if (value) headers.set(name, value);
  }
  headers.set("X-Client-IP", visitorIp(req));
  const token = req.cookies.get(TOKEN_COOKIE)?.value;
  if (token) headers.set("Authorization", `Bearer ${token}`);

  const route = path.join("/");
  let upstream: Response;
  try {
    upstream = await fetch(`${base}/${path.map(encodeURIComponent).join("/")}${req.nextUrl.search}`, {
      method: req.method,
      headers,
      body: changes ? await req.arrayBuffer() : undefined,
      cache: "no-store",
      redirect: "manual",
      signal: AbortSignal.timeout(30_000),
    });
  } catch {
    return failure(502, "We couldn't reach the server. Please try again.");
  }

  const responseHeaders = new Headers();
  for (const name of FORWARDED_RESPONSE_HEADERS) {
    const value = upstream.headers.get(name);
    if (value) responseHeaders.set(name, value);
  }

  if (!upstream.headers.get("content-type")?.includes("application/json")) {
    return new NextResponse(upstream.body, { status: upstream.status, headers: responseHeaders });
  }

  const body = await upstream.json().catch(() => null);
  const issued: unknown = body?.data?.accessToken;
  if (typeof issued === "string") delete body.data.accessToken;

  const res = NextResponse.json(body, { status: upstream.status, headers: responseHeaders });

  if (typeof issued === "string" && upstream.ok) {
    // "Keep me signed in": the sign-in forms say; other calls keep what was chosen before
    const chosen = req.headers.get("x-remember");
    const remember = chosen ? chosen !== "0" : !req.cookies.get(SESSION_COOKIE)?.value.startsWith("0.");
    setSessionCookies(req, res, issued, remember);
  }
  if (upstream.status === 401 && token && !KEEP_SESSION_ON_401.test(route)) clearSessionCookies(res);

  return res;
}

/** The same error shape the API uses. */
function failure(status: number, message: string) {
  return NextResponse.json({ success: false, errorDetails: { statusCode: status, message } }, { status });
}

export { handle as GET, handle as POST, handle as PUT, handle as PATCH, handle as DELETE };
