"use client";

import { useState } from "react";
import { useLogout } from "@/lib/auth/hooks";

/** Signs out and loads the sign in page fresh, so nothing from this account is kept. */
export default function useAdminSignOut(signInPath = "/dashboard/auth") {
  const logout = useLogout();
  const [loading, setLoading] = useState(false);

  async function handleSignOut() {
    if (loading) return;
    setLoading(true);
    await logout();
    window.location.replace(signInPath);
  }

  return { signOut: handleSignOut, loading };
}
