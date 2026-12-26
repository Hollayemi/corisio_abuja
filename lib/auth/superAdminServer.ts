import { redirect } from "next/navigation";
import { getServerUser } from "./server";
import { homePathFor } from "./staff";
import {
  canAccessSuperAdmin,
  hasPermission,
  SUPER_ADMIN_AUTH_PATH,
  SUPER_ADMIN_PATH,
  type Permission,
} from "./superAdmin";

/** Server-side route guard for a page. Redirects instead of rendering when it fails. */
export async function requirePermission(permission: Permission) {
  const user = await getServerUser();
  if (!user) redirect(SUPER_ADMIN_AUTH_PATH);
  if (!canAccessSuperAdmin(user)) redirect(homePathFor(user) ?? `${SUPER_ADMIN_AUTH_PATH}?error=no-access`);
  if (!hasPermission(user, permission)) redirect(`${SUPER_ADMIN_PATH}/forbidden`);
  return user;
}
