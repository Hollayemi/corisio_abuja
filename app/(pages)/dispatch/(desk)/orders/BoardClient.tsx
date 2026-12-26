"use client";

import { useState } from "react";
import AdminPageHeader from "@/app/components/admin/AdminPageHeader";
import AdminIcon from "@/app/components/admin/layout/AdminIcon";
import DeliveryCard, { fieldClass, plainButton, primaryButton } from "@/app/components/dispatch/DeliveryCard";
import { useReasonDialog } from "@/app/components/super-admin/kit";
import { notify } from "@/lib/notify";
import { getErrorMessage } from "@/redux/config/errors";
import { useDeskActionMutation, useGetDispatchBoardQuery, useListRidersQuery, type DeskAction } from "@/redux/slices/dispatchApi";
import type { DispatchOrder, DispatchView, Rider } from "@/redux/types/dispatch";

const TABS: { view: DispatchView; label: string; empty: string }[] = [
  { view: "open", label: "Open", empty: "New paid delivery orders appear here until a company assigns a rider." },
  { view: "to_assign", label: "Need a rider", empty: "Your orders waiting for another rider." },
  { view: "assigned", label: "Assigned", empty: "Orders waiting for their rider to collect." },
  { view: "out", label: "Out for delivery", empty: "Parcels on the road." },
  { view: "delivered", label: "Delivered", empty: "Completed deliveries." },
];

function Actions({ order, riders }: { order: DispatchOrder; riders: Rider[] }) {
  const [act, { isLoading }] = useDeskActionMutation();
  const askReason = useReasonDialog();

  async function run(a: DeskAction) {
    try {
      await act(a).unwrap();
    } catch (err) {
      notify.error("That didn't work", { message: getErrorMessage(err) });
    }
  }
  const withReason = (action: "failed" | "deliver-without-code", title: string, description: string, confirmLabel: string) =>
    askReason({
      title, description, confirmLabel,
      onConfirm: async (reason) => { await act({ id: order.id, action, reason }).unwrap(); },
    });

  if (order.status === "delivered") return null;

  if (order.status === "out_for_delivery") {
    return (
      <>
        <button type="button" disabled={isLoading} className={plainButton}
          onClick={() => withReason("failed", "Delivery didn't happen?", "The order goes back to the queue for another rider.", "Record failed attempt")}>
          Failed attempt
        </button>
        <button type="button" disabled={isLoading} className={plainButton}
          onClick={() => withReason("deliver-without-code", "Mark delivered without the code?", "Only when you've confirmed with the customer. Your name and reason are logged.", "Mark delivered")}>
          Delivered without code
        </button>
      </>
    );
  }

  return (
    <>
      <select aria-label={`Rider for ${order.orderNumber}`} className={`${fieldClass} sm:w-64`} disabled={isLoading}
        value={order.rider?.id ?? ""}
        onChange={(e) => run(e.target.value ? { id: order.id, action: "assign", riderId: e.target.value } : { id: order.id, action: "unassign" })}>
        <option value="">{order.receiver ? "Choose a rider…" : "Assign a rider to take it…"}</option>
        {riders.filter((r) => r.isActive).map((r) => (
          <option key={r.id} value={r.id}>{r.name} ({r.openDeliveries} open)</option>
        ))}
      </select>
      {order.rider && (
        <button type="button" className={primaryButton} disabled={isLoading || !order.readyForPickup}
          onClick={() => run({ id: order.id, action: "pickup" })}>
          Mark picked up
        </button>
      )}
      {/* No receiver means it's still open: nothing to give back. */}
      {order.receiver && (
        <button type="button" className={plainButton} disabled={isLoading} onClick={() => run({ id: order.id, action: "release" })}>
          Give back
        </button>
      )}
      {!riders.some((r) => r.isActive) && <p className="text-sm text-neutral-500">Add a rider under Riders first.</p>}
    </>
  );
}

export default function BoardClient() {
  const [view, setView] = useState<DispatchView>("open");
  const [search, setSearch] = useState("");
  const board = useGetDispatchBoardQuery({ view, search: search.trim() || undefined }, { pollingInterval: 10_000, refetchOnMountOrArgChange: true });
  const riders = useListRidersQuery(undefined, { pollingInterval: 60_000 });
  const data = board.currentData?.data;

  return (
    <div className="space-y-6">
      <AdminPageHeader title="Deliveries" description="Assign a rider to an open order to make it yours. The first company to assign gets it." />

      <div className="rounded-2xl border border-neutral-100 bg-white px-5 pt-4 sm:px-6">
        <div className="relative">
          <AdminIcon name="search" className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-neutral-400" />
          <input type="search" aria-label="Search deliveries" placeholder={view === "open" ? "Order number or store" : "Order number, receiver, phone or store"}
            className="h-11 w-full rounded-xl bg-neutral-100 pl-11 pr-4 text-sm placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-corisio-blue/30"
            value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <div role="tablist" aria-label="Delivery stage" className="mt-4 flex gap-6 overflow-x-auto">
          {TABS.map((t) => (
            <button key={t.view} type="button" role="tab" aria-selected={view === t.view} onClick={() => setView(t.view)}
              className={`whitespace-nowrap border-b-2 pb-3 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-corisio-blue ${
                view === t.view ? "border-corisio-blue text-corisio-blue" : "border-transparent text-neutral-500 hover:text-neutral-800"
              }`}>
              {t.label}
              {data && t.view !== "delivered" && (
                <span className="ml-2 rounded-full bg-neutral-100 px-2 py-0.5 text-xs text-neutral-600">{data.counts[t.view]}</span>
              )}
            </button>
          ))}
        </div>
      </div>

      {board.isError ? (
        <p role="alert" className="rounded-2xl bg-white py-14 text-center text-sm text-red-600">{getErrorMessage(board.error)}</p>
      ) : !data ? (
        <div role="status" aria-label="Loading" className="h-48 animate-pulse rounded-2xl bg-white" />
      ) : data.orders.length === 0 ? (
        <p className="rounded-2xl bg-white py-14 text-center text-sm text-neutral-500">{TABS.find((t) => t.view === view)!.empty}</p>
      ) : (
        <div className="grid items-start gap-4 2xl:grid-cols-2">
          {data.orders.map((o) => (
            <DeliveryCard key={o.id} order={o}>
              {o.status === "delivered" ? null : <Actions order={o} riders={riders.data?.data ?? []} />}
            </DeliveryCard>
          ))}
        </div>
      )}
    </div>
  );
}
