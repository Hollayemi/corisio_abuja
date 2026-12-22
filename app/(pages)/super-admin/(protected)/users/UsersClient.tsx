"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import AdminPageHeader from "@/app/components/admin/AdminPageHeader";
import { formatOrderDateTime } from "@/app/components/admin/orders/formatters";
import { DataCard, RowButton, SearchBar, StatusBadge, useCan, useListState, useReasonDialog, type Column } from "@/app/components/super-admin/kit";
import { formatNaira } from "@/app/utils/product";
import { PERMISSIONS, SUPER_ADMIN_PATH } from "@/lib/auth/superAdmin";
import { notify } from "@/lib/notify";
import { useListSAUsersQuery, useSetSAUserStatusMutation } from "@/redux/slices/superAdminApi";
import type { SAUserSummary } from "@/redux/types";

export const userStatusActions = (status: string) =>
  status === "active"
    ? [{ to: "suspended", label: "Suspend" }, { to: "blocked", label: "Block" }]
    : [{ to: "active", label: "Reactivate" }];

export default function UsersClient() {
  const router = useRouter();
  const state = useListState();
  const query = useListSAUsersQuery(state.params);
  const canManage = useCan(PERMISSIONS.usersManage);
  const [setStatus] = useSetSAUserStatusMutation();
  const askReason = useReasonDialog();

  function change(u: SAUserSummary, to: string, label: string) {
    const reactivating = to === "active";
    askReason({
      title: `${label} ${u.name}?`,
      description: reactivating
        ? "They will be able to sign in and order again."
        : "They will be told why. Their order and payment history is kept.",
      confirmLabel: label,
      destructive: !reactivating,
      reasonRequired: !reactivating,
      onConfirm: async (reason) => {
        await setStatus({ id: u.id, status: to, reason: reason || undefined }).unwrap();
        notify.success(`${u.name}: ${label.toLowerCase()} done`);
      },
    });
  }

  const columns: Column<SAUserSummary>[] = [
    { header: "User", cell: (u) => (
        <Link href={`${SUPER_ADMIN_PATH}/users/${u.id}`} onClick={(e) => e.stopPropagation()} className="font-medium hover:text-corisio-blue">
          {u.name}<span className="block text-xs font-normal text-neutral-500">ID {u.id}</span>
        </Link>
      ) },
    { header: "Contact", cell: (u) => (<>{u.email}<span className="block text-xs text-neutral-500">{u.phone ?? "No phone"}</span></>) },
    { header: "Registered", cell: (u) => formatOrderDateTime(u.createdAt) },
    { header: "Verified", cell: (u) => (<span className="text-xs">Email: {u.emailVerified ? "Yes" : "No"}<br />Phone: {u.phoneVerified ? "Yes" : "No"}</span>) },
    { header: "Orders", cell: (u) => (<span className="text-xs">{u.totalOrders} total<br />{u.completedOrders} done · {u.cancelledOrders} cancelled</span>) },
    { header: "Spent", cell: (u) => formatNaira(u.totalSpent) },
    { header: "Status", cell: (u) => <StatusBadge status={u.status} /> },
    ...(canManage ? [{ header: "Actions", cell: (u: SAUserSummary) => (
        <div className="flex gap-2">
          {userStatusActions(u.status).map((a) => (
            <RowButton key={a.to} tone={a.to === "active" ? "neutral" : "danger"} onClick={() => change(u, a.to, a.label)}>{a.label}</RowButton>
          ))}
        </div>
      ) }] : []),
  ];

  return (
    <div className="space-y-6">
      <AdminPageHeader title="Users" description="Customer accounts across Corisio." />
      <SearchBar state={state} label="Search users" placeholder="Search by ID, name, email or phone..." statuses={["active", "suspended", "blocked"]} />
      <DataCard query={query} columns={columns} state={state} emptyIcon="customers" emptyTitle="No users yet" emptyHint="Customers who sign up will show up here."
        onRowClick={(u) => router.push(`${SUPER_ADMIN_PATH}/users/${u.id}`)} />
    </div>
  );
}
