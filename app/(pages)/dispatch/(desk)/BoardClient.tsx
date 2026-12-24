"use client";

import { useState } from "react";
import DeliveryCard, { fieldClass, plainButton, primaryButton } from "@/app/components/dispatch/DeliveryCard";
import { useReasonDialog } from "@/app/components/super-admin/kit";
import { notify } from "@/lib/notify";
import { getErrorMessage } from "@/redux/config/errors";
import { useDeskActionMutation, useGetDispatchBoardQuery, useListRidersQuery, type DeskAction } from "@/redux/slices/dispatchApi";
import type { DispatchOrder, DispatchView, Rider } from "@/redux/types/dispatch";

const TABS: { view: DispatchView; label: string; empty: string }[] = [
  { view: "to_assign", label: "Need a rider", empty: "Paid delivery orders appear here." },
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
        <option value="">Choose a rider…</option>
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
    </>
  );
}

export default function BoardClient() {
  const [view, setView] = useState<DispatchView>("to_assign");
  const [search, setSearch] = useState("");
  const board = useGetDispatchBoardQuery({ view, search: search.trim() || undefined }, { pollingInterval: 20_000 });
  const riders = useListRidersQuery(undefined, { pollingInterval: 60_000 });
  const data = board.currentData?.data;

  return (
    <div className="space-y-4">
      <div role="tablist" aria-label="Delivery stage" className="flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button key={t.view} type="button" role="tab" aria-selected={view === t.view} onClick={() => setView(t.view)}
            className={view === t.view ? primaryButton : plainButton}>
            {t.label}{data && t.view !== "delivered" ? ` (${data.counts[t.view]})` : ""}
          </button>
        ))}
      </div>
      <input type="search" aria-label="Search deliveries" placeholder="Order number, receiver, phone or store" className={fieldClass}
        value={search} onChange={(e) => setSearch(e.target.value)} />

      {board.isError ? (
        <p role="alert" className="py-10 text-center text-sm text-red-600">{getErrorMessage(board.error)}</p>
      ) : !data ? (
        <p role="status" className="py-10 text-center text-sm text-neutral-500">Loading…</p>
      ) : data.orders.length === 0 ? (
        <p className="py-10 text-center text-sm text-neutral-500">{TABS.find((t) => t.view === view)!.empty}</p>
      ) : (
        data.orders.map((o) => (
          <DeliveryCard key={o.id} order={o}>
            {o.status === "delivered" ? null : <Actions order={o} riders={riders.data?.data ?? []} />}
          </DeliveryCard>
        ))
      )}
    </div>
  );
}
