"use client";

import { useState } from "react";
import AdminPageHeader from "@/app/components/admin/AdminPageHeader";
import { useCan, useReasonDialog } from "@/app/components/super-admin/kit";
import { PERMISSIONS } from "@/lib/auth/superAdmin";
import { notify } from "@/lib/notify";
import { getErrorMessage } from "@/redux/config/errors";
import { useGetSASettingsQuery, useUpdateSASettingsMutation } from "@/redux/slices/superAdminApi";
import type { SASettings } from "@/redux/types";

function SettingsForm({ initial }: { initial: SASettings }) {
  const canManage = useCan(PERMISSIONS.settingsManage);
  const [form, setForm] = useState(initial);
  const [minWithdrawal, setMinWithdrawal] = useState(initial.minWithdrawal?.toString() ?? "");
  const [update] = useUpdateSASettingsMutation();
  const askReason = useReasonDialog();

  const commissionOk = Number.isFinite(form.commissionPercent) && form.commissionPercent >= 0 && form.commissionPercent <= 100;
  const minOk = minWithdrawal === "" || (Number(minWithdrawal) >= 0 && Number.isFinite(Number(minWithdrawal)));
  const cutOk = Number.isFinite(form.dispatchCommissionPercent) && form.dispatchCommissionPercent >= 0 && form.dispatchCommissionPercent <= 100;
  const methodsOk = form.fulfilmentMethods.length > 0;
  const dirty = JSON.stringify(form) !== JSON.stringify(initial) || (minWithdrawal || "") !== (initial.minWithdrawal?.toString() ?? "");
  const valid = commissionOk && cutOk && minOk && methodsOk;

  function toggleMethod(m: "pickup" | "delivery") {
    setForm((f) => ({ ...f, fulfilmentMethods: f.fulfilmentMethods.includes(m) ? f.fulfilmentMethods.filter((x) => x !== m) : [...f.fulfilmentMethods, m] }));
  }

  function save() {
    askReason({
      title: "Save platform settings?",
      description: "These change how every store is charged and what customers can do. The change and your reason go in the activity log. Existing orders keep the commission they were created with.",
      confirmLabel: "Save changes", destructive: false,
      onConfirm: async (reason) => {
        await update({ ...form, minWithdrawal: minWithdrawal === "" ? null : Number(minWithdrawal), reason }).unwrap();
        notify.success("Settings saved");
      },
    });
  }

  const input = "mt-1.5 h-11 w-full rounded-lg border border-neutral-200 px-3 text-sm font-normal focus:outline-none focus:ring-2 focus:ring-corisio-blue/30 disabled:bg-neutral-50";

  return (
    <form onSubmit={(e) => { e.preventDefault(); if (valid && dirty) save(); }} className="max-w-2xl space-y-6 rounded-2xl border border-neutral-100 bg-white p-6">
      <fieldset disabled={!canManage} className="space-y-6">
        <label className="block text-sm font-medium">Commission (%)
          <input type="number" step="0.01" min={0} max={100} value={Number.isNaN(form.commissionPercent) ? "" : form.commissionPercent} onChange={(e) => setForm({ ...form, commissionPercent: e.target.valueAsNumber })} aria-invalid={!commissionOk} className={input} />
          <span className="mt-1 block text-xs font-normal text-neutral-500">{commissionOk ? "Used where a category has no rate of its own. Applies to new orders only." : "Enter a number from 0 to 100."}</span>
        </label>

        <label className="block text-sm font-medium">Dispatch commission (%)
          <input type="number" step="0.01" min={0} max={100} value={Number.isNaN(form.dispatchCommissionPercent) ? "" : form.dispatchCommissionPercent} onChange={(e) => setForm({ ...form, dispatchCommissionPercent: e.target.valueAsNumber })} aria-invalid={!cutOk} className={input} />
          <span className="mt-1 block text-xs font-normal text-neutral-500">{cutOk ? "Corisio's cut of each delivery fee. 0 pays the dispatch company the full fee. New orders only." : "Enter a number from 0 to 100."}</span>
        </label>

        <label className="block text-sm font-medium">Product publishing
          <select value={form.productModeration} onChange={(e) => setForm({ ...form, productModeration: e.target.value as SASettings["productModeration"] })} className={input}>
            <option value="immediate">Publish immediately</option>
            <option value="moderated">Admin approval before publishing</option>
          </select>
        </label>

        <div role="group" aria-labelledby="fulfil" className="text-sm">
          <p id="fulfil" className="font-medium">Fulfilment methods</p>
          <div className="mt-2 flex gap-5">
            {(["pickup", "delivery"] as const).map((m) => (
              <label key={m} className="flex items-center gap-2"><input type="checkbox" checked={form.fulfilmentMethods.includes(m)} onChange={() => toggleMethod(m)} /> {m === "pickup" ? "Pickup" : "Delivery"}</label>
            ))}
          </div>
          {!methodsOk && <p role="alert" className="mt-1 text-xs text-red-600">Keep at least one method.</p>}
        </div>

        <label className="block text-sm font-medium">Minimum withdrawal (₦, optional)
          <input type="number" min={0} value={minWithdrawal} onChange={(e) => setMinWithdrawal(e.target.value)} aria-invalid={!minOk} className={input} />
        </label>
      </fieldset>

      {canManage ? (
        <div className="flex items-center gap-3">
          <button type="submit" disabled={!valid || !dirty} className="h-11 rounded-xl bg-corisio-blue px-5 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-50">Save changes</button>
          {dirty && <span className="text-xs text-amber-700">You have unsaved changes.</span>}
        </div>
      ) : (
        <p className="text-sm text-neutral-500">You can view these settings but not change them.</p>
      )}
    </form>
  );
}

export default function SettingsClient() {
  const q = useGetSASettingsQuery();
  return (
    <div className="space-y-6">
      <AdminPageHeader title="Platform Settings" description="Policies live here, not in code. Changes need a reason and are logged." />
      {q.isError ? (
        <div role="alert" className="py-16 text-center text-sm text-neutral-600">{getErrorMessage(q.error)} <button type="button" onClick={() => q.refetch()} className="ml-2 text-corisio-blue underline">Try again</button></div>
      ) : !q.currentData ? (
        <div role="status" aria-label="Loading" className="h-64 max-w-2xl animate-pulse rounded-2xl bg-neutral-100" />
      ) : (
        <SettingsForm key={JSON.stringify(q.currentData.data)} initial={q.currentData.data} />
      )}
    </div>
  );
}
