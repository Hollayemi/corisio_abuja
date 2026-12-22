import type { Metadata } from "next";
import { PERMISSIONS } from "@/lib/auth/superAdmin";
import { requirePermission } from "@/lib/auth/superAdminServer";
import UserDetailClient from "./UserDetailClient";

export const metadata: Metadata = { title: "User" };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  await requirePermission(PERMISSIONS.usersView);
  const { id } = await params;
  return <UserDetailClient id={id} />;
}
