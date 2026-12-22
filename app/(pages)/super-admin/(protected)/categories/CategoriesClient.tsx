"use client";

import { useState } from "react";
import AdminPageHeader from "@/app/components/admin/AdminPageHeader";
import { useDialog } from "@/app/components/dialog/DialogProvider";
import { RowButton, StatusBadge, useCan } from "@/app/components/super-admin/kit";
import { PERMISSIONS } from "@/lib/auth/superAdmin";
import { notify } from "@/lib/notify";
import { getErrorMessage } from "@/redux/config/errors";
import { useCreateSACategoryMutation, useListSACategoriesQuery, useUpdateSACategoryMutation } from "@/redux/slices/superAdminApi";
import type { SACategory } from "@/redux/types";

function CategoryForm({ category, all, close }: { category?: SACategory; all: SACategory[]; close: () => void }) {
  const [name, setName] = useState(category?.name ?? "");
  const [parentId, setParentId] = useState(category?.parentId ?? "");
  const [active, setActive] = useState(category?.active ?? true);
  const [error, setError] = useState("");
  const [create, { isLoading: creating }] = useCreateSACategoryMutation();
  const [update, { isLoading: updating }] = useUpdateSACategoryMutation();
  const busy = creating || updating;
  const valid = name.trim().length >= 2;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!valid || busy) return;
    setError("");
    try {
      const body = { name: name.trim(), parentId: parentId || null, active };
      if (category) await update({ id: category.id, ...body }).unwrap();
      else await create(body).unwrap();
      notify.success(category ? "Category saved" : "Category added");
      close();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4 p-6">
      <h2 className="text-base font-semibold">{category ? "Edit category" : "Add category"}</h2>
      <label className="block text-sm font-medium">Name
        <input value={name} onChange={(e) => setName(e.target.value)} maxLength={80} className="mt-1.5 h-11 w-full rounded-lg border border-neutral-200 px-3 text-sm font-normal focus:outline-none focus:ring-2 focus:ring-corisio-blue/30" />
      </label>
      <label className="block text-sm font-medium">Parent category
        <select value={parentId} onChange={(e) => setParentId(e.target.value)} className="mt-1.5 h-11 w-full rounded-lg border border-neutral-200 px-3 text-sm font-normal">
          <option value="">None (top level)</option>
          {all.filter((c) => c.id !== category?.id).map((c) => (<option key={c.id} value={c.id}>{c.name}</option>))}
        </select>
      </label>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} /> Visible to customers</label>
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      <div className="flex justify-end gap-3">
        <button type="button" onClick={close} disabled={busy} className="h-10 rounded-lg border border-neutral-300 px-4 text-sm font-medium hover:bg-neutral-50">Cancel</button>
        <button type="submit" disabled={!valid || busy} className="h-10 rounded-lg bg-corisio-blue px-4 text-sm font-medium text-white disabled:opacity-50">{busy ? "Saving..." : "Save"}</button>
      </div>
    </form>
  );
}

export default function CategoriesClient() {
  const q = useListSACategoriesQuery();
  const canManage = useCan(PERMISSIONS.categoriesManage);
  const { openDialog } = useDialog();
  const items = q.currentData?.data;
  const open = (c?: SACategory) => items && openDialog(({ close }) => <CategoryForm category={c} all={items} close={close} />, { side: "center", width: "sm", title: c ? "Edit category" : "Add category" });
  const nameOf = (id: string | null) => items?.find((c) => c.id === id)?.name ?? "-";

  return (
    <div className="space-y-6">
      <AdminPageHeader title="Categories" description="How products are grouped across the marketplace."
        actions={canManage && items ? <button type="button" onClick={() => open()} className="h-11 rounded-xl bg-corisio-blue px-4 text-sm font-medium text-white">Add category</button> : undefined} />
      <div className="rounded-2xl border border-neutral-100 bg-white p-5 sm:p-6">
        {q.currentData === undefined && q.isFetching ? (
          <div role="status" aria-label="Loading" className="space-y-3">{Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-12 animate-pulse rounded-lg bg-neutral-100" />)}</div>
        ) : q.isError ? (
          <div role="alert" className="py-16 text-center text-sm text-neutral-600">{getErrorMessage(q.error)} <button type="button" onClick={() => q.refetch()} className="ml-2 text-corisio-blue underline">Try again</button></div>
        ) : !items || items.length === 0 ? (
          <p className="py-16 text-center text-sm text-neutral-500">No categories yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead><tr className="text-xs uppercase tracking-wide text-neutral-500">
                <th scope="col" className="pb-4 font-medium">Name</th><th scope="col" className="pb-4 font-medium">Parent</th><th scope="col" className="pb-4 font-medium">Products</th><th scope="col" className="pb-4 font-medium">Status</th>{canManage && <th scope="col" className="pb-4 font-medium">Actions</th>}
              </tr></thead>
              <tbody>{items.map((c) => (
                <tr key={c.id} className="border-t border-neutral-100">
                  <td className="py-4 font-medium">{c.name}</td><td>{nameOf(c.parentId)}</td><td>{c.productsCount}</td>
                  <td><StatusBadge status={c.active ? "active" : "inactive"} /></td>
                  {canManage && <td><RowButton onClick={() => open(c)}>Edit</RowButton></td>}
                </tr>
              ))}</tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
