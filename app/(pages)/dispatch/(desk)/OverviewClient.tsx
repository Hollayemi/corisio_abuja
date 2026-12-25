"use client";

import Link from "next/link";
import AdminPageHeader from "@/app/components/admin/AdminPageHeader";
import { StatCard, StatCardRow } from "@/app/components/admin/StatCard";
import DeliveryCard from "@/app/components/dispatch/DeliveryCard";
import { formatNaira } from "@/app/utils/product";
import { DISPATCH_PATH } from "@/lib/auth/dispatch";
import { getErrorMessage } from "@/redux/config/errors";
import { useGetDispatchBoardQuery, useGetDispatchOverviewQuery } from "@/redux/slices/dispatchApi";
import { DISPATCH_WALLET, useGetPayoutSummaryQuery } from "@/redux/slices/payoutsApi";

const link = "text-sm font-medium text-corisio-blue hover:underline";

export default function OverviewClient({ isOwner }: { isOwner: boolean }) {
  const stats = useGetDispatchOverviewQuery(undefined, { pollingInterval: 30_000 });
  const waiting = useGetDispatchBoardQuery({ view: "open" }, { pollingInterval: 15_000, refetchOnMountOrArgChange: true });
  const money = useGetPayoutSummaryQuery(DISPATCH_WALLET, { skip: !isOwner });
  const s = stats.data?.data;
  const wallet = money.data?.data;
  const next = waiting.data?.data.orders.slice(0, 3);

  const cards = [
    { label: "Open to take", value: s?.open },
    { label: "Need a rider", value: s?.toAssign },
    { label: "Assigned", value: s?.assigned },
    { label: "Out for delivery", value: s?.out },
    { label: "Delivered today", value: s?.deliveredToday },
    { label: "Active riders", value: s?.activeRiders },
  ];

  return (
    <div className="space-y-6">
      <AdminPageHeader title={s?.company ?? "Overview"} description="What's waiting, what's on the road and what's done today." />

      {stats.isError ? (
        <p role="alert" className="rounded-2xl bg-white p-6 text-sm text-red-600">{getErrorMessage(stats.error)}</p>
      ) : (
        <StatCardRow>
          {cards.map((c) => (
            <StatCard key={c.label} label={c.label} value={String(c.value ?? 0)} loading={!s} />
          ))}
        </StatCardRow>
      )}

      {isOwner && wallet && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-neutral-100 bg-white p-6">
          <div>
            <p className="text-sm text-neutral-500">Available to withdraw</p>
            <p className="mt-1 text-3xl font-semibold tabular-nums text-neutral-900">{formatNaira(wallet.available)}</p>
            <p className="mt-1 text-sm text-neutral-500">{formatNaira(wallet.pendingClearing)} still clearing</p>
          </div>
          <Link href={`${DISPATCH_PATH}/earnings`} className={link}>View earnings</Link>
        </div>
      )}

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-neutral-900">Open deliveries, oldest first</h2>
          <Link href={`${DISPATCH_PATH}/orders`} className={link}>All deliveries</Link>
        </div>
        {next && next.length === 0 && (
          <p className="rounded-2xl bg-white py-10 text-center text-sm text-neutral-500">No open deliveries right now.</p>
        )}
        {next?.map((o) => <DeliveryCard key={o.id} order={o} />)}
      </section>
    </div>
  );
}
