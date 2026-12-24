"use client";

import AdminLoginForm from "@/app/components/admin/auth/AdminLoginForm";
import { DISPATCH_PATH, isDeskUser, isRider } from "@/lib/auth/dispatch";

/** The shared sign-in form. Riders are sent on from /dispatch to their own list. */
export default function DispatchLoginForm() {
  return (
    <AdminLoginForm
      callbackUrl={DISPATCH_PATH}
      access={{
        allowed: (user) => isDeskUser(user) || isRider(user),
        denied: "This account doesn't have access to dispatch.",
        destination: "dispatch",
      }}
    />
  );
}
