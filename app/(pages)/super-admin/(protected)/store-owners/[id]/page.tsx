import type { Metadata } from "next";
import { PERMISSIONS } from "@/lib/auth/superAdmin";
import { requirePermission } from "@/lib/auth/superAdminServer";
import StoreOwnerDetailClient from "./StoreOwnerDetailClient";

export const metadata: Metadata = { title: "Store owner" };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  await requirePermission(PERMISSIONS.storeOwnersView);
  const { id } = await params;
  return <StoreOwnerDetailClient id={id} />;
}
