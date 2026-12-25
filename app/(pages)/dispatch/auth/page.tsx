import type { Metadata } from "next";
import { redirect } from "next/navigation";
import AdminAuthShell from "@/app/components/admin/auth/AdminAuthShell";
import { isDeskUser, isRider, DISPATCH_PATH, RIDER_PATH } from "@/lib/auth/dispatch";
import { getServerUser } from "@/lib/auth/server";
import DispatchLoginForm from "./DispatchLoginForm";

export const metadata: Metadata = { title: "Dispatch Sign In" };

export default async function Page() {
  const user = await getServerUser();
  if (isRider(user)) redirect(RIDER_PATH);
  if (isDeskUser(user)) redirect(DISPATCH_PATH);

  return (
    <AdminAuthShell pill="Big Energy Logistics" title="Deliveries." description="Sign in with your dispatcher or rider account.">
      <DispatchLoginForm />
    </AdminAuthShell>
  );
}
