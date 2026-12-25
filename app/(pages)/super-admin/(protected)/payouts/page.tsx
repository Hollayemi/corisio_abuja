import type { Metadata } from "next";
import { PERMISSIONS } from "@/lib/auth/superAdmin";
import { requirePermission } from "@/lib/auth/superAdminServer";
import PayoutsClient from "./PayoutsClient";

export const metadata: Metadata = { title: "Payouts" };

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  await requirePermission(PERMISSIONS.payoutsView);
  const { status, source } = await searchParams;
  return <PayoutsClient initialStatus={typeof status === "string" ? status : ""} initialSource={source === "dispatch" ? "dispatch" : "stores"} />;
}
