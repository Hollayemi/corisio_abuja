import type { Metadata } from "next";
import { PERMISSIONS } from "@/lib/auth/superAdmin";
import { requirePermission } from "@/lib/auth/superAdminServer";
import ProductsClient from "./ProductsClient";

export const metadata: Metadata = { title: "Products" };

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  await requirePermission(PERMISSIONS.productsView);
  const { status } = await searchParams;
  return <ProductsClient initialStatus={typeof status === "string" ? status : ""} />;
}
