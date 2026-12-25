"use client";

import { useState, type FormEvent } from "react";
import { btn, inputClass } from "@/app/components/admin/settings/store/fields";
import { notify } from "@/lib/notify";
import { getErrorMessage } from "@/redux/config/errors";
import type { NewStaff } from "@/redux/types/dispatch";

const EMPTY: NewStaff = { name: "", email: "", phone: "", password: "", vehicle: "" };

/** Creates a sign-in for a rider or a dispatch account. */
export default function StaffDialog({
  title,
  withVehicle,
  ownerOption,
  withCompany,
  onSubmit,
  close,
}: {
  title: string;
  withVehicle?: boolean;
  /** Offer "make this the company owner". */
  ownerOption?: boolean;
  /** Also ask for a company name: the account being created is its owner. */
  withCompany?: boolean;
  onSubmit: (v: NewStaff & { owner?: boolean; companyName?: string }) => Promise<unknown>;
  close: () => void;
}) {
  const [v, setV] = useState(EMPTY);
  const [owner, setOwner] = useState(false);
  const [companyName, setCompanyName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const { vehicle, ...rest } = v;
      await onSubmit({ ...rest, ...(withVehicle ? { vehicle } : {}), ...(ownerOption ? { owner } : {}), ...(withCompany ? { companyName: companyName.trim() } : {}) });
      notify.success("Account created", { message: `${v.name} can now sign in at /dispatch/auth.` });
      close();
    } catch (err) {
      setError(getErrorMessage(err));
      setBusy(false);
    }
  }

  const field = (key: keyof NewStaff, label: string, type = "text", required = true, minLength?: number) => (
    <label className="block text-sm font-medium text-neutral-900">
      {label}
      <input type={type} required={required} minLength={minLength} value={v[key] ?? ""} autoComplete={type === "password" ? "new-password" : "off"}
        onChange={(e) => setV({ ...v, [key]: e.target.value })} className={`${inputClass} mt-1.5 font-normal`} />
    </label>
  );

  return (
    <form onSubmit={submit} className="space-y-4 p-6">
      <h2 className="text-lg font-semibold text-neutral-900">{title}</h2>
      {withCompany && (
        <label className="block text-sm font-medium text-neutral-900">
          Company name
          <input required minLength={2} maxLength={80} value={companyName} onChange={(e) => setCompanyName(e.target.value)} className={`${inputClass} mt-1.5 font-normal`} />
          <span className="mt-3 block text-xs font-normal text-neutral-500">The details below are for the owner&apos;s sign-in.</span>
        </label>
      )}
      {field("name", withCompany ? "Owner's full name" : "Full name")}
      {field("email", "Email", "email")}
      {field("phone", "Phone", "tel", true, 7)}
      {field("password", "Temporary password (8+ characters)", "password", true, 8)}
      {withVehicle && field("vehicle", "Vehicle (optional)", "text", false)}
      {ownerOption && (
        <label className="flex items-start gap-3 text-sm text-neutral-900">
          <input type="checkbox" checked={owner} onChange={(e) => setOwner(e.target.checked)} className="mt-1" />
          <span>
            Company owner
            <span className="block text-xs text-neutral-500">Can see earnings, set the bank account and request payouts.</span>
          </span>
        </label>
      )}
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      <div className="flex justify-end gap-3 pt-2">
        <button type="button" onClick={close} disabled={busy} className={btn.secondary}>Cancel</button>
        <button type="submit" disabled={busy} className={btn.primary}>{busy ? "Creating…" : withCompany ? "Add company" : "Create account"}</button>
      </div>
    </form>
  );
}
