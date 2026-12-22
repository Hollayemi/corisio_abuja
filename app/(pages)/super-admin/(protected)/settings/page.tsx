import type { Metadata } from "next";
import { PERMISSIONS } from "@/lib/auth/superAdmin";
import { requirePermission } from "@/lib/auth/superAdminServer";
import SettingsClient from "./SettingsClient";

export const metadata: Metadata = { title: "Platform Settings" };

export default async function Page() {
  await requirePermission(PERMISSIONS.settingsView);
  return <SettingsClient />;
}
