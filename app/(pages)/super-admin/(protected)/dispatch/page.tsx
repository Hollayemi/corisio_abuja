import type { Metadata } from "next";
import { PERMISSIONS } from "@/lib/auth/superAdmin";
import { requirePermission } from "@/lib/auth/superAdminServer";
import DispatchClient from "./DispatchClient";

export const metadata: Metadata = { title: "Dispatch Companies" };

export default async function Page() {
  await requirePermission(PERMISSIONS.dispatchView);
  return <DispatchClient />;
}
