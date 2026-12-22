import type { Metadata } from "next";
import { PERMISSIONS } from "@/lib/auth/superAdmin";
import { requirePermission } from "@/lib/auth/superAdminServer";
import StoreOwnersClient from "./StoreOwnersClient";

export const metadata: Metadata = { title: "Store Owners" };

export default async function Page() {
  await requirePermission(PERMISSIONS.storeOwnersView);
  return <StoreOwnersClient />;
}
