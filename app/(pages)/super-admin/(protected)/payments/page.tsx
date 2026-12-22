import type { Metadata } from "next";
import { PERMISSIONS } from "@/lib/auth/superAdmin";
import { requirePermission } from "@/lib/auth/superAdminServer";
import PaymentsClient from "./PaymentsClient";

export const metadata: Metadata = { title: "Payments" };

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  await requirePermission(PERMISSIONS.paymentsView);
  const { status } = await searchParams;
  return <PaymentsClient initialStatus={typeof status === "string" ? status : ""} />;
}
