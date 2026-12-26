import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { getServerUser } from "@/lib/auth/server";
import AdminShell from "@/app/components/admin/layout/AdminShell";
import { superAdminNav } from "@/app/config/superAdmin";
import { canAccessSuperAdmin, SUPER_ADMIN_AUTH_PATH } from "@/lib/auth/superAdmin";
import { formatRole, homePathFor } from "@/lib/auth/staff";

/**
 * Everything inside (protected) needs a signed-in platform staff account.
 * Each page then checks its own permission (see requirePermission), and the
 * backend checks it again on every API call.
 */
export default async function SuperAdminProtectedLayout({ children }: { children: ReactNode }) {
  const user = await getServerUser();

  if (!user) redirect(SUPER_ADMIN_AUTH_PATH);
  if (!canAccessSuperAdmin(user)) redirect(homePathFor(user) ?? `${SUPER_ADMIN_AUTH_PATH}?error=no-access`);

  return (
    <AdminShell
      nav={superAdminNav(user)}
      user={{ name: user.name, email: user.email, role: formatRole(user.role), image: user.avatarUrl }}
    >
      {children}
    </AdminShell>
  );
}
