import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getServerUser } from "@/lib/auth/server";
import AdminAuthShell from "@/app/components/admin/auth/AdminAuthShell";
import SuperAdminLoginForm from "./SuperAdminLoginForm";
import {
  canAccessSuperAdmin,
  NO_SUPER_ADMIN_ACCESS,
  safeSuperAdminPath,
} from "@/lib/auth/superAdmin";

export const metadata: Metadata = { title: "Platform Admin Sign In" };

export default async function SuperAdminSignInPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const [user, params] = await Promise.all([getServerUser(), searchParams]);
  const callbackUrl = safeSuperAdminPath(params.callbackUrl);

  if (canAccessSuperAdmin(user)) redirect(callbackUrl);

  return (
    <AdminAuthShell
      pill="Corisio platform admin"
      title="Welcome back."
      description="Sign in with your staff account to manage customers, stores, products, orders and payments."
    >
      <SuperAdminLoginForm
        callbackUrl={callbackUrl}
        initialError={params.error === "no-access" ? NO_SUPER_ADMIN_ACCESS : ""}
      />
    </AdminAuthShell>
  );
}
