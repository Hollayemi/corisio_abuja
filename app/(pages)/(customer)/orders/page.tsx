import type { Metadata } from "next";
import OrdersClient from "./OrdersClient";
import { ORDERS_TABS } from "@/app/utils/order";

export const metadata: Metadata = {
  title: "My Orders | Corisio",
};

type SearchParams = Promise<{ order?: string | string[]; tab?: string | string[] }>;

function first(v?: string | string[]) {
  return Array.isArray(v) ? v[0] : v;
}

export default async function OrdersPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const sp = await searchParams;
  const orderId = first(sp.order);
  const tabParam = first(sp.tab);
  const initialTab = ORDERS_TABS.find((t) => t.value === tabParam)?.value ?? "current";

  return (
    <div className="mx-auto w-full max-w-[1240px] px-4 py-6 sm:px-6 sm:py-10">
      <div className="mx-auto mb-5 max-w-3xl">
        <h1 className="text-2xl font-bold text-neutral-900 sm:text-3xl">My orders</h1>
        <p className="mt-1 text-sm text-neutral-500">Track, pay for and review what you’ve bought.</p>
      </div>
      <OrdersClient initialTab={initialTab} initialOrderId={orderId} />
    </div>
  );
}
