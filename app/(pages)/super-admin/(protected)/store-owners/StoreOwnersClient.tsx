"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import AdminPageHeader from "@/app/components/admin/AdminPageHeader";
import { formatOrderDateTime } from "@/app/components/admin/orders/formatters";
import { DataCard, RowButton, SearchBar, StatusBadge, useCan, useListState, useReasonDialog, type Column } from "@/app/components/super-admin/kit";
import { PERMISSIONS, SUPER_ADMIN_PATH } from "@/lib/auth/superAdmin";
import { notify } from "@/lib/notify";
import { useListSAStoreOwnersQuery, useSetSAStoreOwnerStatusMutation } from "@/redux/slices/superAdminApi";
import type { SAStoreOwnerSummary } from "@/redux/types";

export default function StoreOwnersClient() {
  const router = useRouter();
  const state = useListState();
  const query = useListSAStoreOwnersQuery(state.params);
  const canManage = useCan(PERMISSIONS.storeOwnersManage);
  const [setStatus] = useSetSAStoreOwnerStatusMutation();
  const askReason = useReasonDialog();

  function change(o: SAStoreOwnerSummary, to: string, label: string) {
    const reactivating = to === "active";
    askReason({
      title: `${label} ${o.name}?`,
      description: reactivating
        ? "They will be able to manage their stores again."
        : `They will be told why. ${o.storesCount > 1 ? `This affects all ${o.storesCount} of their stores. ` : ""}Order and payment history is kept.`,
      confirmLabel: label, destructive: !reactivating, reasonRequired: !reactivating,
      onConfirm: async (reason) => {
        await setStatus({ id: o.id, status: to, reason: reason || undefined }).unwrap();
        notify.success(`${o.name}: ${label.toLowerCase()} done`);
      },
    });
  }

  const columns: Column<SAStoreOwnerSummary>[] = [
    { header: "Owner", cell: (o) => (
        <Link href={`${SUPER_ADMIN_PATH}/store-owners/${o.id}`} onClick={(e) => e.stopPropagation()} className="font-medium hover:text-corisio-blue">
          {o.name}<span className="block text-xs font-normal text-neutral-500">ID {o.id}</span>
        </Link>
      ) },
    { header: "Contact", cell: (o) => (<>{o.email}<span className="block text-xs text-neutral-500">{o.phone ?? "No phone"}</span></>) },
    { header: "Joined", cell: (o) => formatOrderDateTime(o.createdAt) },
    { header: "Stores", cell: (o) => o.storesCount },
    { header: "Status", cell: (o) => <StatusBadge status={o.status} /> },
    ...(canManage ? [{ header: "Actions", cell: (o: SAStoreOwnerSummary) => (
        <div className="flex gap-2">
          {o.status === "active" ? (
            <>
              <RowButton tone="danger" onClick={() => change(o, "suspended", "Suspend")}>Suspend</RowButton>
              <RowButton tone="danger" onClick={() => change(o, "blocked", "Block")}>Block</RowButton>
            </>
          ) : (
            <RowButton onClick={() => change(o, "active", "Reactivate")}>Reactivate</RowButton>
          )}
        </div>
      ) }] : []),
  ];

  return (
    <div className="space-y-6">
      <AdminPageHeader title="Store Owners" description="The people and businesses who run stores. An owner can have several stores." />
      <SearchBar state={state} label="Search store owners" placeholder="Search by name, email or phone..." statuses={["active", "suspended", "blocked"]} />
      <DataCard query={query} columns={columns} state={state} emptyIcon="customers" emptyTitle="No store owners yet" emptyHint="Store owners who register will show up here." onRowClick={(o) => router.push(`${SUPER_ADMIN_PATH}/store-owners/${o.id}`)} />
    </div>
  );
}
