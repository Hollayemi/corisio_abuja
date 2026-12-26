"use client";

import { useState } from "react";
import AdminPageHeader from "@/app/components/admin/AdminPageHeader";
import { ProfileTab } from "@/app/components/admin/settings/ProfileTab";
import { SecurityTab } from "@/app/components/admin/settings/SecurityTab";

const TABS = [
  { id: "profile", label: "Profile" },
  { id: "security", label: "Security" },
] as const;

/** Personal settings for people who don't have a store: platform admins and dispatch. */
export default function AccountSettings() {
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("profile");

  return (
    <div className="space-y-6">
      <AdminPageHeader title="My account" description="Your profile, password, two-factor sign-in and devices." />
      <div role="tablist" aria-label="Account settings" className="flex gap-2">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
              tab === t.id ? "bg-corisio-500 text-white" : "bg-white text-neutral-700 hover:bg-neutral-50"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>
      {tab === "profile" ? <ProfileTab /> : <SecurityTab />}
    </div>
  );
}
