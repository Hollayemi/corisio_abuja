import type { Metadata } from "next";
import { redirect } from "next/navigation";
import AdminAuthShell from "@/app/components/admin/auth/AdminAuthShell";
import { homePathFor } from "@/lib/auth/staff";
import { getServerUser } from "@/lib/auth/server";
import DispatchLoginForm from "./DispatchLoginForm";

export const metadata: Metadata = { title: "Dispatch Sign In" };

export default async function Page() {
  const user = await getServerUser();
  const home = homePathFor(user);
  if (home) redirect(home);

  return (
    <AdminAuthShell pill="Dispatch" title="Deliveries." description="Sign in with your dispatcher or rider account.">
      <DispatchLoginForm />
    </AdminAuthShell>
  );
}
