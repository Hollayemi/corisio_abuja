import type { Metadata } from "next";
import { PERMISSIONS } from "@/lib/auth/superAdmin";
import { requirePermission } from "@/lib/auth/superAdminServer";
import UsersClient from "./UsersClient";

export const metadata: Metadata = { title: "Users" };

export default async function Page() {
  await requirePermission(PERMISSIONS.usersView);
  return <UsersClient />;
}
