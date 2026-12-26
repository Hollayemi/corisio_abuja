"use client";

import { useState } from "react";
import AdminPageHeader from "@/app/components/admin/AdminPageHeader";
import { formatOrderDateTime } from "@/app/components/admin/orders/formatters";
import { useDialog } from "@/app/components/dialog/DialogProvider";
import { DataCard, RowButton, SearchBar, StatusBadge, useCan, useListState, useReasonDialog, type Column } from "@/app/components/super-admin/kit";
import { formatNaira } from "@/app/utils/product";
import { PERMISSIONS } from "@/lib/auth/superAdmin";
import { notify } from "@/lib/notify";
import { getErrorMessage } from "@/redux/config/errors";
import {
  useApproveSADispatchPayoutMutation,
  useGetSADispatchPayoutQuery,
  useGetSADispatchPayoutSummaryQuery,
  useListSADispatchPayoutsQuery,
  useMarkSADispatchPayoutFailedMutation,
  useMarkSADispatchPayoutPaidMutation,
  useRejectSADispatchPayoutMutation,
  useApproveSAPayoutMutation,
  useGetSAPayoutQuery,
  useGetSAPayoutSummaryQuery,
  useListSAPayoutsQuery,
  useMarkSAPayoutFailedMutation,
  useMarkSAPayoutPaidMutation,
  useRejectSAPayoutMutation,
} from "@/redux/slices/superAdminApi";
import type { SAPayout } from "@/redux/types";

/** Store and dispatch-company withdrawals work the same way; only the endpoints differ. */
const SOURCES = {
  stores: {
    who: "store",
    useSummary: useGetSAPayoutSummaryQuery,
    useList: useListSAPayoutsQuery,
    useOne: useGetSAPayoutQuery,
    useApprove: useApproveSAPayoutMutation,
    useReject: useRejectSAPayoutMutation,
    usePaid: useMarkSAPayoutPaidMutation,
    useFailed: useMarkSAPayoutFailedMutation,
  },
  dispatch: {
    who: "dispatch company",
    useSummary: useGetSADispatchPayoutSummaryQuery,
    useList: useListSADispatchPayoutsQuery,
    useOne: useGetSADispatchPayoutQuery,
    useApprove: useApproveSADispatchPayoutMutation,
    useReject: useRejectSADispatchPayoutMutation,
    usePaid: useMarkSADispatchPayoutPaidMutation,
    useFailed: useMarkSADispatchPayoutFailedMutation,
  },
} as const;

type Source = keyof typeof SOURCES;

/* ------------------------------------------------------------------ */
/* Summary strip                                                       */
/* ------------------------------------------------------------------ */

function Figure({ label, count, amount, urgent }: { label: string; count?: number; amount?: number; urgent?: boolean }) {
  return (
    <div className="px-6 py-5 first:pl-0 last:pr-0">
      <dt className="text-xs text-neutral-500">{label}</dt>
      <dd className={`mt-1.5 text-2xl font-semibold tabular-nums ${urgent ? "text-corisio-blue" : "text-neutral-900"}`}>
        {amount === undefined ? <span className="inline-block h-7 w-28 animate-pulse rounded bg-neutral-100 align-middle" /> : formatNaira(amount)}
      </dd>
      <dd className="mt-0.5 text-xs text-neutral-500">{count === undefined ? "" : `${count} ${count === 1 ? "request" : "requests"}`}</dd>
    </div>
  );
}

function Summary({ source }: { source: Source }) {
  const q = SOURCES[source].useSummary();
  const s = q.currentData?.data;
  return (
    <dl className="grid divide-y divide-neutral-100 rounded-2xl border border-neutral-100 bg-white px-6 sm:grid-cols-3 sm:divide-x sm:divide-y-0" aria-label="Payout summary">
      <Figure label="Waiting for your review" count={s?.requested.count} amount={s?.requested.amount} urgent />
      <Figure label="Approved, waiting for transfer" count={s?.approved.count} amount={s?.approved.amount} />
      <Figure label="Paid in the last 30 days" count={s?.paidLast30Days.count} amount={s?.paidLast30Days.amount} />
    </dl>
  );
}

/* ------------------------------------------------------------------ */
/* "Mark as paid": shows exactly where to send the money               */
/* ------------------------------------------------------------------ */

