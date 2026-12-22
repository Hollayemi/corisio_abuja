"use client";

import Link from "next/link";
import { formatOrderDateTime } from "@/app/components/admin/orders/formatters";
import { RowButton, StatusBadge, useCan, useReasonDialog } from "@/app/components/super-admin/kit";
import { formatNaira } from "@/app/utils/product";
import { PERMISSIONS, SUPER_ADMIN_PATH } from "@/lib/auth/superAdmin";
import { notify } from "@/lib/notify";
import { getErrorMessage } from "@/redux/config/errors";
import { useGetSAUserQuery, useSetSAUserStatusMutation } from "@/redux/slices/superAdminApi";
import { userStatusActions } from "../UsersClient";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (<div><dt className="text-xs text-neutral-500">{label}</dt><dd className="mt-0.5 text-sm text-neutral-900">{children}</dd></div>);
}

export default function UserDetailClient({ id }: { id: string }) {
  const q = useGetSAUserQuery(id);
  const canManage = useCan(PERMISSIONS.usersManage);
  const [setStatus] = useSetSAUserStatusMutation();
  const askReason = useReasonDialog();
  const u = q.currentData?.data;

  if (q.isError) return (
    <div role="alert" className="py-20 text-center text-sm text-neutral-600">
      {getErrorMessage(q.error)}{" "}
      <Link href={`${SUPER_ADMIN_PATH}/users`} className="text-corisio-blue underline">Back to users</Link>
    </div>
  );
  if (!u) return <div role="status" aria-label="Loading" className="h-64 animate-pulse rounded-2xl bg-neutral-100" />;

  function change(to: string, label: string) {
    if (!u) return;
    const reactivating = to === "active";
    askReason({
      title: `${label} ${u.name}?`,
      description: reactivating ? "They will be able to sign in and order again." : "They will be told why. Their history is kept.",
      confirmLabel: label, destructive: !reactivating, reasonRequired: !reactivating,
      onConfirm: async (reason) => {
        await setStatus({ id: u.id, status: to, reason: reason || undefined }).unwrap();
        notify.success(`Account ${label.toLowerCase()} done`);
      },
    });
  }

  return (
    <div className="space-y-6">
      <nav aria-label="Breadcrumb" className="text-sm text-neutral-500">
        <Link href={`${SUPER_ADMIN_PATH}/users`} className="hover:text-corisio-blue">Users</Link> / <span className="text-neutral-900">{u.name}</span>
      </nav>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <h1 className="text-xl font-semibold text-neutral-900">{u.name}</h1>
          <StatusBadge status={u.status} />
        </div>
        {canManage && (
          <div className="flex gap-2">
            {userStatusActions(u.status).map((a) => (
              <RowButton key={a.to} tone={a.to === "active" ? "primary" : "danger"} onClick={() => change(a.to, a.label)}>{a.label}</RowButton>
            ))}
          </div>
        )}
      </div>
      {u.statusReason && u.status !== "active" && <p className="rounded-xl bg-amber-50 p-4 text-sm text-amber-800">Reason on record: {u.statusReason}</p>}

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-2xl border border-neutral-100 bg-white p-5">
          <h2 className="text-sm font-semibold">Profile</h2>
          <dl className="mt-4 grid grid-cols-2 gap-4">
            <Field label="Email">{u.email} ({u.emailVerified ? "verified" : "not verified"})</Field>
            <Field label="Phone">{u.phone ?? "-"} ({u.phoneVerified ? "verified" : "not verified"})</Field>
            <Field label="Joined">{formatOrderDateTime(u.createdAt)}</Field>
            <Field label="User ID">{u.id}</Field>
          </dl>
        </section>
        <section className="rounded-2xl border border-neutral-100 bg-white p-5">
          <h2 className="text-sm font-semibold">Marketplace activity</h2>
          <dl className="mt-4 grid grid-cols-2 gap-4">
            <Field label="Total orders">{u.totalOrders}</Field>
            <Field label="Completed / cancelled">{u.completedOrders} / {u.cancelledOrders}</Field>
            <Field label="Total spending">{formatNaira(u.totalSpent)}</Field>
            <Field label="Reviews">{u.reviewsCount}</Field>
            <Field label="Support tickets">{u.ticketsCount ?? "Not available yet"}</Field>
          </dl>
        </section>
      </div>

      <section className="rounded-2xl border border-neutral-100 bg-white p-5">
        <h2 className="text-sm font-semibold">Recent orders</h2>
        {u.recentOrders.length === 0 ? <p className="py-6 text-sm text-neutral-500">No orders yet.</p> : (
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[480px] text-left text-sm">
              <thead><tr className="text-xs uppercase tracking-wide text-neutral-500"><th scope="col" className="pb-3 font-medium">Order</th><th scope="col" className="pb-3 font-medium">Placed</th><th scope="col" className="pb-3 font-medium">Total</th><th scope="col" className="pb-3 font-medium">Status</th></tr></thead>
              <tbody>{u.recentOrders.map((o) => (
                <tr key={o.id} className="border-t border-neutral-100"><td className="py-3">{o.reference}</td><td>{formatOrderDateTime(o.createdAt)}</td><td>{formatNaira(o.total)}</td><td><StatusBadge status={o.status} /></td></tr>
              ))}</tbody>
            </table>
          </div>
        )}
      </section>

      <section className="rounded-2xl border border-neutral-100 bg-white p-5">
        <h2 className="text-sm font-semibold">Payment references</h2>
        <p className="mt-3 text-sm text-neutral-700">{u.transactionReferences.length ? u.transactionReferences.join(", ") : "None."}</p>
      </section>
    </div>
  );
}
