import type { Metadata } from "next";
import { PERMISSIONS } from "@/lib/auth/superAdmin";
import { requirePermission } from "@/lib/auth/superAdminServer";
import RefundsClient from "./RefundsClient";

export const metadata: Metadata = { title: "Refunds" };

export default async function Page() {
  await requirePermission(PERMISSIONS.refundsView);
  return <RefundsClient />;
}
