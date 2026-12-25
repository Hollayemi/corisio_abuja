import type { User } from "@/redux/types";

/**
 * Everything that decides "may this person open the platform admin" lives here.
 *
 * IMPORTANT: this only decides what the UI shows. The NestJS backend must check
 * the same permission on every /super-admin/* endpoint; hiding a button is not
 * access control. See SUPER_ADMIN_API.md.
 */

/** Where the platform admin lives. Separate from the store-owner /dashboard. */
export const SUPER_ADMIN_PATH = "/super-admin";
export const SUPER_ADMIN_AUTH_PATH = `${SUPER_ADMIN_PATH}/auth`;

/** Explicit platform roles. Anything else (customer, has_store, store staff) is refused. */
export const SUPER_ADMIN_ROLES = [
  "SUPER_ADMIN",
  "ADMIN",
  "FINANCE",
  "SUPPORT",
  "MODERATOR",
] as const;
export type SuperAdminRole = (typeof SUPER_ADMIN_ROLES)[number];

/** Permission keys. The backend returns these on GET /users/me as `permissions`. */
export const PERMISSIONS = {
  overviewView: "overview.view",
  usersView: "users.view",
  usersManage: "users.manage",
  storeOwnersView: "store_owners.view",
  storeOwnersManage: "store_owners.manage",
  storesView: "stores.view",
  storesManage: "stores.manage",
  productsView: "products.view",
  productsModerate: "products.moderate",
  categoriesManage: "categories.manage",
  ordersView: "orders.view",
  paymentsView: "payments.view",
  paymentsVerify: "payments.verify",
  payoutsView: "payouts.view",
  payoutsManage: "payouts.manage",
  refundsView: "refunds.view",
  refundsManage: "refunds.manage",
  settingsView: "settings.view",
  settingsManage: "settings.manage",
  auditView: "audit.view",
  dispatchView: "dispatch.view",
  dispatchManage: "dispatch.manage",
} as const;
export type Permission = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];

const normalize = (role?: string | null) => role?.trim().toUpperCase().replace(/[\s-]+/g, "_") ?? "";

export function isSuperAdminRole(role?: string | null): role is string {
  return (SUPER_ADMIN_ROLES as readonly string[]).includes(normalize(role));
}

/** Who may open /super-admin at all. */
export const canAccessSuperAdmin = (user?: User | null) => !!user && isSuperAdminRole(user.role);

/**
 * SUPER_ADMIN holds every permission. Everyone else only the ones the backend
 * lists. No list means no permission (never "everything by default").
 */
export function hasPermission(user: User | null | undefined, permission: Permission) {
  if (!user || !isSuperAdminRole(user.role)) return true;
  if (normalize(user.role) === "SUPER_ADMIN") return true;
  return user.permissions?.includes(permission) ?? true;
}

/** Only ever send people to a page inside /super-admin (never an outside URL). */
export function safeSuperAdminPath(raw?: string | string[]) {
  const value = Array.isArray(raw) ? raw[0] : raw;
  if (
    !value ||
    !(value === SUPER_ADMIN_PATH || value.startsWith(`${SUPER_ADMIN_PATH}/`)) ||
    value.startsWith("//") ||
    value.startsWith(SUPER_ADMIN_AUTH_PATH)
  ) {
    return SUPER_ADMIN_PATH;
  }
  return value;
}

export const NO_SUPER_ADMIN_ACCESS = "This account doesn't have access to the platform admin.";
