"use client";

import Link from "next/link";
import AdminPageHeader from "@/app/components/admin/AdminPageHeader";
import { StatCard, StatCardRow } from "@/app/components/admin/StatCard";
import StaffDialog from "@/app/components/dispatch/StaffDialog";
import { useDialog } from "@/app/components/dialog/DialogProvider";
import { RowButton, StatusBadge, useCan, useReasonDialog } from "@/app/components/super-admin/kit";
import { formatNaira } from "@/app/utils/product";
import { PERMISSIONS, SUPER_ADMIN_PATH } from "@/lib/auth/superAdmin";
import { notify } from "@/lib/notify";
import { getErrorMessage } from "@/redux/config/errors";
import {
  useCreateSADispatchAccountMutation,
  useGetSADispatchBalancesQuery,
  useListSADispatchAccountsQuery,
  useUpdateSADispatchAccountMutation,
} from "@/redux/slices/superAdminApi";
import type { SADispatchAccount } from "@/redux/types";

const th = "pb-4 pr-4 text-xs font-medium uppercase tracking-wide text-neutral-500";

function Balances() {
  const q = useGetSADispatchBalancesQuery();
  const b = q.currentData?.data;
  return (
    <div className="space-y-2">
      <StatCardRow>
        <StatCard loading={!b} label="Available to withdraw" value={formatNaira(b?.available ?? 0)} />
        <StatCard loading={!b} label="Still clearing" value={formatNaira(b?.pendingClearing ?? 0)} />
        <StatCard loading={!b} label="Corisio commission so far" value={formatNaira(b?.totalCommission ?? 0)} />
      </StatCardRow>
      <Link href={`${SUPER_ADMIN_PATH}/payouts?source=dispatch`} className="inline-block text-sm font-medium text-corisio-blue hover:underline">
        Review withdrawal requests
      </Link>
    </div>
  );
}

export default function DispatchClient() {
  const accounts = useListSADispatchAccountsQuery();
  const canManage = useCan(PERMISSIONS.dispatchManage);
  const canSeeMoney = useCan(PERMISSIONS.payoutsView);
  const [create] = useCreateSADispatchAccountMutation();
  const [update] = useUpdateSADispatchAccountMutation();
  const { openDialog } = useDialog();
  const ask = useReasonDialog();
  const rows = accounts.data?.data;
  const hasOwner = !!rows?.some((r) => r.dispatchOwner && r.isActive);

  const add = () =>
    openDialog(
      ({ close }) => <StaffDialog title="Create a dispatch account" ownerOption={!hasOwner} close={close} onSubmit={(v) => create(v).unwrap()} />,
      { side: "center", width: "sm", title: "Create a dispatch account" },
    );

  async function toggle(a: SADispatchAccount) {
    try {
      await update({ id: a.id, isActive: !a.isActive }).unwrap();
    } catch (err) {
      notify.error("Couldn't update the account", { message: getErrorMessage(err) });
    }
  }

  const makeOwner = (a: SADispatchAccount) =>
    ask({
      title: `Make ${a.name} the company owner?`,
      description: "They will see the earnings, set the bank account and request payouts. The current owner loses that access.",
      confirmLabel: "Make owner", destructive: false, reasonRequired: false,
      onConfirm: async () => { await update({ id: a.id, owner: true }).unwrap(); notify.success(`${a.name} is now the owner`); },
    });

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Dispatch Company"
        description="Big Energy Logistics: who can sign in, and what the company has earned. Dispatchers add their own riders."
        actions={canManage ? <button type="button" onClick={add} className="h-11 rounded-xl bg-corisio-blue px-5 text-sm font-medium text-white">Create account</button> : undefined}
      />

      {canSeeMoney && <Balances />}

      <div className="rounded-2xl border border-neutral-100 bg-white p-5 sm:p-6">
        {accounts.isError ? (
          <p role="alert" className="py-10 text-center text-sm text-red-600">{getErrorMessage(accounts.error)}</p>
        ) : !rows ? (
          <div role="status" aria-label="Loading" className="h-32 animate-pulse rounded-lg bg-neutral-100" />
        ) : rows.length === 0 ? (
          <p className="py-10 text-center text-sm text-neutral-500">No dispatch accounts yet. Create the company owner first.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left">
              <caption className="sr-only">Dispatch accounts</caption>
              <thead>
                <tr>
                  {["Name", "Phone", "Role", "Status", ...(canManage ? ["Actions"] : [])].map((h) => <th key={h} scope="col" className={th}>{h}</th>)}
                </tr>
              </thead>
              <tbody>
                {rows.map((a) => (
                  <tr key={a.id} className="border-t border-neutral-100 text-sm text-neutral-900">
                    <td className="py-4 pr-4 font-medium">{a.name}<span className="block text-xs font-normal text-neutral-500">{a.email}</span></td>
                    <td className="py-4 pr-4">{a.phone}</td>
                    <td className="py-4 pr-4">{a.dispatchOwner ? "Company owner" : "Dispatcher"}</td>
                    <td className="py-4 pr-4"><StatusBadge status={a.isActive ? "active" : "inactive"} /></td>
                    {canManage && (
                      <td className="py-4">
                        <div className="flex flex-wrap gap-2">
                          <RowButton tone={a.isActive ? "danger" : "neutral"} onClick={() => toggle(a)}>{a.isActive ? "Switch off" : "Switch on"}</RowButton>
                          {!a.dispatchOwner && a.isActive && <RowButton onClick={() => makeOwner(a)}>Make owner</RowButton>}
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
