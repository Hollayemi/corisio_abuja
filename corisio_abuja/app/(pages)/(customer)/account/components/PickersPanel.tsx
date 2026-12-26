"use client";

import { useState, type FormEvent } from "react";
import { getErrorMessage } from "@/redux/config/errors";
import {
  useAddPickerMutation,
  useDeletePickerMutation,
  useListPickersQuery,
  useUpdatePickerMutation,
} from "@/redux/slices/pickersApi";
import { PhoneField, TextField } from "./fields";
import { FormError, PanelError, PanelSkeleton } from "./PanelState";

const EMPTY = { name: "", phone: "", email: "" };

export default function PickersPanel() {
  const { data, isLoading, error, refetch } = useListPickersQuery();
  const [addPicker, { isLoading: adding }] = useAddPickerMutation();
  const [updatePicker, { isLoading: updating }] = useUpdatePickerMutation();
  const [deletePicker] = useDeletePickerMutation();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState(EMPTY);
  const [formError, setFormError] = useState("");

  const pickers = data?.data ?? [];

  function reset() {
    setEditingId(null);
    setDraft(EMPTY);
    setFormError("");
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setFormError("");
    try {
      if (editingId) await updatePicker({ id: editingId, ...draft }).unwrap();
      else await addPicker(draft).unwrap();
      reset();
    } catch (err) {
      setFormError(getErrorMessage(err));
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Remove this picker?")) return;
    try {
      await deletePicker(id).unwrap();
      if (editingId === id) reset();
    } catch (err) {
      setFormError(getErrorMessage(err));
    }
  }

  return (
    <div className="max-w-[640px]">
      <h2 className="text-lg font-bold text-neutral-900">My Pickers</h2>
      <p className="mt-1 text-sm text-neutral-500">People you trust to collect pickup orders for you.</p>

      {isLoading && <div className="mt-6"><PanelSkeleton rows={2} /></div>}
      {error && <div className="mt-6"><PanelError message={getErrorMessage(error)} onRetry={refetch} /></div>}

      {pickers.length > 0 && (
        <ul className="mt-6 divide-y divide-neutral-100 rounded-2xl border border-neutral-200">
          {pickers.map((p) => (
            <li key={p.id} className="flex items-start justify-between gap-4 p-5">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-neutral-900">{p.name}</p>
                <p className="mt-1 truncate text-sm text-neutral-500">+{p.phone} · {p.email}</p>
              </div>
              <div className="flex shrink-0 gap-4 text-sm font-semibold">
                <button type="button" className="text-corisio-blue hover:underline" onClick={() => { setEditingId(p.id); setFormError(""); setDraft({ name: p.name, phone: p.phone, email: p.email }); }}>
                  Edit
                </button>
                <button type="button" className="text-corisio-yellow hover:underline" onClick={() => handleDelete(p.id)}>
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-5">
        <TextField label="Full Name" value={draft.name} onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))} required />
        <PhoneField label="WhatsApp Number" value={draft.phone} onChange={(e) => setDraft((d) => ({ ...d, phone: e.target.value }))} required />
        <TextField label="Email" type="email" value={draft.email} onChange={(e) => setDraft((d) => ({ ...d, email: e.target.value }))} required />
        <p className="text-xs text-neutral-500">Only add people who agree to get order emails and WhatsApp messages from Corisio.</p>
        <FormError message={formError} />
        <button type="submit" disabled={adding || updating} className="h-[52px] rounded-xl bg-corisio-blue text-sm font-semibold text-white disabled:opacity-60">
          {adding || updating ? "Saving..." : editingId ? "Save Changes" : "Add Picker"}
        </button>
        {editingId && (
          <button type="button" onClick={reset} className="self-start text-sm font-semibold text-neutral-500">
            Cancel editing
          </button>
        )}
      </form>
    </div>
  );
}
