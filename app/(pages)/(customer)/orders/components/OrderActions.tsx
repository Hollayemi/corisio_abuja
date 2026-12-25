"use client";

import { useState } from "react";
import { useDialog } from "@/app/components/dialog/DialogProvider";
import useOpenCart from "@/app/components/cart/useOpenCart";
import { removePendingCheckout } from "@/app/utils/pendingCheckout";
import { notify } from "@/lib/notify";
import { getErrorMessage } from "@/redux/config/errors";
import { useAppDispatch } from "@/redux/hooks";
import { addItem } from "@/redux/slices/cartSlice";
import { useCancelOrderMutation, useReorderMutation } from "@/redux/slices/ordersApi";
import type { OrderDetail } from "@/redux/types";

const REASONS = ["Ordered by mistake", "I want to change the items", "Delivery is taking too long", "Found it somewhere else"];

function CancelDialog({ order, onCancelled, close }: { order: OrderDetail; onCancelled: () => void; close: () => void }) {
  const [cancel, { isLoading }] = useCancelOrderMutation();
  const [reason, setReason] = useState(REASONS[0]);
  const [error, setError] = useState("");

  async function confirm() {
    setError("");
    try {
      await cancel({ id: order.id, reason }).unwrap();
      removePendingCheckout(order.id);
      close();
      onCancelled();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  return (
    <div className="p-6">
      <h2 className="text-base font-semibold text-neutral-900">Cancel this order?</h2>
      <p className="mt-2 text-sm text-neutral-500">
        {order.paid ? "You've paid, so we'll request your refund. It's paid back once approved." : "Nothing has been charged."}
      </p>
      <fieldset className="mt-4 space-y-2">
        <legend className="sr-only">Why are you cancelling?</legend>
        {REASONS.map((r) => (
          <label key={r} className="flex items-center gap-3 text-sm text-neutral-800">
            <input type="radio" name="cancel-reason" checked={reason === r} onChange={() => setReason(r)} />
            {r}
          </label>
        ))}
      </fieldset>
      {error && <p role="alert" className="mt-3 text-sm text-red-600">{error}</p>}
      <div className="mt-6 flex justify-end gap-3">
        <button type="button" onClick={close} disabled={isLoading} className="h-10 rounded-lg border border-neutral-300 px-4 text-sm font-medium">
          Keep order
        </button>
        <button type="button" onClick={confirm} disabled={isLoading} className="h-10 rounded-lg bg-red-600 px-4 text-sm font-medium text-white disabled:opacity-50">
          {isLoading ? "Cancelling…" : "Cancel order"}
        </button>
      </div>
    </div>
  );
}

export default function OrderActions({ order, onCancelled }: { order: OrderDetail; onCancelled: () => void }) {
  const [reorder, { isLoading }] = useReorderMutation();
  const dispatch = useAppDispatch();
  const openCart = useOpenCart();
  const { openDialog } = useDialog();

  async function again() {
    try {
      const { data } = await reorder(order.id).unwrap();
      for (const { productId, quantity, ...item } of data.items) {
        dispatch(
          addItem({
            item: {
              ...item,
              id: productId,
              storeId: data.store.id,
              storeName: data.store.name,
              storeSlug: data.store.slug,
              storeLogo: data.store.logo,
            },
            quantity,
          }),
        );
      }
      const missing = data.unavailableItemIds.length;
      if (data.items.length === 0) return notify.error("Nothing to add", { message: "Those items are sold out right now." });
      if (missing) notify.error("Some items are sold out", { message: `${missing} ${missing === 1 ? "item wasn't" : "items weren't"} added to your cart.` });
      openCart();
    } catch (err) {
      notify.error("Couldn't reorder", { message: getErrorMessage(err) });
    }
  }

  const cancel = () =>
    openDialog(({ close }) => <CancelDialog order={order} onCancelled={onCancelled} close={close} />, {
      side: "center",
      width: "sm",
      title: "Cancel this order?",
    });

  return (
    <div className="mt-4 flex flex-wrap gap-3">
      <button type="button" onClick={again} disabled={isLoading} className="h-11 rounded-xl bg-corisio-blue px-5 text-sm font-semibold text-white disabled:opacity-50">
        {isLoading ? "Adding…" : "Order again"}
      </button>
      {order.canCancel && (
        <button type="button" onClick={cancel} className="h-11 rounded-xl border border-red-200 px-5 text-sm font-semibold text-red-600 hover:bg-red-50">
          Cancel order
        </button>
      )}
    </div>
  );
}
