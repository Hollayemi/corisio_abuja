import type { Metadata } from "next";
import { PERMISSIONS } from "@/lib/auth/superAdmin";
import { requirePermission } from "@/lib/auth/superAdminServer";
import ActivityClient from "./ActivityClient";

export const metadata: Metadata = { title: "Activity Logs" };

export default async function Page() {
  await requirePermission(PERMISSIONS.auditView);
  return <ActivityClient />;
}
