"use client";

import AdminPageHeader from "@/app/components/admin/AdminPageHeader";
import { EarningsView } from "@/app/components/admin/earnings/EarningsView";
import { useActiveStore } from "@/app/components/admin/verification/useActiveStore";

const TITLE = "Earnings";
const DESCRIPTION = "Your sales, Corisio's commission, delivery fees and what you can withdraw.";

export default function EarningsClient() {
  const { membership, memberships, setPickedId } = useActiveStore();

  if (!membership) {
    return (
      <div className="space-y-6">
        <AdminPageHeader title={TITLE} description={DESCRIPTION} />
        <p className="rounded-2xl bg-white p-8 text-sm text-neutral-600">You don&apos;t have a store yet. Create one to start earning.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title={TITLE}
        description={DESCRIPTION}
        actions={
          memberships.length > 1 ? (
            <select
              aria-label="Store"
              value={membership.storeId}
              onChange={(e) => setPickedId(e.target.value)}
              className="h-11 rounded-xl border border-neutral-200 bg-white px-4 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-corisio-blue/30"
            >
              {memberships.map((m) => (
                <option key={m.storeId} value={m.storeId}>{m.storeName}</option>
              ))}
            </select>
          ) : undefined
        }
      />
      <EarningsView key={membership.storeId} storeId={membership.storeId} isOwner={membership.role?.toUpperCase() === "OWNER"} />
    </div>
  );
}
