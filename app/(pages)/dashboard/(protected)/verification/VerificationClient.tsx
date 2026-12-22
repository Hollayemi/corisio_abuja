"use client";

import { useRef, useState } from "react";
import AdminIcon from "@/app/components/admin/layout/AdminIcon";
import AdminPageHeader from "@/app/components/admin/AdminPageHeader";
import { ConfirmDialog } from "@/app/components/admin/ConfirmDialog";
import { btn } from "@/app/components/admin/settings/store/fields";
import { useActiveStore } from "@/app/components/admin/verification/useActiveStore";
import {
  ACCEPTED_DOCUMENT_TYPES,
  documentFileError,
  formatDate,
  formatFileSize,
} from "@/app/components/admin/verification/format";
import { useDialog } from "@/app/components/dialog/DialogProvider";
import { notify } from "@/lib/notify";
import { getErrorMessage } from "@/redux/config/errors";
import {
  useGetStoreVerificationQuery,
  useRemoveVerificationDocumentMutation,
  useSubmitVerificationMutation,
  useUploadVerificationDocumentMutation,
} from "@/redux/slices/storeReviewApi";
import type { StoreVerification, VerificationDocument } from "@/redux/types";

/* ------------------------------------------------------------------ */
/* What the page says for each state                                   */
/* ------------------------------------------------------------------ */

function summaryFor(v: StoreVerification, requiredCount: number) {
  if (v.storeStatus === "suspended") {
    return {
      title: "Your store is suspended",
      body: v.statusReason ?? "Corisio paused your store. Your documents are on file.",
      tone: "danger" as const,
    };
  }
  if (v.storeStatus === "rejected") {
    return {
      title: "Your application wasn't approved",
      body: `${v.statusReason ?? "Corisio couldn't approve it yet."} Update the documents below and send them again.`,
      tone: "danger" as const,
    };
  }
  switch (v.verification) {
    case "approved":
      return {
        title: "Your store is verified",
        body: `Reviewed on ${formatDate(v.reviewedAt)}. Your documents are on file and can't be changed.`,
        tone: "good" as const,
      };
    case "in_review":
      return {
        title: "Your documents are with our review team",
        body: `Sent on ${formatDate(v.submittedAt)}. We'll email you when there's an update. Documents are locked while we review them.`,
        tone: "info" as const,
      };
    case "needs_info":
      return {
        title: "A few documents need changes",
        body: v.reviewNote ?? "Fix the documents marked below, then send them again.",
        tone: "warn" as const,
      };
    default:
      return {
        title: "Add your documents to get verified",
        body: `Corisio checks every store before it goes live. Upload the ${requiredCount} documents below, then send them for review.`,
        tone: "info" as const,
      };
  }
}

const TONE_MARK: Record<string, string> = {
  good: "bg-emerald-600",
  info: "bg-corisio-blue",
  warn: "bg-amber-500",
  danger: "bg-red-600",
};

/** What one document says about itself, given where the whole review is. */
function docLabel(d: VerificationDocument, v: StoreVerification) {
  if (d.status === "approved") return { text: "Approved", cls: "text-emerald-700" };
  if (d.status === "changes_requested") return { text: "Changes requested", cls: "text-red-700" };
  if (d.status === "uploaded") {
    return v.verification === "in_review"
      ? { text: "In review", cls: "text-corisio-blue" }
      : { text: "Uploaded", cls: "text-neutral-700" };
  }
  return { text: "Not uploaded", cls: "text-neutral-500" };
}

/* ------------------------------------------------------------------ */
/* One document                                                        */
/* ------------------------------------------------------------------ */

