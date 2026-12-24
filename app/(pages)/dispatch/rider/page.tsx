import type { Metadata } from "next";
import { redirect } from "next/navigation";
import DispatchHeader from "@/app/components/dispatch/DispatchHeader";
import { DISPATCH_AUTH_PATH, isRider } from "@/lib/auth/dispatch";
import { getServerUser } from "@/lib/auth/server";
import RiderClient from "./RiderClient";

export const metadata: Metadata = { title: "My Deliveries" };

export default async function Page() {
  const user = await getServerUser();
  if (!user || !isRider(user)) redirect(DISPATCH_AUTH_PATH);

  return (
    <div className="min-h-dvh bg-[#f4f7fc]">
      <DispatchHeader name={user.name} />
      <main className="mx-auto max-w-2xl px-4 py-6">
        <RiderClient />
      </main>
    </div>
  );
}
