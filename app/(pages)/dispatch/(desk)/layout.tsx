import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import AdminShell from "@/app/components/admin/layout/AdminShell";
import { deskNav } from "@/app/config/dispatch";
import { DISPATCH_AUTH_PATH, isDeskUser, isRider, RIDER_PATH } from "@/lib/auth/dispatch";
import { getServerUser } from "@/lib/auth/server";
import { homePathFor } from "@/lib/auth/staff";

export default async function DeskLayout({ children }: { children: ReactNode }) {
  const user = await getServerUser();
  if (isRider(user)) redirect(RIDER_PATH);
  if (!user || !isDeskUser(user)) redirect(homePathFor(user) ?? DISPATCH_AUTH_PATH);

  const role = user.dispatchOwner ? "Company owner" : "Dispatcher";

  return (
    <AdminShell nav={deskNav(!!user.dispatchOwner)} user={{ name: user.name, email: user.email, role, image: user.avatarUrl }}>
      {children}
    </AdminShell>
  );
}
