"use client";

import Link from "next/link";
import { useId, useState, type ReactNode } from "react";
import { formatOrderDateTime } from "@/app/components/admin/orders/formatters";
import { formatDate, formatFileSize } from "@/app/components/admin/verification/format";
import { RowButton, StatusBadge, useCan, useReasonDialog } from "@/app/components/super-admin/kit";
import { PERMISSIONS, SUPER_ADMIN_PATH } from "@/lib/auth/superAdmin";
import { notify } from "@/lib/notify";
import { getErrorMessage } from "@/redux/config/errors";
import {
  useApproveSAStoreMutation,
  useGetSAStoreQuery,
  useRejectSAStoreMutation,
  useRequestSAStoreInfoMutation,
  useReviewSAStoreDocumentMutation,
  useSetSAStoreCommissionMutation,
  useSetSAStoreStatusMutation,
} from "@/redux/slices/superAdminApi";
import type { SAStoreDetail, VerificationDocument } from "@/redux/types";

const TABS = [
  ["overview", "Overview"],
  ["verification", "Verification"],
  ["commission", "Commission"],
  ["history", "History"],
] as const;
type Tab = (typeof TABS)[number][0];

const DOC_STATE: Record<string, { text: string; cls: string }> = {
  missing: { text: "Not uploaded", cls: "text-neutral-500" },
  uploaded: { text: "Waiting for review", cls: "text-amber-800" },
  approved: { text: "Approved", cls: "text-emerald-700" },
  changes_requested: { text: "Changes requested", cls: "text-red-700" },
};

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-xs text-neutral-500">{label}</dt>
      <dd className="mt-0.5 text-sm text-neutral-900">{children || "-"}</dd>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Verification tab                                                    */
/* ------------------------------------------------------------------ */

