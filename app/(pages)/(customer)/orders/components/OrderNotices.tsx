import type { OrderDetail } from "@/redux/types";

const REFUND_TEXT = {
  requested: "Your refund is waiting for approval.",
  processing: "Your refund has been sent to Paystack.",
  processed: "Your refund has been paid.",
  failed: "Your refund hit a problem. We're working on it.",
  rejected: "Your refund was not approved. Contact support if you think this is wrong.",
} as const;

/** Pay now, the delivery code, or where a refund has got to. */
export default function OrderNotices({ order }: { order: OrderDetail }) {
  return (
    <>
      {order.awaitingPayment && (
        <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900">
          <p className="font-semibold">Payment not received yet</p>
          <p className="mt-1">
            {order.expiresAt
              ? `We're holding these items until ${new Date(order.expiresAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}. After that the order is cancelled.`
              : "These items are held for a short time only."}
          </p>
          {order.paymentUrl && (
            <a href={order.paymentUrl} className="mt-3 inline-block rounded-xl bg-corisio-blue px-4 py-2.5 font-semibold text-white">
              Pay now
            </a>
          )}
        </div>
      )}
      {order.deliveryCode && (
        <div className="mt-4 rounded-2xl border border-neutral-200 p-5">
          <p className="text-sm font-semibold text-neutral-900">Your delivery code</p>
          <p className="mt-2 text-3xl font-bold tracking-[0.3em] tabular-nums text-neutral-900">{order.deliveryCode}</p>
          <p className="mt-2 text-sm text-neutral-500">Give it to the rider only when you have your items.</p>
        </div>
      )}
      {order.refundStatus && (
        <p className="mt-4 rounded-2xl bg-neutral-100 p-4 text-sm text-neutral-700">{REFUND_TEXT[order.refundStatus]}</p>
      )}
    </>
  );
}
