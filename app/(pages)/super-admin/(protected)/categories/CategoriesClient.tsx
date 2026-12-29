"use client";

import { useState } from "react";
import AdminPageHeader from "@/app/components/admin/AdminPageHeader";
import { useDialog } from "@/app/components/dialog/DialogProvider";
import { RowButton, StatusBadge, useCan } from "@/app/components/super-admin/kit";
import { PERMISSIONS } from "@/lib/auth/superAdmin";
import { notify } from "@/lib/notify";
import { categoryTree } from "@/lib/categories";
import { getErrorMessage } from "@/redux/config/errors";
import { useCreateSACategoryMutation, useDeleteSACategoryMutation, useListSACategoriesQuery, useUpdateSACategoryMutation, useUploadSAImageMutation } from "@/redux/slices/superAdminApi";
import type { SACategory } from "@/redux/types";

function CategoryForm({ category, all, defaultParentId, close }: { category?: SACategory; all: SACategory[]; defaultParentId?: string; close: () => void }) {
  const canCommission = useCan(PERMISSIONS.settingsManage);
  const [rate, setRate] = useState(category?.commissionRate?.toString() ?? "");
  const [name, setName] = useState(category?.name ?? "");
  const [parentId, setParentId] = useState(category?.parentId ?? defaultParentId ?? "");
  const [active, setActive] = useState(category?.active ?? true);
  const [error, setError] = useState("");
  const [image, setImage] = useState(category?.image ?? "");
  const [upload, { isLoading: uploading }] = useUploadSAImageMutation();
  const [create, { isLoading: creating }] = useCreateSACategoryMutation();
  const [update, { isLoading: updating }] = useUpdateSACategoryMutation();
  const busy = creating || updating || uploading;
  // Two levels: only top-level categories can be parents, and a parent stays at the top
  const hasChildren = !!category && all.some((c) => c.parentId === category.id);
  const parents = all.filter((c) => !c.parentId && c.id !== category?.id);
  const rateOk = rate.trim() === "" || /^(100(\.0{1,2})?|\d{1,2}(\.\d{1,2})?)$/.test(rate.trim());
  const valid = name.trim().length >= 2 && rateOk;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!valid || busy) return;
    setError("");
    try {
      const body = { name: name.trim(), parentId: parentId || null, active, image: image || undefined,
        commissionRate: canCommission ? (rate.trim() === "" ? null : Number(rate)) : undefined };
      if (category) await update({ id: category.id, ...body }).unwrap();
      else await create(body).unwrap();
      notify.success(category ? "Category saved" : "Category added");
      close();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  async function pickImage(file?: File) {
    if (!file) return;
    setError("");
    if (file.size > 4 * 1024 * 1024) return setError("Choose a picture under 4MB");
    try {
      const res = await upload(file).unwrap();
      setImage(res.data.url);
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
        <select value={parentId} disabled={hasChildren} onChange={(e) => setParentId(e.target.value)} className="mt-1.5 h-11 w-full rounded-lg border border-neutral-200 px-3 text-sm font-normal">
          <option value="">None (top level)</option>
          {parents.map((c) => (<option key={c.id} value={c.id}>{c.name}</option>))}
        </select>
        {hasChildren && <span className="mt-1 block text-xs font-normal text-neutral-500">It has sub-categories, so it stays at the top level.</span>}
      </label>
      <label className="block text-sm font-medium">Commission (%)
        <input inputMode="decimal" value={rate} disabled={!canCommission} onChange={(e) => setRate(e.target.value)} aria-invalid={!rateOk} className="mt-1.5 h-11 w-full rounded-lg border border-neutral-200 px-3 text-sm font-normal disabled:bg-neutral-50" />
        <span className={`mt-1 block text-xs font-normal ${rateOk ? "text-neutral-500" : "text-red-600"}`}>
          {!rateOk
            ? "Enter a number from 0 to 100, with up to two decimals."
            : !canCommission
              ? "Only a super admin can change commission rates."
              : parentId
                ? "Leave empty to use the parent category's rate."
                : "Leave empty to use the platform rate."}
        </span>
      </label>
      <label className="block text-sm font-medium">Picture
        <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => pickImage(e.target.files?.[0])} className="mt-1.5 block w-full text-sm font-normal" />
        {(uploading || image) && <span className="mt-1 block text-xs font-normal text-neutral-500">{uploading ? "Uploading..." : "Picture added"}</span>}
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
  const [remove] = useDeleteSACategoryMutation();
  const confirmRemove = async (c: SACategory) => {
    if (!window.confirm(`Delete "${c.name}"?`)) return;
    try {
      await remove(c.id).unwrap();
      notify.success("Category deleted");
    } catch (err) {
      notify.error("Couldn't delete", { message: getErrorMessage(err) });
    }
  };
  const open = (c?: SACategory, defaultParentId?: string) => items && openDialog(({ close }) => <CategoryForm category={c} all={items} defaultParentId={defaultParentId} close={close} />, { side: "center", width: "sm", title: c ? "Edit category" : "Add category" });

  return (
    <div className="space-y-6">
      <AdminPageHeader title="Categories" description="Stores pick from these. A category with sub-categories takes its products in the sub-categories."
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
                <th scope="col" className="pb-4 font-medium">Name</th><th scope="col" className="pb-4 font-medium">Products</th><th scope="col" className="pb-4 font-medium">Commission</th><th scope="col" className="pb-4 font-medium">Status</th>{canManage && <th scope="col" className="pb-4 font-medium">Actions</th>}
              </tr></thead>
              <tbody>{categoryTree(items).map((c) => (
                <tr key={c.id} className="border-t border-neutral-100">
                  <td className={`py-4 ${c.isSub ? "pl-6 text-neutral-700" : "font-medium"}`}>{c.isSub ? "↳ " : ""}{c.name}</td><td>{c.productsCount}</td>
                  <td className="text-neutral-600">{c.commissionRate !== null ? `${c.commissionRate}%` : c.isSub ? "Same as parent" : "Platform rate"}</td>
                  <td><StatusBadge status={c.active ? "active" : "inactive"} /></td>
                  {canManage && <td><div className="flex gap-2"><RowButton onClick={() => open(c)}>Edit</RowButton><RowButton onClick={() => confirmRemove(c)}>Delete</RowButton>{!c.isSub && <RowButton onClick={() => open(undefined, c.id)}>Add sub-category</RowButton>}</div></td>}
                </tr>
              ))}</tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
