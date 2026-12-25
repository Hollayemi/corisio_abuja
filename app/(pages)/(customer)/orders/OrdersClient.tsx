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
import EmptyOrderState from "./components/EmptyOrderState";
import OrderDetail from "./components/OrderDetail";
import OrderList from "./components/OrderList";
import { tabForStatus, type OrdersTab } from "@/app/utils/order";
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

  const {
    currentData: currentList,
    isError: isListError,
  } = useListOrdersQuery({ tab }, { pollingInterval: 30_000, refetchOnMountOrArgChange: true });
  const orders = currentList?.data.orders ?? [];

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

  // Deep-linking straight to ?order=ID (no ?tab=) doesn't know up front which
  // tab that order lives under. Once its detail arrives, correct the tab to
  // match — adjusted during render (not an effect), per React's guidance on
  // adjusting state when a prop/derived value changes.
  const [lastSeenOrderId, setLastSeenOrderId] = useState<string | undefined>(undefined);
  if (selectedOrder && selectedOrder.id !== lastSeenOrderId) {
    setLastSeenOrderId(selectedOrder.id);
    const expectedTab = tabForStatus(selectedOrder.status);
    if (expectedTab !== tab) setTab(expectedTab);
  }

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
    if (nextTab === "cancelled") params.set("tab", "cancelled");
    if (nextOrderId) params.set("order", nextOrderId);
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }

  function handleTabChange(nextTab: OrdersTab) {
    setTab(nextTab);
    setSelectedId(undefined);
    syncUrl(nextTab, undefined);
  }

  function handleSelect(id: string) {
    setSelectedId(id);
    syncUrl(tab, id);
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

  return (
    <div className="grid gap-8 lg:grid-cols-[350px_minmax(0,1fr)] lg:gap-10">
      <div className={selectedId ? "hidden lg:block" : "block"}>
        <OrderList
          activeTab={tab}
          onTabChange={handleTabChange}
          orders={orders}
          isLoading={!currentList && !isListError}
          isError={isListError}
          selectedId={selectedId}
          onSelect={handleSelect}
        />
      </div>

      <div className={selectedId ? "block" : "hidden lg:block"}>
        {selectedId ? (
          <>
            <button
              type="button"
              onClick={handleBack}
              className="mb-5 inline-flex items-center gap-1.5 text-sm font-medium text-neutral-500 hover:text-corisio-blue lg:hidden "
            >
              <ArrowLeft className="size-4" /> Back to orders
            </button>
            {!selectedOrder && isOrderFetching ? (
              <OrderDetailSkeleton />
            ) : isOrderError || !selectedOrder ? (
              <p className="py-20 text-center text-sm text-neutral-500">
                Couldn&rsquo;t load this order. Please try again.
              </p>
            ) : (
              <OrderDetail
                order={selectedOrder}
                onSubmitRating={handleSubmitRating}
                isRating={isRating}
                // onCancelled={() => {
                //   setTab("cancelled");
                //   syncUrl("cancelled", selectedOrder.id);
                // }}
              />
            )}
          </>
        ) : (
          <EmptyOrderState />
        )}
      </div>
    </div>
  );
}