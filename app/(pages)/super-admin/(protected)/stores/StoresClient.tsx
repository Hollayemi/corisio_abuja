"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import AdminPageHeader from "@/app/components/admin/AdminPageHeader";
import { formatOrderDateTime } from "@/app/components/admin/orders/formatters";
import { DataCard, RowButton, SearchBar, StatusBadge, useCan, useListState, useReasonDialog, type Column } from "@/app/components/super-admin/kit";
import { PERMISSIONS, SUPER_ADMIN_PATH } from "@/lib/auth/superAdmin";
import { notify } from "@/lib/notify";
import { useListSAStoresQuery, useSetSAStoreStatusMutation } from "@/redux/slices/superAdminApi";
import type { SAStoreSummary } from "@/redux/types";

export default function StoresClient({ initialStatus }: { initialStatus: string }) {
  const router = useRouter();
  const state = useListState(20, initialStatus);
  const query = useListSAStoresQuery(state.params);
  const canManage = useCan(PERMISSIONS.storesManage);
  const askReason = useReasonDialog();
  const [setStoreStatus] = useSetSAStoreStatusMutation();

  const open = (s: SAStoreSummary) => router.push(`${SUPER_ADMIN_PATH}/stores/${s.id}`);

  const suspend = (s: SAStoreSummary) =>
    askReason({
      title: `Suspend ${s.name}?`, description: "The store and its products are hidden from customers. History is kept.",
      confirmLabel: "Suspend",
      onConfirm: async (reason) => { await setStoreStatus({ id: s.id, status: "suspended", reason }).unwrap(); notify.success(`${s.name} suspended`); },
    });
  const reactivate = (s: SAStoreSummary) =>
    askReason({
      title: `Reactivate ${s.name}?`, description: "The store becomes visible to customers again.",
      confirmLabel: "Reactivate", destructive: false, reasonRequired: false,
      onConfirm: async (reason) => { await setStoreStatus({ id: s.id, status: "approved", reason: reason || undefined }).unwrap(); notify.success(`${s.name} reactivated`); },
    });

  const columns: Column<SAStoreSummary>[] = [
    { header: "Store", cell: (s) => (
        <Link href={`${SUPER_ADMIN_PATH}/stores/${s.id}`} onClick={(e) => e.stopPropagation()} className="font-medium hover:text-corisio-blue">
          {s.name}<span className="block text-xs font-normal text-neutral-500">{s.city ?? "No city"}</span>
        </Link>
      ) },
    { header: "Owner", cell: (s) => s.ownerName },
    { header: "Applied", cell: (s) => formatOrderDateTime(s.createdAt) },
    { header: "Products", cell: (s) => s.productsCount },
    { header: "Orders", cell: (s) => s.ordersCount },
    { header: "Status", cell: (s) => <StatusBadge status={s.status} /> },
    ...(canManage ? [{ header: "Actions", cell: (s: SAStoreSummary) => (
        <div className="flex gap-2">
          {/* Approving happens on the review page, with the documents in front of you. */}
          {s.status === "pending" && <RowButton tone="primary" onClick={() => open(s)}>Review</RowButton>}
          {s.status === "approved" && <RowButton tone="danger" onClick={() => suspend(s)}>Suspend</RowButton>}
          {s.status === "suspended" && <RowButton onClick={() => reactivate(s)}>Reactivate</RowButton>}
        </div>
      ) }] : []),
  ];

  return (
    <div className="space-y-6">
      <AdminPageHeader title="Stores" description="Review store applications and manage storefronts." />
      <SearchBar state={state} label="Search stores" placeholder="Search by store, owner or city..." statuses={["pending", "approved", "rejected", "suspended"]} />
      <DataCard query={query} columns={columns} state={state} emptyIcon="store" emptyTitle="No stores yet" emptyHint="Store applications will show up here." onRowClick={open} />
    </div>
  );
}
