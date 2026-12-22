"use client";

import AdminLoginForm from "@/app/components/admin/auth/AdminLoginForm";
import { canAccessSuperAdmin, NO_SUPER_ADMIN_ACCESS } from "@/lib/auth/superAdmin";

/** The shared admin sign-in form, set to only let platform staff through. */
export default function SuperAdminLoginForm({
  callbackUrl,
  initialError,
}: {
  callbackUrl: string;
  initialError: string;
}) {
  return (
    <AdminLoginForm
      callbackUrl={callbackUrl}
      initialError={initialError}
      access={{
        allowed: canAccessSuperAdmin,
        denied: NO_SUPER_ADMIN_ACCESS,
        destination: "the platform admin",
      }}
    />
  );
}
