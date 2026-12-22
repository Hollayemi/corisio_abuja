import type { Metadata } from "next";
import { PERMISSIONS } from "@/lib/auth/superAdmin";
import { requirePermission } from "@/lib/auth/superAdminServer";
import StoreDetailClient from "./StoreDetailClient";

export const metadata: Metadata = { title: "Store review" };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  await requirePermission(PERMISSIONS.storesView);
  const { id } = await params;
  return <StoreDetailClient id={id} />;
}
