import type { Metadata } from "next";
import { PERMISSIONS } from "@/lib/auth/superAdmin";
import { requirePermission } from "@/lib/auth/superAdminServer";
import StoresClient from "./StoresClient";

export const metadata: Metadata = { title: "Stores" };

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  await requirePermission(PERMISSIONS.storesView);
  const { status } = await searchParams;
  return <StoresClient initialStatus={typeof status === "string" ? status : ""} />;
}
