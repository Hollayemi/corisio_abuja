"use client";

import AdminPageHeader from "@/app/components/admin/AdminPageHeader";
import { formatOrderDateTime } from "@/app/components/admin/orders/formatters";
import { DataCard, SearchBar, StatusBadge, useListState, type Column } from "@/app/components/super-admin/kit";
import { formatNaira } from "@/app/utils/product";
import { useListSAOrdersQuery } from "@/redux/slices/superAdminApi";
import type { SAOrderSummary } from "@/redux/types";

const columns: Column<SAOrderSummary>[] = [
  { header: "Order", cell: (o) => (<span className="font-medium">{o.reference}<span className="block text-xs font-normal text-neutral-500">{formatOrderDateTime(o.createdAt)}</span></span>) },
  { header: "Customer", cell: (o) => o.customerName },
  { header: "Store", cell: (o) => o.storeName },
  { header: "Total", cell: (o) => formatNaira(o.total) },
  { header: "Fulfilment", cell: (o) => o.fulfilment ?? "-" },
  { header: "Order status", cell: (o) => <StatusBadge status={o.status} /> },
  { header: "Payment", cell: (o) => <StatusBadge status={o.paymentStatus} /> },
];

export default function OrdersClient({ initialStatus }: { initialStatus: string }) {
  const state = useListState(20, initialStatus);
  const query = useListSAOrdersQuery(state.params);
  return (
    <div className="space-y-6">
      <AdminPageHeader title="Orders" description="Every order across all stores. Statuses follow the platform's configured fulfilment flow." />
      <SearchBar state={state} label="Search orders" placeholder="Search by reference, customer or store..." />
      <DataCard query={query} columns={columns} state={state} emptyIcon="orders" emptyTitle="No orders yet" emptyHint="Orders customers place will show up here." />
    </div>
  );
}
