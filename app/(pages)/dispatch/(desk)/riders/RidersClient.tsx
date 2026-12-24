"use client";

import { useState, type FormEvent } from "react";
import { fieldClass, plainButton, primaryButton } from "@/app/components/dispatch/DeliveryCard";
import { notify } from "@/lib/notify";
import { getErrorMessage } from "@/redux/config/errors";
import { useCreateDispatcherMutation, useCreateRiderMutation, useListDispatchersQuery, useListRidersQuery, useSetDispatcherActiveMutation, useSetRiderActiveMutation } from "@/redux/slices/dispatchApi";
import type { NewStaff } from "@/redux/types/dispatch";

const EMPTY: NewStaff = { name: "", email: "", phone: "", password: "", vehicle: "" };

function StaffForm({ title, withVehicle, onSubmit }: { title: string; withVehicle?: boolean; onSubmit: (v: NewStaff) => Promise<unknown> }) {
  const [v, setV] = useState(EMPTY);
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      await onSubmit(v);
      notify.success("Account created", { message: `${v.name} can now sign in at /dispatch/auth.` });
      setV(EMPTY);
    } catch (err) {
      notify.error("Couldn't create the account", { message: getErrorMessage(err) });
    } finally {
      setBusy(false);
    }
  }

  const field = (key: keyof NewStaff, label: string, type = "text", required = true, minLength?: number) => (
    <label className="text-sm font-medium text-neutral-900">
      {label}
      <input type={type} required={required} minLength={minLength} value={v[key] ?? ""} autoComplete={type === "password" ? "new-password" : "off"}
        onChange={(e) => setV({ ...v, [key]: e.target.value })} className={`mt-1 font-normal ${fieldClass}`} />
    </label>
  );

  return (
    <form onSubmit={submit} className="rounded-2xl border border-neutral-200 bg-white p-4 sm:p-5">
      <h2 className="text-base font-semibold text-neutral-900">{title}</h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {field("name", "Full name")}
        {field("phone", "Phone", "tel", true, 7)}
        {field("email", "Email", "email")}
        {field("password", "Temporary password (8+ characters)", "password", true, 8)}
        {withVehicle && field("vehicle", "Vehicle (optional)", "text", false)}
      </div>
      <button type="submit" disabled={busy} className={`mt-4 ${primaryButton}`}>{busy ? "Creating…" : "Create account"}</button>
    </form>
  );
}

function Dispatchers() {
  const list = useListDispatchersQuery();
  const [setActive] = useSetDispatcherActiveMutation();

  async function toggle(id: string, isActive: boolean) {
    try {
      await setActive({ id, isActive }).unwrap();
    } catch (err) {
      notify.error("Couldn't update the dispatcher", { message: getErrorMessage(err) });
    }
  }

  return (
    <div className="rounded-2xl border border-neutral-200 bg-white p-4 sm:p-5">
      <h2 className="text-base font-semibold text-neutral-900">Dispatchers</h2>
      {list.isError && <p role="alert" className="mt-3 text-sm text-red-600">{getErrorMessage(list.error)}</p>}
      {list.data?.data.length === 0 && <p className="mt-3 text-sm text-neutral-500">No dispatchers yet.</p>}
      <ul className="mt-2 divide-y divide-neutral-100">
        {list.data?.data.map((d) => (
          <li key={d.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
            <span>
              <span className="font-semibold text-neutral-900">{d.name}</span>
              <span className="block text-neutral-500">{[d.phone, d.email].filter(Boolean).join(" · ")}</span>
            </span>
            <button type="button" className={plainButton} onClick={() => toggle(d.id, !d.isActive)}>
              {d.isActive ? "Switch off" : "Switch on"}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function RidersClient({ canAddDispatchers }: { canAddDispatchers: boolean }) {
  const riders = useListRidersQuery();
  const [createRider] = useCreateRiderMutation();
  const [createDispatcher] = useCreateDispatcherMutation();
  const [setActive] = useSetRiderActiveMutation();

  async function toggle(id: string, isActive: boolean) {
    try {
      await setActive({ id, isActive }).unwrap();
    } catch (err) {
      notify.error("Couldn't update the rider", { message: getErrorMessage(err) });
    }
  }

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-neutral-200 bg-white p-4 sm:p-5">
        <h1 className="text-base font-semibold text-neutral-900">Riders</h1>
        {riders.isError && <p role="alert" className="mt-3 text-sm text-red-600">{getErrorMessage(riders.error)}</p>}
        {riders.data?.data.length === 0 && <p className="mt-3 text-sm text-neutral-500">No riders yet. Add the first one below.</p>}
        <ul className="mt-2 divide-y divide-neutral-100">
          {riders.data?.data.map((r) => (
            <li key={r.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
              <span>
                <span className="font-semibold text-neutral-900">{r.name}</span>
                <span className="block text-neutral-500">{[r.phone, r.email, r.vehicle].filter(Boolean).join(" · ")}</span>
              </span>
              <span className="flex items-center gap-3">
                <span className="text-neutral-500">{r.isActive ? `${r.openDeliveries} open` : "Switched off"}</span>
                <button type="button" className={plainButton} onClick={() => toggle(r.id, !r.isActive)}>
                  {r.isActive ? "Switch off" : "Switch on"}
                </button>
              </span>
            </li>
          ))}
        </ul>
      </div>
      <StaffForm title="Add a rider" withVehicle onSubmit={(v) => createRider(v).unwrap()} />
      {canAddDispatchers && <Dispatchers />}
      {canAddDispatchers && (
        <StaffForm title="Add a dispatcher (super admin only)"
          onSubmit={({ name, email, phone, password }) => createDispatcher({ name, email, phone, password }).unwrap()} />
      )}
    </div>
  );
}
