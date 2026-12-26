"use client";

import { useState } from "react";
import { useLogout } from "@/lib/auth/hooks";
import { DASHBOARD_AUTH_PATH } from "@/lib/auth/staff";

export default function AdminSignOutButton() {
  const logout = useLogout();
  const [loading, setLoading] = useState(false);

  async function handleClick() {
    setLoading(true);
    await logout();
    window.location.replace(DASHBOARD_AUTH_PATH);
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={loading}
      className="inline-flex h-11 items-center rounded-lg border border-neutral-300 px-5 text-sm font-medium text-neutral-900 transition hover:bg-neutral-50 disabled:cursor-wait disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-corisio-blue"
    >
      {loading ? "Signing out..." : "Sign out"}
    </button>
  );
}
