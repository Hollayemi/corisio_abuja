import type { Metadata } from "next";
import { redirect } from "next/navigation";
import AdminShell from "@/app/components/admin/layout/AdminShell";
import { riderNav } from "@/app/config/dispatch";
import { DISPATCH_AUTH_PATH, isRider } from "@/lib/auth/dispatch";
import { getServerUser } from "@/lib/auth/server";
import { homePathFor } from "@/lib/auth/staff";
import RiderClient from "./RiderClient";

export const metadata: Metadata = { title: "My Deliveries" };

export default async function Page() {
  const user = await getServerUser();
  if (!user || !isRider(user)) redirect(homePathFor(user) ?? DISPATCH_AUTH_PATH);

  return (
    <AdminShell nav={riderNav} user={{ name: user.name, email: user.email, role: "Rider", image: user.avatarUrl }}>
      <div className="mx-auto max-w-2xl">
        <RiderClient />
      </div>
    </AdminShell>
  );
}
