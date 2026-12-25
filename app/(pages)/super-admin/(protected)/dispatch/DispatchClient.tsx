"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import AdminPageHeader from "@/app/components/admin/AdminPageHeader";
import { btn, inputClass } from "@/app/components/admin/settings/store/fields";
import StaffDialog from "@/app/components/dispatch/StaffDialog";
import { useDialog } from "@/app/components/dialog/DialogProvider";
import { RowButton, StatusBadge, useCan, useReasonDialog } from "@/app/components/super-admin/kit";
import { formatNaira } from "@/app/utils/product";
import { PERMISSIONS, SUPER_ADMIN_PATH } from "@/lib/auth/superAdmin";
import { notify } from "@/lib/notify";
import { getErrorMessage } from "@/redux/config/errors";
import {
  useCreateSADispatchAccountMutation,
  useCreateSADispatchCompanyMutation,
  useListSADispatchCompaniesQuery,
  useUpdateSADispatchCompanyMutation,
  useListSADispatchAccountsQuery,
  useUpdateSADispatchAccountMutation,
} from "@/redux/slices/superAdminApi";
import type { SADispatchAccount, SADispatchCompany } from "@/redux/types";

const th = "pb-4 pr-4 text-xs font-medium uppercase tracking-wide text-neutral-500";

function NewCompanyDialog({ close }: { close: () => void }) {
  const [create, { isLoading }] = useCreateSADispatchCompanyMutation();
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError("");
    try {
      await create({ name: name.trim() }).unwrap();
      notify.success(`${name.trim()} added`, { message: "Now create its owner's account." });
      close();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4 p-6">
      <h2 className="text-lg font-semibold text-neutral-900">Add a dispatch company</h2>
      <label className="block text-sm font-medium text-neutral-900">
        Company name
        <input required minLength={2} maxLength={80} value={name} onChange={(e) => setName(e.target.value)} className={`${inputClass} mt-1.5 font-normal`} />
      </label>
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      <div className="flex justify-end gap-3 pt-2">
        <button type="button" onClick={close} disabled={isLoading} className={btn.secondary}>Cancel</button>
        <button type="submit" disabled={isLoading} className={btn.primary}>{isLoading ? "Adding…" : "Add company"}</button>
      </div>
    </form>
  );
}

export default function DispatchClient() {
  const companies = useListSADispatchCompaniesQuery();
  const accounts = useListSADispatchAccountsQuery();
  const canManage = useCan(PERMISSIONS.dispatchManage);
  const [create] = useCreateSADispatchAccountMutation();
  const [update] = useUpdateSADispatchAccountMutation();
  const [updateCompany] = useUpdateSADispatchCompanyMutation();
  const { openDialog } = useDialog();
  const ask = useReasonDialog();
  const list = companies.data?.data;
  const all = accounts.data?.data;

  const addCompany = () =>
    openDialog(({ close }) => <NewCompanyDialog close={close} />, { side: "center", width: "sm", title: "Add a dispatch company" });

  const addAccount = (c: SADispatchCompany, hasOwner: boolean) =>
    openDialog(
      ({ close }) => (
        <StaffDialog title={`Create an account for ${c.name}`} ownerOption={!hasOwner} close={close}
          onSubmit={(v) => create({ ...v, companyId: c.id }).unwrap()} />
      ),
      { side: "center", width: "sm", title: "Create a dispatch account" },
    );

  async function run(action: () => Promise<unknown>) {
    try {
      await action();
    } catch (err) {
      notify.error("That didn't work", { message: getErrorMessage(err) });
    }
  }

  const switchCompany = (c: SADispatchCompany) =>
    ask({
      title: c.isActive ? `Switch off ${c.name}?` : `Switch ${c.name} back on?`,
      description: c.isActive
        ? "Its dispatchers and riders lose access, and orders it hasn't collected are opened to other companies."
        : "Its dispatchers and riders get access again.",
      confirmLabel: c.isActive ? "Switch off" : "Switch on",
      destructive: c.isActive,
      reasonRequired: false,
      onConfirm: async () => { await updateCompany({ id: c.id, isActive: !c.isActive }).unwrap(); },
    });

  const makeOwner = (a: SADispatchAccount) =>
    ask({
      title: `Make ${a.name} the company owner?`,
      description: "They will see the earnings, set the bank account and request payouts. The current owner loses that access.",
      confirmLabel: "Make owner", destructive: false, reasonRequired: false,
      onConfirm: async () => { await update({ id: a.id, owner: true }).unwrap(); notify.success(`${a.name} is now the owner`); },
    });

  const error = companies.error ?? accounts.error;

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Dispatch Companies"
        description="Who can deliver, who can sign in and what each company has earned. Dispatchers add their own riders."
        actions={canManage ? <button type="button" onClick={addCompany} className="h-11 rounded-xl bg-corisio-blue px-5 text-sm font-medium text-white">Add company</button> : undefined}
      />

      <Link href={`${SUPER_ADMIN_PATH}/payouts?source=dispatch`} className="inline-block text-sm font-medium text-corisio-blue hover:underline">
        Review withdrawal requests
      </Link>

      {error ? (
        <p role="alert" className="rounded-2xl bg-white py-10 text-center text-sm text-red-600">{getErrorMessage(error)}</p>
      ) : !list || !all ? (
        <div role="status" aria-label="Loading" className="h-32 animate-pulse rounded-2xl bg-white" />
      ) : (
        list.map((c) => {
          const rows = all.filter((a) => a.dispatchCompanyId === c.id);
          const hasOwner = rows.some((r) => r.dispatchOwner && r.isActive);
          return (
            <section key={c.id} aria-label={c.name} className="space-y-4 rounded-2xl border border-neutral-100 bg-white p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <h2 className="text-base font-semibold text-neutral-900">{c.name}</h2>
                  <StatusBadge status={c.isActive ? "active" : "inactive"} />
                  <span className="text-sm text-neutral-500">{c.riders} {c.riders === 1 ? "rider" : "riders"}</span>
                </div>
                {canManage && (
                  <div className="flex flex-wrap gap-2">
                    {c.isActive && <RowButton tone="primary" onClick={() => addAccount(c, hasOwner)}>Create account</RowButton>}
                    <RowButton tone={c.isActive ? "danger" : "neutral"} onClick={() => switchCompany(c)}>{c.isActive ? "Switch off company" : "Switch on company"}</RowButton>
                  </div>
                )}
              </div>

              {c.balances && (
                <dl className="flex flex-wrap gap-x-10 gap-y-2">
                  {[
                    ["Available to withdraw", c.balances.available],
                    ["Still clearing", c.balances.pendingClearing],
                    ["Corisio commission so far", c.balances.totalCommission],
                  ].map(([label, value]) => (
                    <div key={label}>
                      <dt className="text-xs text-neutral-500">{label}</dt>
                      <dd className="text-lg font-semibold tabular-nums text-neutral-900">{formatNaira(value as number)}</dd>
                    </div>
                  ))}
                </dl>
              )}

              {rows.length === 0 ? (
                <p className="py-4 text-sm text-neutral-500">No accounts yet. Create the company owner first.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[680px] text-left">
                    <caption className="sr-only">{c.name} accounts</caption>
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
                                <RowButton tone={a.isActive ? "danger" : "neutral"} onClick={() => run(() => update({ id: a.id, isActive: !a.isActive }).unwrap())}>
                                  {a.isActive ? "Switch off" : "Switch on"}
                                </RowButton>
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
            </section>
          );
        })
      )}
    </div>
  );
}
