import type { Metadata } from "next";
import { PERMISSIONS } from "@/lib/auth/superAdmin";
import { requirePermission } from "@/lib/auth/superAdminServer";
import CategoriesClient from "./CategoriesClient";

export const metadata: Metadata = { title: "Categories" };

export default async function Page() {
  await requirePermission(PERMISSIONS.productsView);
  return <CategoriesClient />;
}
