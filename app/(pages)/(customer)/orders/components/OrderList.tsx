"use client";

import Link from "next/link";
import { ORDERS_TABS, type OrdersTab } from "@/app/utils/order";
import type { OrderSummary } from "@/redux/types";
import OrderCard from "./OrderCard";

const EMPTY: Record<OrdersTab, string> = {
  current: "You have no orders on the way.",
  unpaid: "Nothing is waiting for payment.",
  completed: "No delivered orders yet.",
  cancelled: "No cancelled or returned orders.",
  all: "You haven’t placed an order yet.",
};

export default function OrderList({
  activeTab,
  onTabChange,
  orders,
  isLoading,
  isError,
  onRetry,
  onSelect,
}: {
  activeTab: OrdersTab;
  onTabChange: (tab: OrdersTab) => void;
  orders: OrderSummary[];
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
  onSelect: (id: string) => void;
}) {
  return (
    <div>
      <div role="tablist" aria-label="Order status" className="flex gap-1 overflow-x-auto rounded-xl bg-neutral-100 p-1 sm:inline-flex">
        {ORDERS_TABS.map((tab) => {
          const active = tab.value === activeTab;
          return (
            <button
              key={tab.value}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onTabChange(tab.value)}
              className={`min-h-10 shrink-0 whitespace-nowrap rounded-lg px-4 text-sm font-semibold focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-corisio-blue ${
                active ? "bg-white text-corisio-blue shadow-sm" : "text-neutral-500 hover:text-neutral-800"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="mt-5 space-y-5">
        {isLoading ? (
          [0, 1].map((i) => <div key={i} aria-hidden="true" className="h-72 animate-pulse rounded-2xl bg-neutral-100" />)
        ) : isError ? (
          <p role="alert" className="py-16 text-center text-sm text-neutral-600">
            Couldn’t load your orders.{" "}
            <button type="button" onClick={onRetry} className="font-semibold text-corisio-blue underline">
              Try again
            </button>
          </p>
        ) : orders.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-neutral-200 px-6 py-16 text-center">
            <p className="text-sm text-neutral-600">{EMPTY[activeTab]}</p>
            <Link href="/shop" className="mt-3 inline-block text-sm font-semibold text-corisio-blue hover:underline">
              Start shopping
            </Link>
          </div>
        ) : (
          orders.map((order) => <OrderCard key={order.id} order={order} onOpen={() => onSelect(order.id)} />)
        )}
      </div>
    </div>
  );
}