function DocumentRow({
  doc,
  storeId,
  verification,
  editable,
}: {
  doc: VerificationDocument;
  storeId: string;
  verification: StoreVerification;
  editable: boolean;
}) {
  const input = useRef<HTMLInputElement>(null);
  const { openDialog } = useDialog();
  const [upload, { isLoading: uploading }] = useUploadVerificationDocumentMutation();
  const [remove] = useRemoveVerificationDocumentMutation();
  const [error, setError] = useState("");
  const label = docLabel(doc, verification);
  const canChange = editable && doc.status !== "approved";

  async function onFile(file: File | undefined) {
    if (!file) return;
    const problem = documentFileError(file);
    if (problem) {
      setError(problem);
      return;
    }
    setError("");
    try {
      await upload({ storeId, type: doc.type, file }).unwrap();
      notify.success(`${doc.label} uploaded`);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      if (input.current) input.current.value = "";
    }
  }

  function confirmRemove() {
    openDialog(
      ({ close }) => (
        <ConfirmDialog
          title="Remove this document?"
          description={`"${doc.fileName}" will be deleted. You can upload another file afterwards.`}
          confirmLabel="Remove"
          close={close}
          onConfirm={async () => {
            try {
              await remove({ storeId, type: doc.type }).unwrap();
              notify.success("Document removed");
            } catch (err) {
              notify.error("Couldn't remove the document", { message: getErrorMessage(err) });
              throw err;
            }
          }}
        />
      ),
      { side: "center", width: "sm", title: "Remove document" },
    );
  }

  return (
    <li className="py-5 first:pt-0 last:pb-0">
      <div className="flex flex-wrap items-start gap-x-4 gap-y-3">
        <span
          aria-hidden="true"
          className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${
            doc.status === "approved" ? "bg-emerald-50 text-emerald-700" : "bg-neutral-100 text-neutral-500"
          }`}
        >
          <AdminIcon name={doc.status === "approved" ? "verification" : "document"} className="size-5" />
        </span>

        <div className="min-w-0 flex-1 basis-64">
          <p className="text-sm font-semibold text-neutral-900">
            {doc.label}
            {!doc.required && <span className="ml-2 text-xs font-normal text-neutral-500">Optional</span>}
          </p>
          <p className="mt-0.5 text-sm text-neutral-500">{doc.hint}</p>

          <p className="mt-2 text-sm">
            <span className={`font-medium ${label.cls}`}>{label.text}</span>
            {doc.fileName && (
              <span className="text-neutral-500">
                {" · "}
                {doc.fileName}
                {doc.sizeBytes ? `, ${formatFileSize(doc.sizeBytes)}` : ""}
                {doc.uploadedAt ? `, ${formatDate(doc.uploadedAt)}` : ""}
              </span>
            )}
          </p>

          {doc.status === "changes_requested" && doc.note && (
            <p role="note" className="mt-3 rounded-lg border border-red-200 bg-[#fdf1f1] px-3 py-2.5 text-sm text-red-800">
              <span className="font-semibold">What to fix: </span>
              {doc.note}
            </p>
          )}
          {error && (
            <p role="alert" className="mt-2 text-sm text-red-600">
              {error}
            </p>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-4 text-sm">
          {doc.url && (
            <a href={doc.url} target="_blank" rel="noopener noreferrer" className={btn.ghost}>
              View
            </a>
          )}
          {canChange && doc.status !== "missing" && (
            <button type="button" onClick={confirmRemove} className={btn.ghostDanger}>
              Remove
            </button>
          )}
          {canChange && (
            <>
              <input
                ref={input}
                type="file"
                hidden
                accept={ACCEPTED_DOCUMENT_TYPES.join(",")}
                onChange={(e) => onFile(e.target.files?.[0])}
                aria-label={`Choose a file for ${doc.label}`}
              />
              <button
                type="button"
                disabled={uploading}
                onClick={() => input.current?.click()}
                className={doc.status === "missing" ? btn.primary : btn.secondary}
              >
                <AdminIcon name="upload" className="size-4" />
                {uploading ? "Uploading..." : doc.status === "missing" ? "Upload" : "Replace"}
              </button>
            </>
          )}
        </div>
      </div>
    </li>
  );
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export default function VerificationClient() {
  const { membership, memberships, setPickedId } = useActiveStore();
  const q = useGetStoreVerificationQuery(membership?.storeId ?? "", { skip: !membership });
  const [submit, { isLoading: submitting }] = useSubmitVerificationMutation();
  const v = q.currentData?.data;

  if (!membership) {
    return (
      <div className="space-y-6">
        <AdminPageHeader title="Verification" description="Corisio checks every store before it goes live." />
        <p className="rounded-2xl bg-white p-8 text-sm text-neutral-600">
          You don&apos;t have a store yet. Create one first, then come back to verify it.
        </p>
      </div>
    );
  }

  const required = v?.documents.filter((d) => d.required) ?? [];
  const done = required.filter((d) => d.status === "uploaded" || d.status === "approved").length;
  const missing = required.length - done;
  const editable =
    !!v &&
    v.storeStatus !== "suspended" &&
    v.storeStatus !== "closed" &&
    (v.verification === "not_submitted" || v.verification === "needs_info" || v.storeStatus === "rejected");
  const resubmitting = v?.verification === "needs_info" || v?.storeStatus === "rejected";
  const summary = v ? summaryFor(v, required.length) : null;

  async function onSubmit() {
    if (!membership) return;
    try {
      await submit(membership.storeId).unwrap();
      notify.success("Sent for review", { message: "We'll email you when there's an update." });
    } catch (err) {
      notify.error("Couldn't send for review", { message: getErrorMessage(err) });
    }
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Verification"
        description="Corisio checks every store before it goes live."
        actions={
          memberships.length > 1 ? (
            <select
              aria-label="Store"
              value={membership.storeId}
              onChange={(e) => setPickedId(e.target.value)}
              className="h-11 rounded-xl border border-neutral-200 bg-white px-4 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-corisio-blue/30"
            >
              {memberships.map((m) => (
                <option key={m.storeId} value={m.storeId}>
                  {m.storeName}
                </option>
              ))}
            </select>
          ) : undefined
        }
      />

      {q.isError ? (
        <div role="alert" className="rounded-2xl bg-white p-10 text-center">
          <p className="text-sm text-neutral-600">{getErrorMessage(q.error)}</p>
          <button type="button" onClick={() => q.refetch()} className={`${btn.secondary} mt-4`}>
            Try again
          </button>
        </div>
      ) : !v || !summary ? (
        <div role="status" aria-label="Loading" className="space-y-4">
          <div className="h-40 animate-pulse rounded-2xl bg-white" />
          <div className="h-72 animate-pulse rounded-2xl bg-white" />
        </div>
      ) : (
        <>
          <section aria-label="Review status" className="flex overflow-hidden rounded-2xl bg-white">
            <span aria-hidden="true" className={`w-1.5 shrink-0 ${TONE_MARK[summary.tone]}`} />
            <div className="min-w-0 flex-1 p-6 sm:p-8">
              <h2 className="text-xl font-semibold tracking-tight text-neutral-900">{summary.title}</h2>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-neutral-600">{summary.body}</p>

              {required.length > 0 && v.verification !== "approved" && v.storeStatus !== "suspended" && (
                <div className="mt-6 max-w-sm">
                  <div className="flex gap-1.5" role="img" aria-label={`${done} of ${required.length} required documents uploaded`}>
                    {required.map((d) => (
                      <span
                        key={d.type}
                        className={`h-1.5 flex-1 rounded-full ${
                          d.status === "approved"
                            ? "bg-emerald-600"
                            : d.status === "uploaded"
                              ? "bg-corisio-blue"
                              : d.status === "changes_requested"
                                ? "bg-red-500"
                                : "bg-neutral-200"
                        }`}
                      />
                    ))}
                  </div>
                  <p className="mt-2 text-xs text-neutral-500">
                    {done} of {required.length} required documents uploaded
                  </p>
                </div>
              )}
            </div>
          </section>

          <section aria-label="Documents" className="rounded-2xl bg-white p-6 sm:p-8">
            <h2 className="text-base font-semibold text-neutral-900">Documents</h2>
            <p className="mt-1 text-sm text-neutral-500">PDF, JPG, PNG or WebP, up to 10 MB each. Make sure every page is readable.</p>
            <ul className="mt-6 divide-y divide-neutral-100">
              {v.documents.map((d) => (
                <DocumentRow key={d.type} doc={d} storeId={membership.storeId} verification={v} editable={editable} />
              ))}
            </ul>
          </section>

          {(editable || v.verification === "in_review") && (
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-white p-6 sm:px-8">
              <p className="text-sm text-neutral-600" aria-live="polite">
                {v.verification === "in_review"
                  ? "Sent for review. Nothing more to do right now."
                  : missing > 0
                    ? `${missing} required ${missing === 1 ? "document is" : "documents are"} still needed.`
                    : v.canSubmit
                      ? "Everything is uploaded. Send it when you're ready."
                      : "Replace the documents that need changes first."}
              </p>
              {editable && (
                <button
                  type="button"
                  onClick={onSubmit}
                  disabled={!v.canSubmit || submitting}
                  className={btn.primary}
                >
                  {submitting ? "Sending..." : resubmitting ? "Resubmit for review" : "Submit for review"}
                </button>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