function DocumentReview({ storeId, doc, canReview }: { storeId: string; doc: VerificationDocument; canReview: boolean }) {
  const [review] = useReviewSAStoreDocumentMutation();
  const askReason = useReasonDialog();
  const state = DOC_STATE[doc.status];
  const isImage = doc.mimeType?.startsWith("image/");

  const approve = () =>
    askReason({
      title: `Approve ${doc.label}?`,
      description: "You've checked the document is genuine, readable and matches the store.",
      confirmLabel: "Approve document",
      destructive: false,
      reasonRequired: false,
      onConfirm: async () => {
        await review({ id: storeId, type: doc.type, decision: "approved" }).unwrap();
        notify.success(`${doc.label} approved`);
      },
    });

  const requestChanges = () =>
    askReason({
      title: `Ask for a better ${doc.label.toLowerCase()}`,
      description: "Say exactly what's wrong so the owner can fix it in one go. This is shown next to the document. Nothing is emailed until you send the store back.",
      confirmLabel: "Flag document",
      onConfirm: async (note) => {
        await review({ id: storeId, type: doc.type, decision: "changes_requested", note }).unwrap();
        notify.success("Document flagged", { message: "Send the store back to the owner when you've flagged everything." });
      },
    });

  return (
    <li className="flex flex-wrap items-start gap-x-4 gap-y-3 py-5 first:pt-0 last:pb-0">
      <span aria-hidden="true" className="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-neutral-100 text-xs text-neutral-500">
        {isImage && doc.url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={doc.url} alt="" className="size-full object-cover" />
        ) : doc.status === "missing" ? (
          "None"
        ) : (
          "PDF"
        )}
      </span>

      <div className="min-w-0 flex-1 basis-64">
        <p className="text-sm font-semibold text-neutral-900">
          {doc.label}
          {!doc.required && <span className="ml-2 text-xs font-normal text-neutral-500">Optional</span>}
        </p>
        <p className="mt-0.5 text-sm">
          <span className={`font-medium ${state.cls}`}>{state.text}</span>
          {doc.fileName && (
            <span className="text-neutral-500">
              {" · "}{doc.fileName}{doc.sizeBytes ? `, ${formatFileSize(doc.sizeBytes)}` : ""}{doc.uploadedAt ? `, uploaded ${formatDate(doc.uploadedAt)}` : ""}
            </span>
          )}
        </p>
        {doc.status === "changes_requested" && doc.note && (
          <p className="mt-2 rounded-lg bg-[#fdf1f1] px-3 py-2 text-sm text-red-800"><span className="font-semibold">Flagged: </span>{doc.note}</p>
        )}
      </div>

      <div className="flex shrink-0 items-center gap-2">
        {doc.url && (
          <a href={doc.url} target="_blank" rel="noopener noreferrer" className="h-8 rounded-lg border border-neutral-200 px-3 text-xs font-medium leading-8 text-neutral-700 hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-corisio-blue">
            Open file
          </a>
        )}
        {canReview && doc.status === "uploaded" && (
          <>
            <RowButton tone="primary" onClick={approve}>Approve</RowButton>
            <RowButton tone="danger" onClick={requestChanges}>Request changes</RowButton>
          </>
        )}
      </div>
    </li>
  );
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export default function StoreDetailClient({ id }: { id: string }) {
  const q = useGetSAStoreQuery(id);
  const canManage = useCan(PERMISSIONS.storesManage);
  const canCommission = useCan(PERMISSIONS.settingsManage);
  const askReason = useReasonDialog();
  const [approve] = useApproveSAStoreMutation();
  const [reject] = useRejectSAStoreMutation();
  const [setStatus] = useSetSAStoreStatusMutation();
  const [requestInfo] = useRequestSAStoreInfoMutation();
  const [setCommission] = useSetSAStoreCommissionMutation();
  const [tab, setTab] = useState<Tab>("verification");
  const tabsId = useId();
  const [percent, setPercent] = useState<string | null>(null);

  const s: SAStoreDetail | undefined = q.currentData?.data;

  if (q.isError)
    return (
      <div role="alert" className="py-20 text-center text-sm text-neutral-600">
        {getErrorMessage(q.error)}{" "}
        <Link href={`${SUPER_ADMIN_PATH}/stores`} className="text-corisio-blue underline">Back to stores</Link>
      </div>
    );
  if (!s) return <div role="status" aria-label="Loading" className="h-72 animate-pulse rounded-2xl bg-neutral-100" />;

  const docs = s.verification.documents;
  const required = docs.filter((d) => d.required);
  const approvedCount = required.filter((d) => d.status === "approved").length;
  const allApproved = required.length > 0 && approvedCount === required.length;
  const flagged = docs.filter((d) => d.status === "changes_requested");
  const awaiting = docs.filter((d) => d.status === "uploaded").length;
  const reviewing = s.status === "pending" && s.verification.verification === "in_review";

  const act = {
    approve: () =>
      askReason({
        title: `Approve ${s.name}?`,
        description: "The store goes live and its owner is emailed. All required documents are approved.",
        confirmLabel: "Approve store", destructive: false, reasonRequired: false,
        onConfirm: async () => { await approve({ id }).unwrap(); notify.success(`${s.name} approved`); },
      }),
    reject: () =>
      askReason({
        title: `Reject ${s.name}?`,
        description: "The owner is told why and can fix things and resubmit.",
        confirmLabel: "Reject store",
        onConfirm: async (reason) => { await reject({ id, reason }).unwrap(); notify.success(`${s.name} rejected`); },
      }),
    sendBack: () =>
      askReason({
        title: "Send back to the owner",
        description: `They'll get an email with this note${flagged.length ? ` and the ${flagged.length} document${flagged.length === 1 ? "" : "s"} you flagged` : ""}. The store stays pending until they resubmit.`,
        confirmLabel: "Send to owner", destructive: false,
        onConfirm: async (note) => { await requestInfo({ id, note }).unwrap(); notify.success("Sent back to the owner"); },
      }),
    suspend: () =>
      askReason({
        title: `Suspend ${s.name}?`,
        description: "The store and its products are hidden from customers. History is kept.",
        confirmLabel: "Suspend",
        onConfirm: async (reason) => { await setStatus({ id, status: "suspended", reason }).unwrap(); notify.success(`${s.name} suspended`); },
      }),
    reactivate: () =>
      askReason({
        title: `Reactivate ${s.name}?`,
        description: "The store becomes visible to customers again.",
        confirmLabel: "Reactivate", destructive: false, reasonRequired: false,
        onConfirm: async (reason) => { await setStatus({ id, status: "approved", reason: reason || undefined }).unwrap(); notify.success(`${s.name} reactivated`); },
      }),
  };

  const commissionDraft = percent ?? (s.commission.overridePercent === null ? "" : String(s.commission.overridePercent));
  const draftNum = commissionDraft.trim() === "" ? null : Number(commissionDraft);
  const draftOk = draftNum === null || (Number.isFinite(draftNum) && draftNum >= 0 && draftNum <= 100 && /^\d{1,3}(\.\d{1,2})?$/.test(commissionDraft.trim()));
  const draftChanged = draftNum !== s.commission.overridePercent;

  const saveCommission = () =>
    askReason({
      title: draftNum === null ? "Use the platform rate?" : `Set ${draftNum}% for ${s.name}?`,
      description: "It applies to new orders only. Orders already placed keep the rate they were charged.",
      confirmLabel: "Save rate", destructive: false,
      onConfirm: async (reason) => {
        await setCommission({ id, percent: draftNum, reason }).unwrap();
        setPercent(null);
        notify.success("Commission updated");
      },
    });

  return (
    <div className="space-y-6">
      <nav aria-label="Breadcrumb" className="text-sm text-neutral-500">
        <Link href={`${SUPER_ADMIN_PATH}/stores`} className="hover:text-corisio-blue">Stores</Link> / <span className="text-neutral-900">{s.name}</span>
      </nav>

      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-xl font-semibold text-neutral-900">{s.name}</h1>
            <StatusBadge status={s.status} />
          </div>
          <p className="mt-1 text-sm text-neutral-500">
            Owned by{" "}
            {s.ownerId ? <Link href={`${SUPER_ADMIN_PATH}/store-owners/${s.ownerId}`} className="font-medium text-corisio-blue hover:underline">{s.ownerName}</Link> : s.ownerName}
            {" · applied "}{formatDate(s.createdAt)}
          </p>
        </div>

        {canManage && (
          <div className="flex flex-wrap items-center gap-2">
            {s.status === "pending" && (
              <>
                <RowButton tone="danger" onClick={act.reject}>Reject</RowButton>
                <RowButton onClick={act.sendBack}>Send back to owner</RowButton>
                <button
                  type="button"
                  onClick={act.approve}
                  disabled={!allApproved}
                  className="h-8 rounded-lg bg-corisio-blue px-3 text-xs font-medium text-white transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-corisio-blue disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Approve store
                </button>
              </>
            )}
            {s.status === "approved" && <RowButton tone="danger" onClick={act.suspend}>Suspend</RowButton>}
            {s.status === "suspended" && <RowButton tone="primary" onClick={act.reactivate}>Reactivate</RowButton>}
          </div>
        )}
      </header>

      {canManage && s.status === "pending" && (
        <p role="status" className={`rounded-xl px-4 py-3 text-sm ${allApproved ? "bg-emerald-50 text-emerald-800" : "bg-[#fff8ea] text-amber-900"}`}>
          {allApproved
            ? "Every required document is approved. You can approve this store."
            : `${required.length - approvedCount} of ${required.length} required documents still need approval before you can approve the store.${awaiting ? ` ${awaiting} waiting for your review.` : ""}`}
        </p>
      )}
      {s.statusReason && (s.status === "rejected" || s.status === "suspended") && (
        <p className="rounded-xl bg-[#fdf1f1] px-4 py-3 text-sm text-red-800"><span className="font-semibold">Reason on record: </span>{s.statusReason}</p>
      )}

      <div className="rounded-2xl border border-neutral-100 bg-white">
        <div role="tablist" aria-label="Store sections" className="flex gap-6 overflow-x-auto border-b border-neutral-100 px-6">
          {TABS.map(([key, label]) => (
            <button
              key={key}
              role="tab"
              id={`${tabsId}-${key}`}
              aria-selected={tab === key}
              aria-controls={`${tabsId}-panel`}
              onClick={() => setTab(key)}
              className={`-mb-px whitespace-nowrap border-b-2 py-4 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-corisio-blue ${tab === key ? "border-corisio-blue text-corisio-blue" : "border-transparent text-neutral-500 hover:text-neutral-800"}`}
            >
              {label}
            </button>
          ))}
        </div>

        <div role="tabpanel" id={`${tabsId}-panel`} aria-labelledby={`${tabsId}-${tab}`} className="p-6">
          {tab === "overview" && (
            <dl className="grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
              <Field label="Email">{s.email}</Field>
              <Field label="Phone">{s.phone}</Field>
              <Field label="City">{s.city}</Field>
              <Field label="Address">{s.address}</Field>
              <Field label="Products">{s.productsCount}</Field>
              <Field label="Orders">{s.ordersCount}</Field>
              <div className="sm:col-span-2 lg:col-span-3"><Field label="About">{s.description}</Field></div>
            </dl>
          )}

          {tab === "verification" && (
            <>
              <p className="mb-5 text-sm text-neutral-600">
                {s.verification.verification === "approved"
                  ? `Verified ${formatDate(s.verification.reviewedAt)}${s.verification.reviewedBy ? ` by ${s.verification.reviewedBy}` : ""}.`
                  : s.verification.verification === "not_submitted"
                    ? "The owner hasn't sent their documents yet."
                    : s.verification.verification === "needs_info"
                      ? `Sent back to the owner. They need to fix: ${s.verification.reviewNote ?? "see the flagged documents."}`
                      : `Sent for review ${formatDate(s.verification.submittedAt)}.`}
              </p>
              <ul className="divide-y divide-neutral-100">
                {docs.map((d) => (
                  <DocumentReview key={d.type} storeId={id} doc={d} canReview={canManage && reviewing} />
                ))}
              </ul>
              {canManage && reviewing && flagged.length > 0 && (
                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-neutral-50 px-4 py-3">
                  <p className="text-sm text-neutral-700">{flagged.length} flagged. The owner hasn&apos;t been told yet.</p>
                  <RowButton tone="primary" onClick={act.sendBack}>Send back to owner</RowButton>
                </div>
              )}
            </>
          )}

          {tab === "commission" && (
            <div className="max-w-xl">
              <dl className="grid grid-cols-3 gap-6">
                <Field label="Platform default">{s.commission.platformPercent}%</Field>
                <Field label="This store's override">{s.commission.overridePercent === null ? "None" : `${s.commission.overridePercent}%`}</Field>
                <Field label="Charged on new orders"><span className="font-semibold">{s.commission.overridePercent === null ? "By category" : `${s.commission.effectivePercent}%`}</span></Field>
              </dl>

              <div className="mt-8 border-t border-neutral-100 pt-6">
                <label htmlFor="override" className="text-sm font-medium text-neutral-900">Override rate (%)</label>
                <p className="mt-1 text-sm text-neutral-500">A rate here replaces every category rate for this store. Leave empty to charge each product its category&apos;s rate. Up to two decimals.</p>
                <div className="mt-3 flex flex-wrap items-center gap-3">
                  <input
                    id="override"
                    inputMode="decimal"
                    disabled={!canCommission}
                    value={commissionDraft}
                    onChange={(e) => setPercent(e.target.value)}
                    aria-invalid={!draftOk}
                    placeholder={`${s.commission.platformPercent}`}
                    className="h-11 w-32 rounded-xl border border-neutral-300 px-4 text-sm tabular-nums focus:border-corisio-blue focus:outline-none focus:ring-4 focus:ring-corisio-blue/10 disabled:bg-neutral-50"
                  />
                  {canCommission && (
                    <button type="button" onClick={saveCommission} disabled={!draftOk || !draftChanged} className="h-11 rounded-xl bg-corisio-blue px-5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50">
                      Save rate
                    </button>
                  )}
                </div>
                {!draftOk && <p role="alert" className="mt-2 text-sm text-red-600">Enter a number from 0 to 100.</p>}
                {!canCommission && <p className="mt-3 text-sm text-neutral-500">Only a super admin can change commission rates.</p>}
              </div>
            </div>
          )}

          {tab === "history" &&
            (s.statusHistory.length === 0 ? (
              <p className="py-8 text-center text-sm text-neutral-500">No changes yet.</p>
            ) : (
              <ol className="relative ml-2 space-y-6 border-l border-neutral-200 pl-6">
                {s.statusHistory.map((h, i) => (
                  <li key={i} className="relative">
                    <span aria-hidden="true" className="absolute -left-[1.85rem] top-1.5 size-2.5 rounded-full border-2 border-white bg-corisio-blue ring-1 ring-neutral-200" />
                    <div className="flex flex-wrap items-center gap-2"><StatusBadge status={h.status} /><span className="text-xs text-neutral-500">{h.by} · {formatOrderDateTime(h.at)}</span></div>
                    {h.reason && <p className="mt-1.5 max-w-xl text-sm text-neutral-700">{h.reason}</p>}
                  </li>
                ))}
              </ol>
            ))}
        </div>
      </div>
    </div>
  );
}
