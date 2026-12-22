"use client";

import AdminPageHeader from "@/app/components/admin/AdminPageHeader";
import { formatOrderDateTime } from "@/app/components/admin/orders/formatters";
import { DataCard, RowButton, SearchBar, StatusBadge, useCan, useListState, useReasonDialog, type Column } from "@/app/components/super-admin/kit";
import { formatNaira } from "@/app/utils/product";
import { PERMISSIONS } from "@/lib/auth/superAdmin";
import { notify } from "@/lib/notify";
import {
  useApproveSAProductMutation, useListSAProductsQuery, useRejectSAProductMutation, useSetSAProductStatusMutation,
} from "@/redux/slices/superAdminApi";
import type { SAProductSummary } from "@/redux/types";

export default function ProductsClient({ initialStatus }: { initialStatus: string }) {
  const state = useListState(20, initialStatus);
  const query = useListSAProductsQuery(state.params);
  const canModerate = useCan(PERMISSIONS.productsModerate);
  const askReason = useReasonDialog();
  const [approve] = useApproveSAProductMutation();
  const [reject] = useRejectSAProductMutation();
  const [setStatus] = useSetSAProductStatusMutation();

  const act = {
    approve: (p: SAProductSummary) => askReason({
      title: `Publish ${p.name}?`, description: "It becomes visible to customers.", confirmLabel: "Approve", destructive: false, reasonRequired: false,
      onConfirm: async () => { await approve({ id: p.id }).unwrap(); notify.success("Product published"); },
    }),
    reject: (p: SAProductSummary) => askReason({
      title: `Reject ${p.name}?`, description: "The store owner is told why.", confirmLabel: "Reject",
      onConfirm: async (reason) => { await reject({ id: p.id, reason }).unwrap(); notify.success("Product rejected"); },
    }),
    suspend: (p: SAProductSummary) => askReason({
      title: `Suspend ${p.name}?`, description: "It is hidden from customers. Order history is kept.", confirmLabel: "Suspend",
      onConfirm: async (reason) => { await setStatus({ id: p.id, status: "suspended", reason }).unwrap(); notify.success("Product suspended"); },
    }),
    restore: (p: SAProductSummary) => askReason({
      title: `Restore ${p.name}?`, description: "It becomes visible to customers again.", confirmLabel: "Restore", destructive: false, reasonRequired: false,
      onConfirm: async (reason) => { await setStatus({ id: p.id, status: "published", reason: reason || undefined }).unwrap(); notify.success("Product restored"); },
    }),
  };

  const columns: Column<SAProductSummary>[] = [
    { header: "Product", cell: (p) => (<span className="font-medium">{p.name}<span className="block text-xs font-normal text-neutral-500">{p.categoryName ?? "Uncategorised"}</span></span>) },
    { header: "Store", cell: (p) => p.storeName },
    { header: "Price", cell: (p) => formatNaira(p.price) },
    { header: "Stock", cell: (p) => p.stock ?? "-" },
    { header: "Listed", cell: (p) => formatOrderDateTime(p.createdAt) },
    { header: "Status", cell: (p) => <StatusBadge status={p.status} /> },
    ...(canModerate ? [{ header: "Actions", cell: (p: SAProductSummary) => (
        <div className="flex gap-2">
          {p.status === "pending" && (<><RowButton tone="primary" onClick={() => act.approve(p)}>Approve</RowButton><RowButton tone="danger" onClick={() => act.reject(p)}>Reject</RowButton></>)}
          {p.status === "published" && <RowButton tone="danger" onClick={() => act.suspend(p)}>Suspend</RowButton>}
          {p.status === "suspended" && <RowButton onClick={() => act.restore(p)}>Restore</RowButton>}
        </div>
      ) }] : []),
  ];

  return (
    <div className="space-y-6">
      <AdminPageHeader title="Products" description="Moderate listings across every store." />
      <SearchBar state={state} label="Search products" placeholder="Search by product or store..." statuses={["pending", "published", "rejected", "suspended", "draft"]} />
      <DataCard query={query} columns={columns} state={state} emptyIcon="inventory" emptyTitle="No products yet" emptyHint="Products stores list will show up here." />
    </div>
  );
}
