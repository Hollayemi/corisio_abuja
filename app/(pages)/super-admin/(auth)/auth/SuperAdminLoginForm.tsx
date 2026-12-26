"use client";

import AdminLoginForm from "@/app/components/admin/auth/AdminLoginForm";

/** The shared sign-in form: whoever signs in lands in the area for their role. */
export default function SuperAdminLoginForm(props: { callbackUrl?: string; initialError: string }) {
  return <AdminLoginForm {...props} />;
}
