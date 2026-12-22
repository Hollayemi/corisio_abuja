"use client";

import { useEffect, useState } from "react";
import { btn, inputClass } from "@/app/components/admin/settings/store/fields";
import { notify } from "@/lib/notify";
import { getErrorMessage } from "@/redux/config/errors";
import {
  useListBanksQuery,
  useResolveBankAccountMutation,
  useSaveBankAccountMutation,
} from "@/redux/slices/payoutsApi";
import type { BankAccount } from "@/redux/types";

/**
 * Add or change the account earnings are paid into. The bank's own record of the
 * account holder is shown first, and Save only works after the owner has seen it,
 * so a typo can't send money to a stranger.
 */
export function BankAccountDialog({
  storeId,
  current,
  close,
}: {
  storeId: string;
  current: BankAccount | null;
  close: () => void;
}) {
  const banks = useListBanksQuery();
  const [resolve] = useResolveBankAccountMutation();
  const [save, { isLoading: saving }] = useSaveBankAccountMutation();

  const [bankCode, setBankCode] = useState(current?.bankCode ?? "");
  const [accountNumber, setAccountNumber] = useState("");
  // The lookup answer is stored with the exact bank + number it was for, so changing
  // either one makes the old answer stale on its own (no resetting needed).
  const [lookup, setLookup] = useState<{ key: string; name?: string; error?: string } | null>(null);
  const [saveError, setSaveError] = useState("");

  const numberOk = /^\d{10}$/.test(accountNumber);
  const key = `${bankCode}:${accountNumber}`;
  const ready = !!bankCode && numberOk;
  const current_ = lookup?.key === key ? lookup : null;
  const holder = ready ? (current_?.name ?? null) : null;
  const checking = ready && !current_;
  const error = (ready ? current_?.error : "") || saveError;

  // Look the account up as soon as the bank and a full 10-digit number are there.
  useEffect(() => {
    if (!ready) return;
    let cancelled = false;
    resolve({ storeId, bankCode, accountNumber })
      .unwrap()
      .then((res) => !cancelled && setLookup({ key, name: res.data.accountName }))
      .catch((err) => !cancelled && setLookup({ key, error: getErrorMessage(err) }));
    return () => {
      cancelled = true;
    };
  }, [ready, key, bankCode, accountNumber, resolve, storeId]);

  async function onSave() {
    if (!holder || saving) return;
    try {
      await save({ storeId, bankCode, accountNumber }).unwrap();
      notify.success("Bank account saved");
      close();
    } catch (err) {
      setSaveError(getErrorMessage(err));
    }
  }

  return (
    <div className="p-6">
      <h2 className="text-lg font-semibold text-neutral-900">{current ? "Change bank account" : "Add a bank account"}</h2>
      <p className="mt-1 text-sm text-neutral-500">Corisio sends your withdrawals here. It must be in the name of your business or the store owner.</p>

      <label htmlFor="bank" className="mt-6 block text-sm font-medium text-neutral-900">
        Bank
      </label>
      <select
        id="bank"
        value={bankCode}
        onChange={(e) => { setBankCode(e.target.value); setSaveError(""); }}
        disabled={banks.isLoading}
        className={`${inputClass} mt-1.5`}
      >
        <option value="">{banks.isLoading ? "Loading banks..." : banks.isError ? "Couldn't load banks" : "Choose your bank"}</option>
        {banks.currentData?.data.map((b) => (
          <option key={b.code} value={b.code}>
            {b.name}
          </option>
        ))}
      </select>

      <label htmlFor="acct" className="mt-5 block text-sm font-medium text-neutral-900">
        Account number
      </label>
      <input
        id="acct"
        inputMode="numeric"
        autoComplete="off"
        maxLength={10}
        value={accountNumber}
        onChange={(e) => { setAccountNumber(e.target.value.replace(/\D/g, "")); setSaveError(""); }}
        placeholder="10 digits"
        aria-describedby="acct-result"
        className={`${inputClass} mt-1.5 tabular-nums tracking-wide`}
      />

      <div id="acct-result" aria-live="polite" className="mt-3 min-h-14">
        {checking && <p className="text-sm text-neutral-500">Checking with the bank...</p>}
        {holder && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm">
            <p className="text-emerald-800">Account name on record</p>
            <p className="mt-0.5 font-semibold text-neutral-900">{holder}</p>
            <p className="mt-1 text-emerald-800">Only save this if the name is right.</p>
          </div>
        )}
        {error && (
          <p role="alert" className="text-sm text-red-600">
            {error}
          </p>
        )}
      </div>

      <div className="mt-4 flex justify-end gap-3">
        <button type="button" onClick={close} disabled={saving} className={btn.secondary}>
          Cancel
        </button>
        <button type="button" onClick={onSave} disabled={!holder || saving} className={btn.primary}>
          {saving ? "Saving..." : "Save account"}
        </button>
      </div>
    </div>
  );
}
