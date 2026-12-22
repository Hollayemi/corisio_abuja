"use client";

import Link from "next/link";
import { formatOrderDateTime } from "@/app/components/admin/orders/formatters";
import { formatDate } from "@/app/components/admin/verification/format";
import { RowButton, StatusBadge, useCan, useReasonDialog } from "@/app/components/super-admin/kit";
import { formatNaira } from "@/app/utils/product";
import { PERMISSIONS, SUPER_ADMIN_PATH } from "@/lib/auth/superAdmin";
import { notify } from "@/lib/notify";
import { getErrorMessage } from "@/redux/config/errors";
import { useGetSAStoreOwnerQuery, useSetSAStoreOwnerStatusMutation } from "@/redux/slices/superAdminApi";

const P = SUPER_ADMIN_PATH;

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="px-5 py-4 first:pl-0">
      <dt className="text-xs text-neutral-500">{label}</dt>
      <dd className="mt-1 text-lg font-semibold tabular-nums text-neutral-900">{value}</dd>
    </div>
  );
}

export default function StoreOwnerDetailClient({ id }: { id: string }) {
  const q = useGetSAStoreOwnerQuery(id);
  const canManage = useCan(PERMISSIONS.storeOwnersManage);
  const canSeeOrders = useCan(PERMISSIONS.ordersView);
  const [setStatus] = useSetSAStoreOwnerStatusMutation();
  const askReason = useReasonDialog();
  const o = q.currentData?.data;

  if (q.isError)
    return (
      <div role="alert" className="py-20 text-center text-sm text-neutral-600">
        {getErrorMessage(q.error)}{" "}
        <Link href={`${P}/store-owners`} className="text-corisio-blue underline">Back to store owners</Link>
      </div>
    );
  if (!o) return <div role="status" aria-label="Loading" className="h-72 animate-pulse rounded-2xl bg-neutral-100" />;

  const change = (to: string, label: string) => {
    const reactivating = to === "active";
    askReason({
      title: `${label} ${o.name}?`,
      description: reactivating
        ? "They can manage their stores again. Stores that were paused with their account come back too."
        : `They are told why. ${o.stores.length > 1 ? `All ${o.stores.length} of their live stores are paused with the account. ` : "Their live store is paused with the account. "}Order and payment history is kept.`,
      confirmLabel: label, destructive: !reactivating, reasonRequired: !reactivating,
      onConfirm: async (reason) => { await setStatus({ id, status: to, reason: reason || undefined }).unwrap(); notify.success(`${o.name}: ${label.toLowerCase()} done`); },
    });
  };

  return (
    <div className="space-y-6">
      <nav aria-label="Breadcrumb" className="text-sm text-neutral-500">
        <Link href={`${P}/store-owners`} className="hover:text-corisio-blue">Store owners</Link> / <span className="text-neutral-900">{o.name}</span>
      </nav>

      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-xl font-semibold text-neutral-900">{o.name}</h1>
            <StatusBadge status={o.status} />
          </div>
          <p className="mt-1 text-sm text-neutral-500">
            {o.email}{o.phone ? ` · ${o.phone}` : ""} · joined {formatDate(o.createdAt)}
            {o.lastLoginAt ? ` · last signed in ${formatDate(o.lastLoginAt)}` : ""}
          </p>
        </div>
        {canManage && (
          <div className="flex gap-2">
            {o.status === "active" ? (
              <>
                <RowButton tone="danger" onClick={() => change("suspended", "Suspend")}>Suspend</RowButton>
                <RowButton tone="danger" onClick={() => change("blocked", "Block")}>Block</RowButton>
              </>
            ) : (
              <RowButton tone="primary" onClick={() => change("active", "Reactivate")}>Reactivate</RowButton>
            )}
          </div>
        )}
      </header>
      {o.statusReason && o.status !== "active" && (
        <p className="rounded-xl bg-[#fdf1f1] px-4 py-3 text-sm text-red-800"><span className="font-semibold">Reason on record: </span>{o.statusReason}</p>
      )}

      <dl className="grid grid-cols-2 divide-x divide-neutral-100 rounded-2xl border border-neutral-100 bg-white px-6 py-1 sm:grid-cols-4">
        <Stat label="Orders" value={o.stats.ordersCount.toLocaleString("en-NG")} />
        <Stat label="Sales (GMV)" value={formatNaira(o.stats.gmv)} />
        <Stat label="Commission paid to Corisio" value={formatNaira(o.stats.commissionPaid)} />
        <Stat label="Paid out to them" value={formatNaira(o.stats.totalPaidOut)} />
      </dl>

      <section aria-label="Stores" className="rounded-2xl border border-neutral-100 bg-white p-6">
        <h2 className="text-sm font-semibold text-neutral-900">Stores</h2>
        {o.stores.length === 0 ? (
          <p className="py-8 text-center text-sm text-neutral-500">No stores yet.</p>
        ) : (
          <ul className="mt-3 divide-y divide-neutral-100">
            {o.stores.map((s) => (
              <li key={s.id} className="flex flex-wrap items-center justify-between gap-3 py-3.5">
                <div>
                  <Link href={`${P}/stores/${s.id}`} className="text-sm font-medium text-neutral-900 hover:text-corisio-blue">{s.name}</Link>
                  <p className="text-xs text-neutral-500">{s.productsCount} products · {s.ordersCount} orders</p>
                </div>
                <StatusBadge status={s.status} />
              </li>
            ))}
          </ul>
        )}
      </section>

      {canSeeOrders && (
        <section aria-label="Recent orders" className="rounded-2xl border border-neutral-100 bg-white p-6">
          <h2 className="text-sm font-semibold text-neutral-900">Recent orders</h2>
          {o.recentOrders.length === 0 ? (
            <p className="py-8 text-center text-sm text-neutral-500">No orders yet.</p>
          ) : (
            <div className="mt-3 overflow-x-auto">
              <table className="w-full min-w-[520px] text-left text-sm">
                <thead><tr className="text-xs text-neutral-500"><th scope="col" className="pb-3 font-normal">Order</th><th scope="col" className="pb-3 font-normal">Store</th><th scope="col" className="pb-3 font-normal">Placed</th><th scope="col" className="pb-3 text-right font-normal">Total</th><th scope="col" className="pb-3 pl-4 font-normal">Status</th></tr></thead>
                <tbody>
                  {o.recentOrders.map((r) => (
                    <tr key={r.id} className="border-t border-neutral-100">
                      <td className="py-3 font-medium">{r.reference}</td><td>{r.storeName}</td><td>{formatOrderDateTime(r.createdAt)}</td>
                      <td className="text-right tabular-nums">{formatNaira(r.total)}</td><td className="pl-4"><StatusBadge status={r.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
