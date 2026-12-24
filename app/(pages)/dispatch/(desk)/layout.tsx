import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import DispatchHeader from "@/app/components/dispatch/DispatchHeader";
import { DISPATCH_AUTH_PATH, DISPATCH_PATH, isDeskUser, isRider, RIDER_PATH } from "@/lib/auth/dispatch";
import { getServerUser } from "@/lib/auth/server";

export default async function DeskLayout({ children }: { children: ReactNode }) {
  const user = await getServerUser();
  if (isRider(user)) redirect(RIDER_PATH);
  if (!user || !isDeskUser(user)) redirect(DISPATCH_AUTH_PATH);

  return (
    <div className="min-h-dvh bg-[#f4f7fc]">
      <DispatchHeader name={user.name} links={[{ href: DISPATCH_PATH, label: "Orders" }, { href: `${DISPATCH_PATH}/riders`, label: "Riders" }]} />
      <main className="mx-auto max-w-5xl px-4 py-6 sm:px-8">{children}</main>
    </div>
  );
}
