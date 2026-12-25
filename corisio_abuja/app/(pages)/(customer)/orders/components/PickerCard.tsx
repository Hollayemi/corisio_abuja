"use client";

import Link from "next/link";
import { useState } from "react";
import { getErrorMessage } from "@/redux/config/errors";
import { useListPickersQuery, useSetOrderPickerMutation } from "@/redux/slices/pickersApi";
import type { OrderDetail } from "@/redux/types";

/** The picker and pickup code for an order, with a way to change who collects. */
export default function PickerCard({ order }: { order: OrderDetail }) {
  const open = order.deliveryType.toUpperCase() === "PICKUP" && !["completed", "delivered", "cancelled", "returned"].includes(order.status);
  const { data } = useListPickersQuery(undefined, { skip: !open });
  const [setPicker, { isLoading }] = useSetOrderPickerMutation();
  const [message, setMessage] = useState("");

  if (!open && !order.picker) return null;

  async function save(pickerId?: string) {
    setMessage("");
    try {
      await setPicker({ orderId: order.id, pickerId }).unwrap();
      setMessage(pickerId && order.paid ? "Code sent to your picker." : "Saved.");
    } catch (err) {
      setMessage(getErrorMessage(err));
    }
  }

  return (
    <div className="mt-6 rounded-2xl border border-neutral-200 p-5">
      <p className="text-sm font-semibold text-neutral-900">
        {order.picker ? `${order.picker.name} is collecting this order` : "Who will pick this up?"}
      </p>

      {order.pickupCode && (
        <p className="mt-2 text-sm text-neutral-500">
          Pickup code:{" "}
          <span className="text-lg font-bold tracking-[0.3em] text-neutral-900">{order.pickupCode}</span>
        </p>
      )}

      {open && (
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <select
            aria-label="Picker"
            value={order.picker?.id ?? ""}
            disabled={isLoading}
            onChange={(e) => save(e.target.value || undefined)}
            className="h-11 rounded-xl border border-neutral-200 bg-white px-3 text-sm"
          >
            <option value="">I will collect it myself</option>
            {(data?.data ?? []).map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
          {order.picker?.id && order.paid && (
            <button type="button" disabled={isLoading} onClick={() => save(order.picker?.id ?? undefined)} className="text-sm font-semibold text-corisio-blue hover:underline disabled:opacity-60">
              Send new code
            </button>
          )}
          <Link href="/account?tab=pickers" className="text-sm text-corisio-blue hover:underline">
            Manage pickers
          </Link>
        </div>
      )}

      {message && <p role="status" className="mt-2 text-sm text-neutral-600">{message}</p>}
    </div>
  );
}
