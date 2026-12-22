import type { Metadata } from "next";
import { PERMISSIONS } from "@/lib/auth/superAdmin";
import { requirePermission } from "@/lib/auth/superAdminServer";
import OrdersClient from "./OrdersClient";

export const metadata: Metadata = { title: "Orders" };

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  await requirePermission(PERMISSIONS.ordersView);
  const { status } = await searchParams;
  return <OrdersClient initialStatus={typeof status === "string" ? status : ""} />;
}
