import type { Metadata } from "next";
import { PERMISSIONS } from "@/lib/auth/superAdmin";
import { requirePermission } from "@/lib/auth/superAdminServer";
import OverviewClient from "./OverviewClient";

export const metadata: Metadata = { title: "Overview" };

export default async function SuperAdminOverviewPage() {
  await requirePermission(PERMISSIONS.overviewView);
  return <OverviewClient />;
}
