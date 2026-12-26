import { SignupAccountType, type StoreMembership, type User } from "@/redux/types";
import { DISPATCH_PATH, isDeskUser, isRider, RIDER_PATH } from "./dispatch";
import { canAccessSuperAdmin, SUPER_ADMIN_PATH } from "./superAdmin";

/**
 * Small helpers shared by the sign in / invite pages, the dashboard layout and
 * the auth forms. Everything that decides "where does this person go" lives
 * here, so changing a route or a role name is a one-file edit.
 */

/** Where the store owner's / staff dashboard lives. */
export const DASHBOARD_PATH = "/dashboard";
/** The dashboard's own sign in page (and its invite page below it). */
export const DASHBOARD_AUTH_PATH = `${DASHBOARD_PATH}/auth`;
/** The store profile form a new STORE_OWNER lands on. */
export const STORE_SETUP_PATH = "/store/setup";

/** The stores this person belongs to (own or otherwise). */
export const storeMemberships = (user?: User | null): StoreMembership[] =>
  user?.memberships ?? [];

/** The store the dashboard opens on: the first membership. */
export const primaryStore = (user?: User | null) => storeMemberships(user)[0] ?? null;

/** Belongs to at least one store (any status, including PENDING). */
export const hasStore = (user?: User | null) =>
  !!user && (storeMemberships(user).length > 0 || user.role?.trim().toLowerCase() === "has_store");

/** Signed up as a store owner, but hasn't created the store yet. */
export const needsStoreSetup = (user?: User | null) =>
  !!user && !hasStore(user) && user.pendingAccountType === SignupAccountType.STORE_OWNER;

/** Who may open the store dashboard: anyone with a store. Platform and dispatch accounts have their own. */
export const canAccessDashboard = (user?: User | null) => hasStore(user);

/**
 * The area that belongs to this person's role. Every sign in and every "wrong area"
 * redirect goes through here. null = a plain customer, who stays on the storefront.
 */
export function homePathFor(user?: User | null): string | null {
  if (!user) return null;
  if (canAccessDashboard(user)) return DASHBOARD_PATH;
  if (canAccessSuperAdmin(user)) return SUPER_ADMIN_PATH;
  if (isRider(user)) return RIDER_PATH;
  if (isDeskUser(user)) return DISPATCH_PATH;
  if (needsStoreSetup(user)) return STORE_SETUP_PATH;
  return null;
}

const within = (path: string, area: string) => path === area || path.startsWith(`${area}/`);

/**
 * Where to go after signing in. A `callbackUrl` (the page they were on) is only followed
 * when it belongs to this person's own area, never to whoever signed out before them.
 */
export function destinationFor(user?: User | null, callbackUrl?: string | string[]): string | null {
  const home = homePathFor(user);
  const wanted = Array.isArray(callbackUrl) ? callbackUrl[0] : callbackUrl;
  if (!home || !wanted || wanted.startsWith("//") || wanted.includes("..")) return home;
  const path = wanted.split(/[?#]/)[0];
  if (path === `${home}/auth` || path.startsWith(`${home}/auth/`)) return home;
  return within(path, home) ? wanted : home;
}

/** "operations_manager" / "OPERATIONS-MANAGER" -> "Operations Manager" */
export function formatRole(role: string) {
  return role
    .trim()
    .split(/[\s_-]+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(" ");
}

/** "a" / "an" in front of a role name: "an Operations Manager" */
export function withArticle(label: string) {
  return `${/^[aeiou]/i.test(label) ? "an" : "a"} ${label}`;
}

export function firstName(name?: string | null, fallback = "there") {
  return name?.trim().split(/\s+/)[0] || fallback;
}

export const NO_DASHBOARD_ACCESS = "This account doesn't have access to the dashboard.";
