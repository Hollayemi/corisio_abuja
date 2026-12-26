"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { readPendingCheckouts, removePendingCheckout } from "@/app/utils/pendingCheckout";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { removeItem, setQuantity } from "@/redux/slices/cartSlice";
import {
  useGetOrderQuery,
  useListOrdersQuery,
  useRateOrderMutation,
} from "@/redux/slices/ordersApi";
import OrderDetail from "./components/OrderDetail";
import OrderList from "./components/OrderList";
import type { OrdersTab } from "@/app/utils/order";
import OrderDetailSkeleton from "./components/OrderDetailSkeleton";
import { ArrowLeft } from "lucide-react";

export default function OrdersClient({
  initialTab,
  initialOrderId,
}: {
  initialTab: OrdersTab;
  initialOrderId?: string;
}) {
  const router = useRouter();
  const pathname = usePathname();

  const [tab, setTab] = useState<OrdersTab>(initialTab);
  const [selectedId, setSelectedId] = useState<string | undefined>(initialOrderId);

  const [page, setPage] = useState(1);
  // currentData is empty while another tab or page loads, so old cards never show under the new tab
  const {
    currentData: listData,
    isFetching: isListFetching,
    isError: isListError,
    refetch,
  } = useListOrdersQuery({ tab, page }, { pollingInterval: 30_000, refetchOnMountOrArgChange: true });
  const orders = listData?.data.orders ?? [];
  const totalPages = listData?.data.totalPages ?? 1;

  const {
    currentData: orderData,
    isFetching: isOrderFetching,
    isError: isOrderError,
  } = useGetOrderQuery(selectedId ?? "", {
    skip: !selectedId,
    // Keeps the tracker up to date while the order is on its way.
    pollingInterval: 15_000,
    refetchOnMountOrArgChange: true,
  });
  const selectedOrder = orderData?.data;

  const [rateOrder, { isLoading: isRating }] = useRateOrderMutation();

  const dispatch = useAppDispatch();
  const cartHydrated = useAppSelector((s) => s.cart.hydrated);
  const cartItems = useAppSelector((s) => s.cart.items);

  // Back from a successful payment: take what was bought out of the cart, once.
  useEffect(() => {
    if (!cartHydrated || !selectedOrder?.paid) return;
    const pending = readPendingCheckouts().find((c) => c.orderId === selectedOrder.id);
    if (!pending) return;
    removePendingCheckout(pending.orderId);
    for (const bought of pending.items) {
      const item = cartItems.find((i) => i.key === bought.key);
      if (!item) continue;
      if (item.quantity <= bought.quantity) dispatch(removeItem(item.key));
      else dispatch(setQuantity({ key: item.key, quantity: item.quantity - bought.quantity }));
    }
  }, [cartHydrated, cartItems, selectedOrder, dispatch]);

  function syncUrl(nextTab: OrdersTab, nextOrderId?: string) {
    const params = new URLSearchParams();
    if (nextTab !== "current") params.set("tab", nextTab);
    if (nextOrderId) params.set("order", nextOrderId);
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }

  function handleTabChange(nextTab: OrdersTab) {
    setTab(nextTab);
    setPage(1);
    setSelectedId(undefined);
    syncUrl(nextTab, undefined);
  }

  function handleSelect(id: string) {
    setSelectedId(id);
    syncUrl(tab, id);
    window.scrollTo({ top: 0 });
  }

  function handleBack() {
    setSelectedId(undefined);
    syncUrl(tab, undefined);
  }

  async function handleSubmitRating(orderId: string, stars: number, comment: string) {
    try {
      await rateOrder({
        id: orderId,
        stars: Math.min(5, Math.max(1, stars)) as 1 | 2 | 3 | 4 | 5,
        comment: comment || undefined,
      }).unwrap();
    } catch {
      // The submit button surfaces isRating; a toast/error banner can hook in here later.
    }
  }

  if (selectedId) {
    return (
      <div className="mx-auto max-w-2xl">
        <button
          type="button"
          onClick={handleBack}
          className="mb-5 inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-neutral-600 hover:text-corisio-blue"
        >
          <ArrowLeft className="size-4" /> Back to orders
        </button>
        {!selectedOrder && isOrderFetching ? (
          <OrderDetailSkeleton />
        ) : isOrderError || !selectedOrder ? (
          <p className="py-20 text-center text-sm text-neutral-500">Couldn&rsquo;t load this order. Please try again.</p>
        ) : (
          <OrderDetail order={selectedOrder} onSubmitRating={handleSubmitRating} isRating={isRating} />
        )}
      </div>
    );
  }

  const pageButton = "min-h-11 rounded-lg border border-neutral-200 px-4 text-sm font-semibold text-neutral-700 disabled:opacity-40";

  return (
    <div className="mx-auto max-w-3xl">
      <OrderList
        activeTab={tab}
        onTabChange={handleTabChange}
        orders={orders}
        isLoading={isListFetching && !listData}
        isError={isListError}
        onRetry={refetch}
        onSelect={handleSelect}
      />
      {totalPages > 1 && (
        <nav aria-label="Order pages" className="mt-6 flex items-center justify-between gap-3">
          <button type="button" className={pageButton} disabled={page <= 1} onClick={() => setPage(page - 1)}>
            Newer
          </button>
          <span className="text-sm text-neutral-500">Page {page} of {totalPages}</span>
          <button type="button" className={pageButton} disabled={page >= totalPages} onClick={() => setPage(page + 1)}>
            Older
          </button>
        </nav>
      )}
    </div>
  );
}
