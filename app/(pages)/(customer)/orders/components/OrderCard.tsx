"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { formatOrderDate, formatOrderDateTime, formatOrderId } from "@/app/utils/order";
import { formatNaira } from "@/app/utils/product";
import type { OrderStage, OrderSummary } from "@/redux/types";
import { printReceipt } from "./printReceipt";

const STAGES: Record<OrderStage, { label: string; color: string }> = {
  "awaiting-payment": { label: "Awaiting payment", color: "text-amber-700" },
  preparing: { label: "Being prepared", color: "text-corisio-blue" },
  "on-the-way": { label: "On the way", color: "text-amber-700" },
  delivered: { label: "Delivered", color: "text-emerald-700" },
  cancelled: { label: "Cancelled", color: "text-red-600" },
  returned: { label: "Returned", color: "text-red-600" },
  refunded: { label: "Refunded", color: "text-neutral-600" },
};

/** How many items a card shows before "Show all": fewer on a phone. */
const MOBILE_ITEMS = 2;
const DESKTOP_ITEMS = 4;

const button =
  "inline-flex min-h-11 items-center justify-center rounded-lg px-4 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-corisio-blue";
const secondary = `${button} border border-neutral-200 text-neutral-700 hover:bg-neutral-50`;
const primary = `${button} bg-corisio-blue text-white hover:bg-corisio-blue/90`;

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[96px_minmax(0,1fr)] gap-3 sm:grid-cols-[140px_minmax(0,1fr)]">
      <dt className="text-neutral-500">{label}</dt>
      <dd className="wrap-break-word text-neutral-900">{children}</dd>
    </div>
  );
}

export default function OrderCard({ order, onOpen }: { order: OrderSummary; onOpen: () => void }) {
  const [expanded, setExpanded] = useState(false);
  const stage = STAGES[order.stage] ?? STAGES.preparing;
  const items = order.items ?? [];
  const pickup = order.deliveryType.toUpperCase() === "PICKUP";
  const active = order.stage === "preparing" || order.stage === "on-the-way";

  return (
    <article className="overflow-hidden rounded-2xl border border-neutral-200 bg-white">
      <header className="flex flex-wrap items-start justify-between gap-3 border-b border-neutral-100 p-4 sm:px-5">
        <div>
          <h2 className="text-base font-bold text-neutral-900">Order {formatOrderId(order)}</h2>
          <p className="mt-1 text-xs text-neutral-500">
            {order.itemsCount} {order.itemsCount === 1 ? "item" : "items"} from{" "}
            <Link href={`/stores/${order.store.slug}`} className="font-medium text-corisio-blue hover:underline">
              {order.store.name}
            </Link>
          </p>
          <p className="text-xs text-neutral-500">{formatOrderDateTime(order.placedAt)}</p>
        </div>
        {order.paid && (
          <button type="button" onClick={() => printReceipt(order)} className={secondary}>
            Print receipt
          </button>
        )}
      </header>

      <dl className="space-y-2 border-b border-neutral-100 p-4 text-sm sm:px-5">
        <Row label="Status">
          <span className={`font-semibold ${stage.color}`}>{stage.label}</span>
        </Row>
        {order.deliveredAt ? (
          <Row label={pickup ? "Collected on" : "Delivered on"}>{formatOrderDate(order.deliveredAt)}</Row>
        ) : (
          order.deliveryWindow && active && <Row label={pickup ? "Pickup time" : "Delivery time"}>{order.deliveryWindow}</Row>
        )}
        <Row label={pickup ? "Collect from" : "Deliver to"}>{pickup ? order.store.name : order.deliveryAddress}</Row>
        {order.deliveryCode && (
          <Row label="Delivery code">
            <span className="text-base font-bold tracking-[0.2em] tabular-nums">{order.deliveryCode}</span>
            <span className="block text-xs text-neutral-500">Share it only when you have your items.</span>
          </Row>
        )}
        {pickup && order.picker && <Row label="Picker">{order.picker.name}</Row>}
        {order.pickupCode && (
          <Row label="Pickup code">
            <span className="text-base font-bold tracking-[0.2em] tabular-nums">{order.pickupCode}</span>
          </Row>
        )}
        <Row label="Total">
          <span className="font-bold tabular-nums">{formatNaira(order.total)}</span>
        </Row>
      </dl>

      <ul className="grid gap-4 p-4 sm:grid-cols-2 sm:px-5">
        {items.map((item, i) => (
          <li
            key={item.id}
            className={`gap-3 ${
              expanded || i < MOBILE_ITEMS ? "flex" : i < DESKTOP_ITEMS ? "hidden sm:flex" : "hidden"
            }`}
          >
            <span className="relative size-16 shrink-0 overflow-hidden rounded-lg bg-neutral-100 sm:size-20">
              {item.image && <Image src={item.image} alt="" fill sizes="80px" className="object-contain p-1.5" />}
            </span>
            <span className="min-w-0 text-xs text-neutral-500">
              <span className="line-clamp-2 text-sm font-medium text-neutral-900">{item.name}</span>
              <span className="mt-1 block tabular-nums">
                {item.quantity} × {formatNaira(item.price)}
                {item.quantity > 1 && ` = ${formatNaira(item.lineTotal)}`}
              </span>
              {(item.variantLabel || item.unitLabel) && (
                <span className="block">{[item.variantLabel, item.unitLabel].filter(Boolean).join(", ")}</span>
              )}
            </span>
          </li>
        ))}
      </ul>

      {items.length > MOBILE_ITEMS && (
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          aria-expanded={expanded}
          className={`min-h-11 w-full text-sm font-semibold text-corisio-blue ${
            items.length > DESKTOP_ITEMS ? "" : "sm:hidden"
          }`}
        >
          {expanded ? "Show fewer" : `Show all ${items.length} products`}
        </button>
      )}

      <footer className="flex flex-col gap-2 border-t border-neutral-100 p-4 sm:flex-row sm:justify-end sm:px-5">
        <button type="button" onClick={onOpen} className={order.awaitingPayment ? secondary : primary}>
          {active ? "Track order" : "View details"}
        </button>
        {order.awaitingPayment && order.paymentUrl && (
          <a href={order.paymentUrl} className={primary}>
            Pay {formatNaira(order.total)}
          </a>
        )}
      </footer>
    </article>
  );
}
