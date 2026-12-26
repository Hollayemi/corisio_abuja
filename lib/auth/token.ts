/**
 * The session, as the browser sees it.
 *
 * The backend's access token lives in an httpOnly cookie that scripts can't read. The
 * website's server sets it (app/api/backend) and attaches it to API calls. Beside it is a
 * readable flag cookie that only says "someone is signed in" and changes on every sign in.
 */

export const TOKEN_COOKIE = "corisio_auth";
export const SESSION_COOKIE = "corisio_session";
/** The old script-readable token cookie. Cleared wherever we find it. */
export const LEGACY_TOKEN_COOKIE = "corisio_token";

type Listener = () => void;
const listeners = new Set<Listener>();

/** Subscribe to sign in / sign out / expiry. Returns the unsubscribe. */
export function subscribeSession(listener: Listener) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function sessionChanged() {
  listeners.forEach((l) => l());
}

export function readSession(): string | null {
  if (typeof document === "undefined") return null;

  for (const part of document.cookie.split("; ")) {
    const eq = part.indexOf("=");
    if (eq > 0 && part.slice(0, eq) === SESSION_COOKIE) return part.slice(eq + 1) || null;
  }
  return null;
}

/** Forget the session in this tab (the server has already dropped the token). */
export function clearSession() {
  if (typeof document === "undefined") return;
  // Always notify: the server's response has usually removed the cookie already
  document.cookie = `${SESSION_COOKIE}=; Path=/; Max-Age=0; SameSite=Lax`;
  sessionChanged();
}

/** Sign out: ends the backend session and removes both cookies. */
export async function endSession() {
  try {
    await fetch("/api/session/logout", { method: "POST", keepalive: true });
  } catch {
    // offline: the local sign out below still happens
  }
  clearSession();
}
