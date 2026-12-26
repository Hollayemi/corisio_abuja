import { NextResponse, type NextRequest } from "next/server";
import { backendUrl, clearSessionCookies, isCrossSite, proxySecretHeaders, visitorIp } from "@/lib/auth/proxy";
import { TOKEN_COOKIE } from "@/lib/auth/token";

export async function POST(req: NextRequest) {
  if (isCrossSite(req)) return new NextResponse(null, { status: 403 });

  const token = req.cookies.get(TOKEN_COOKIE)?.value;
  const base = backendUrl();
  if (token && base) {
    await fetch(`${base}/auth/logout`, {
      method: "POST",
      headers: { ...proxySecretHeaders(), "X-Client-IP": visitorIp(req), Authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(10_000),
    }).catch(() => {});
  }

  const res = new NextResponse(null, { status: 204 });
  clearSessionCookies(res);
  return res;
}
