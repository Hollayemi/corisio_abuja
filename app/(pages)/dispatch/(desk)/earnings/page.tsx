import type { Metadata } from "next";
import { redirect } from "next/navigation";
import AdminPageHeader from "@/app/components/admin/AdminPageHeader";
import { EarningsView } from "@/app/components/admin/earnings/EarningsView";
import { getServerUser } from "@/lib/auth/server";
import { DISPATCH_PATH, DISPATCH_WALLET_ID } from "@/lib/auth/dispatch";

export const metadata: Metadata = { title: "Earnings" };

export default async function Page() {
  const user = await getServerUser();
  if (!user?.dispatchOwner) redirect(DISPATCH_PATH);

  return (
    <div className="space-y-6">
      <AdminPageHeader title="Earnings" description="Delivery fees earned and what the company can withdraw." />
      <EarningsView storeId={DISPATCH_WALLET_ID} isOwner />
    </div>
  );
}
