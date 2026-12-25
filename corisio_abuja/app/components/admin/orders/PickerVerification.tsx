"use client";

import { useState, type FormEvent } from "react";
import { notify } from "@/lib/notify";
import { getErrorMessage } from "@/redux/config/errors";
import { useVerifyPickupMutation } from "@/redux/slices/adminOrdersApi";
import type { AdminOrderDetail } from "@/redux/types";

/** Who is collecting, and the box for their one-time code. */
export function PickerVerification({ order }: { order: AdminOrderDetail }) {
  const [verify, { isLoading }] = useVerifyPickupMutation();
  const [code, setCode] = useState("");
  const [error, setError] = useState("");

  if (!order.picker) return null;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    try {
      await verify({ id: order.id, code }).unwrap();
      notify.success("Pickup confirmed", { message: `${order.orderNumber} has been collected.` });
    } catch (err) {
      setError(getErrorMessage(err));
    }
    setCode("");
  }

  return (
    <section className="mt-6 rounded-xl border border-neutral-200 p-4">
      <h3 className="text-sm font-semibold text-neutral-900">Picker</h3>
      <p className="mt-1 text-sm text-neutral-700">
        {order.picker.name} · +{order.picker.phone}
      </p>

      {order.canVerifyPickup ? (
        <form onSubmit={handleSubmit} className="mt-3">
          <label htmlFor="pickup-code" className="text-sm text-neutral-500">
            Ask the picker for their 6-digit code
          </label>
          <div className="mt-2 flex gap-2">
            <input
              id="pickup-code"
              inputMode="numeric"
              autoComplete="off"
              maxLength={6}
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
              className="h-11 min-w-0 flex-1 rounded-xl border border-neutral-200 px-3 text-base tracking-[0.3em] text-neutral-900 focus:outline-none focus:ring-2 focus:ring-corisio-blue/30"
            />
            <button
              type="submit"
              disabled={code.length !== 6 || isLoading}
              className="h-11 rounded-xl bg-corisio-blue px-4 text-sm font-medium text-white disabled:opacity-50"
            >
              {isLoading ? "Checking..." : "Confirm pickup"}
            </button>
          </div>
        </form>
      ) : (
        String(order.status).toUpperCase() === "PENDING" && (
          <p className="mt-2 text-xs text-neutral-500">Move the order to processing to enter the code.</p>
        )
      )}

      {error && (
        <p role="alert" className="mt-2 text-sm text-red-600">
          {error}
        </p>
      )}
    </section>
  );
}
