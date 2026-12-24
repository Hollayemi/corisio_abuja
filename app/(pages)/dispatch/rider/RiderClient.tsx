"use client";

import { useState, type FormEvent } from "react";
import DeliveryCard, { fieldClass, plainButton, primaryButton } from "@/app/components/dispatch/DeliveryCard";
import { useReasonDialog } from "@/app/components/super-admin/kit";
import { notify } from "@/lib/notify";
import { getErrorMessage } from "@/redux/config/errors";
import { useGetRiderOrdersQuery, useRiderActionMutation } from "@/redux/slices/dispatchApi";
import type { DispatchOrder } from "@/redux/types/dispatch";

function Actions({ order }: { order: DispatchOrder }) {
  const [act, { isLoading }] = useRiderActionMutation();
  const askReason = useReasonDialog();
  const [code, setCode] = useState("");
  const [error, setError] = useState("");

  async function pickup() {
    try {
      await act({ id: order.id, action: "pickup" }).unwrap();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  async function confirm(e: FormEvent) {
    e.preventDefault();
    setError("");
    try {
      await act({ id: order.id, action: "deliver", code }).unwrap();
      notify.success(`${order.orderNumber} delivered`);
    } catch (err) {
      setCode("");
      setError(getErrorMessage(err));
    }
  }

  if (order.status !== "out_for_delivery") {
    return (
      <>
        <button type="button" onClick={pickup} disabled={isLoading || !order.readyForPickup} className={primaryButton}>
          I&apos;ve picked it up
        </button>
        {!order.readyForPickup && <p className="text-sm text-neutral-500">Waiting for the store to pack it.</p>}
        {error && <p role="alert" className="w-full text-sm text-red-600">{error}</p>}
      </>
    );
  }

  return (
    <form onSubmit={confirm} className="w-full space-y-2">
      <label className="block text-sm font-medium text-neutral-900">
        Customer&apos;s 6-digit delivery code
        <input inputMode="numeric" autoComplete="off" maxLength={6} value={code}
          onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
          className={`mt-1 text-center text-xl tracking-[0.5em] ${fieldClass}`} />
      </label>
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      <div className="flex flex-wrap gap-2">
        <button type="submit" disabled={isLoading || code.length !== 6 || order.codeLocked} className={primaryButton}>
          Confirm delivery
        </button>
        <button type="button" disabled={isLoading} className={plainButton}
          onClick={() => askReason({
            title: "Couldn't deliver?",
            description: "The order goes back to the dispatch desk.",
            confirmLabel: "Report it",
            onConfirm: async (reason) => { await act({ id: order.id, action: "failed", reason }).unwrap(); },
          })}>
          Couldn&apos;t deliver
        </button>
      </div>
    </form>
  );
}

export default function RiderClient() {
  const q = useGetRiderOrdersQuery(undefined, { pollingInterval: 30_000 });
  const orders = q.data?.data;

  if (q.isError) return <p role="alert" className="py-10 text-center text-sm text-red-600">{getErrorMessage(q.error)}</p>;
  if (!orders) return <p role="status" className="py-10 text-center text-sm text-neutral-500">Loading…</p>;
  if (orders.length === 0) return <p className="py-10 text-center text-sm text-neutral-500">No deliveries assigned to you right now.</p>;

  return (
    <div className="space-y-4">
      {orders.map((o) => (
        <DeliveryCard key={o.id} order={o}>
          <Actions order={o} />
        </DeliveryCard>
      ))}
    </div>
  );
}