function CopyButton({ value, label }: { value: string; label: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      aria-label={`Copy ${label}`}
      onClick={async () => {
        await navigator.clipboard.writeText(value);
        setDone(true);
        setTimeout(() => setDone(false), 1500);
      }}
      className="rounded px-2 py-1 text-xs font-semibold text-corisio-blue hover:bg-corisio-50 focus-visible:outline-2 focus-visible:outline-corisio-blue"
    >
      {done ? "Copied" : "Copy"}
    </button>
  );
}

function PayDialog({ id, source, close }: { id: string; source: Source; close: () => void }) {
  // The full account number is only sent when someone opens this dialog (and the server logs it).
  const q = SOURCES[source].useOne(id);
  const [markPaid, { isLoading }] = SOURCES[source].usePaid();
  const [ref, setRef] = useState("");
  const [error, setError] = useState("");
  const p = q.currentData?.data;
  const valid = ref.trim().length >= 4;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!valid || isLoading) return;
    try {
      await markPaid({ id, transferReference: ref.trim() }).unwrap();
      notify.success("Marked as paid", { message: "The account owner was told the money is on its way." });
      close();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  if (q.isError) return <p role="alert" className="p-6 text-sm text-red-600">{getErrorMessage(q.error)}</p>;
  if (!p) return <div role="status" aria-label="Loading" className="m-6 h-48 animate-pulse rounded-xl bg-neutral-100" />;

  return (
    <form onSubmit={submit} className="p-6">
      <h2 className="text-lg font-semibold text-neutral-900">Pay {p.storeName}</h2>
      <p className="mt-1 text-sm text-neutral-500">Send this transfer from your bank, then record its reference here.</p>

      <dl className="mt-5 divide-y divide-neutral-100 rounded-xl border border-neutral-200 text-sm">
        {([
          ["Amount", formatNaira(p.amount), String(p.amount)],
          ["Bank", p.bankName, null],
          ["Account name", p.accountName, p.accountName],
          ["Account number", p.accountNumber, p.accountNumber],
        ] as const).map(([k, v, copy]) => (
          <div key={k} className="flex items-center justify-between gap-3 px-4 py-3">
            <dt className="text-neutral-500">{k}</dt>
            <dd className="flex items-center gap-2 font-medium tabular-nums text-neutral-900">
              {v}
              {copy && <CopyButton value={copy} label={k.toLowerCase()} />}
            </dd>
          </div>
        ))}
      </dl>

      <label htmlFor="transfer-ref" className="mt-5 block text-sm font-medium text-neutral-900">Transfer reference</label>
      <input
        id="transfer-ref"
        value={ref}
        onChange={(e) => setRef(e.target.value)}
        placeholder="The reference from your bank"
        autoFocus
        className="mt-1.5 h-11 w-full rounded-xl border border-neutral-300 px-4 text-sm focus:border-corisio-blue focus:outline-none focus:ring-4 focus:ring-corisio-blue/10"
      />
      {error && <p role="alert" className="mt-3 text-sm text-red-600">{error}</p>}

      <div className="mt-6 flex justify-end gap-3">
        <button type="button" onClick={close} disabled={isLoading} className="h-10 rounded-lg border border-neutral-300 px-4 text-sm font-medium hover:bg-neutral-50">Cancel</button>
        <button type="submit" disabled={!valid || isLoading} className="h-10 rounded-lg bg-corisio-blue px-4 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-50">
          {isLoading ? "Saving..." : "Mark as paid"}
        </button>
      </div>
    </form>
  );
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

function PayoutList({ source, initialStatus }: { source: Source; initialStatus: string }) {
  const { who, useList, useApprove, useReject, useFailed } = SOURCES[source];
  const state = useListState(20, initialStatus);
  const query = useList(state.params);
  const canManage = useCan(PERMISSIONS.payoutsManage);
  const { openDialog } = useDialog();
  const askReason = useReasonDialog();
  const [approve] = useApprove();
  const [reject] = useReject();
  const [fail] = useFailed();

  const act = {
    approve: (p: SAPayout) =>
      askReason({
        title: `Approve ${formatNaira(p.amount)} for ${p.storeName}?`,
        description: `You've checked the ${who}'s balance and bank details. After this, someone makes the transfer and marks it paid.`,
        confirmLabel: "Approve payout", destructive: false, reasonRequired: false,
        onConfirm: async () => { await approve({ id: p.id }).unwrap(); notify.success("Payout approved"); },
      }),
    reject: (p: SAPayout) =>
      askReason({
        title: `Reject this payout?`,
        description: `The money goes back to the ${who}'s available balance and the owner is told why.`,
        confirmLabel: "Reject payout",
        onConfirm: async (reason) => { await reject({ id: p.id, reason }).unwrap(); notify.success("Payout rejected"); },
      }),
    fail: (p: SAPayout) =>
      askReason({
        title: "The transfer didn't go through?",
        description: `The money goes back to the ${who}'s available balance and the owner is told what happened.`,
        confirmLabel: "Mark as failed",
        onConfirm: async (reason) => { await fail({ id: p.id, reason }).unwrap(); notify.success("Payout marked as failed"); },
      }),
    pay: (p: SAPayout) =>
      openDialog(({ close }) => <PayDialog id={p.id} source={source} close={close} />, { side: "center", width: "sm", title: `Pay ${p.storeName}` }),
  };

  const columns: Column<SAPayout>[] = [
    { header: "Request", cell: (p) => (<span className="font-medium">{p.reference}<span className="block text-xs font-normal text-neutral-500">{formatOrderDateTime(p.requestedAt)}</span></span>) },
    { header: source === "stores" ? "Store" : "Company", cell: (p) => (<>{p.storeName}<span className="block text-xs text-neutral-500">{p.ownerName}</span></>) },
    { header: "Amount", cell: (p) => <span className="font-medium tabular-nums">{formatNaira(p.amount)}</span> },
    { header: "Pay to", cell: (p) => (<>{p.accountName}<span className="block text-xs tabular-nums text-neutral-500">{p.bankName} · {p.accountNumber}</span></>) },
    { header: "Status", cell: (p) => (
        <>
          <StatusBadge status={p.status} />
          {(p.reason || p.transferReference) && (
            <span className="mt-1 block max-w-[14rem] text-xs text-neutral-500">{p.status === "paid" ? `Ref ${p.transferReference}` : p.reason}</span>
          )}
        </>
      ) },
    ...(canManage ? [{ header: "Actions", cell: (p: SAPayout) => (
        <div className="flex flex-wrap gap-2">
          {p.status === "requested" && (<><RowButton tone="primary" onClick={() => act.approve(p)}>Approve</RowButton><RowButton tone="danger" onClick={() => act.reject(p)}>Reject</RowButton></>)}
          {p.status === "approved" && (<><RowButton tone="primary" onClick={() => act.pay(p)}>Mark as paid</RowButton><RowButton tone="danger" onClick={() => act.fail(p)}>Failed</RowButton></>)}
        </div>
      ) }] : []),
  ];

  return (
    <div className="space-y-6">
      <Summary source={source} />
      <SearchBar state={state} label="Search payouts" placeholder={source === "stores" ? "Search by reference, store or owner..." : "Search by reference..."} statuses={["requested", "approved", "paid", "rejected", "failed"]} />
      <DataCard query={query} columns={columns} state={state} emptyIcon="wallet" emptyTitle="No payout requests" emptyHint={`When the ${who} asks to withdraw, the requests show up here.`} />
    </div>
  );
}

export default function PayoutsClient({ initialStatus, initialSource }: { initialStatus: string; initialSource: Source }) {
  const [source, setSource] = useState<Source>(initialSource);
  return (
    <div className="space-y-6">
      <AdminPageHeader title="Payouts" description="Money stores and the dispatch company have asked to withdraw. Approve, pay by bank transfer, then record the reference." />
      <div role="tablist" aria-label="Whose payouts" className="flex gap-6 border-b border-neutral-200">
        {([["stores", "Stores"], ["dispatch", "Dispatch companies"]] as const).map(([key, label]) => (
          <button key={key} type="button" role="tab" aria-selected={source === key} onClick={() => setSource(key)}
            className={`-mb-px border-b-2 pb-3 text-sm font-medium ${source === key ? "border-corisio-blue text-corisio-blue" : "border-transparent text-neutral-500 hover:text-neutral-800"}`}>
            {label}
          </button>
        ))}
      </div>
      {/* Keyed, so switching tabs starts with fresh filters and its own endpoints */}
      <PayoutList key={source} source={source} initialStatus={initialStatus} />
    </div>
  );
}
