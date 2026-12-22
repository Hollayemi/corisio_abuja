"use client";

import { useId, useState, type ReactNode } from "react";
import AdminPageHeader from "@/app/components/admin/AdminPageHeader";
import { Pagination } from "@/app/components/admin/Pagination";
import { BankAccountDialog } from "@/app/components/admin/earnings/BankAccountDialog";
import { WithdrawDialog } from "@/app/components/admin/earnings/WithdrawDialog";
import { btn } from "@/app/components/admin/settings/store/fields";
import { formatDate } from "@/app/components/admin/verification/format";
import { useActiveStore } from "@/app/components/admin/verification/useActiveStore";
import { useDialog } from "@/app/components/dialog/DialogProvider";
import { formatNaira } from "@/app/utils/product";
import { getErrorMessage } from "@/redux/config/errors";
import { useGetPayoutSummaryQuery, useListEarningsQuery, useListPayoutsQuery } from "@/redux/slices/payoutsApi";
import type { EarningLine, EarningStatus, Payout, PayoutStatus, PayoutSummary } from "@/redux/types";

const money = "tabular-nums";

/* ------------------------------------------------------------------ */
/* Status words                                                        */
/* ------------------------------------------------------------------ */

const PAYOUT_STATUS: Record<PayoutStatus, { label: string; cls: string }> = {
  requested: { label: "Requested", cls: "bg-[#fdf0da] text-amber-800" },
  approved: { label: "Approved, sending", cls: "bg-corisio-100 text-corisio-blue" },
  paid: { label: "Paid", cls: "bg-emerald-50 text-emerald-700" },
  rejected: { label: "Rejected", cls: "bg-[#fbe9e9] text-red-700" },
  failed: { label: "Transfer failed", cls: "bg-[#fbe9e9] text-red-700" },
};

const EARNING_STATUS: Record<EarningStatus, { label: string; cls: string }> = {
  pending: { label: "Clearing", cls: "text-amber-800" },
  available: { label: "Available", cls: "text-emerald-700" },
  refunded: { label: "Refunded", cls: "text-neutral-500" },
};

function Pill({ label, cls }: { label: string; cls: string }) {
  return <span className={`inline-flex whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium ${cls}`}>{label}</span>;
}

/* ------------------------------------------------------------------ */
/* The statement panel                                                 */
/* ------------------------------------------------------------------ */

function StatementRow({ label, hint, value }: { label: string; hint?: string; value: number }) {
  return (
    <div className="flex items-baseline justify-between gap-6 border-b border-neutral-100 py-3.5 last:border-0">
      <dt>
        <span className="text-sm text-neutral-700">{label}</span>
        {hint && <span className="mt-0.5 block text-xs text-neutral-500">{hint}</span>}
      </dt>
      <dd className={`text-sm font-medium text-neutral-900 ${money}`}>{formatNaira(value)}</dd>
    </div>
  );
}

function Statement({ storeId, summary, isOwner }: { storeId: string; summary: PayoutSummary; isOwner: boolean }) {
  const { openDialog } = useDialog();
  const bank = summary.bankAccount;

  const openWithdraw = () =>
    openDialog(({ close }) => <WithdrawDialog storeId={storeId} summary={summary} close={close} />, {
      side: "center",
      width: "sm",
      title: "Withdraw earnings",
    });
  const openBank = () =>
    openDialog(({ close }) => <BankAccountDialog storeId={storeId} current={bank} close={close} />, {
      side: "center",
      width: "sm",
      title: bank ? "Change bank account" : "Add a bank account",
    });

  const blocked = !isOwner ? "Only the store owner can withdraw earnings." : summary.cannotWithdrawReason;

  return (
    <section aria-label="Earnings statement" className="overflow-hidden rounded-2xl bg-white">
      <div className="grid gap-8 p-6 sm:p-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-14">
        <div>
          <p className="text-sm text-neutral-500">Available to withdraw</p>
          <p className={`mt-2 text-5xl font-semibold tracking-tight text-neutral-900 ${money}`}>{formatNaira(summary.available)}</p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button type="button" onClick={openWithdraw} disabled={!summary.canWithdraw || !isOwner} className={btn.primary}>
              Withdraw
            </button>
            {summary.minWithdrawal ? (
              <span className="text-sm text-neutral-500">Minimum {formatNaira(summary.minWithdrawal)}</span>
            ) : null}
          </div>
          {blocked && !summary.canWithdraw && (
            <p className="mt-3 max-w-sm text-sm text-amber-800">{blocked}</p>
          )}
        </div>

        <dl>
          <StatementRow label="Clearing" hint="Paid orders that aren't delivered yet" value={summary.pendingClearing} />
          <StatementRow label="Withdrawals in review" hint="Requested, not paid out yet" value={summary.withdrawalInReview} />
          <StatementRow label="Withdrawn so far" value={summary.totalWithdrawn} />
          <StatementRow label="Corisio commission so far" hint="Already taken from the orders above" value={summary.totalCommission} />
        </dl>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-neutral-100 bg-neutral-50/70 px-6 py-4 sm:px-8">
        {bank ? (
          <p className="text-sm text-neutral-600">
            Paying out to <span className="font-medium text-neutral-900">{bank.accountName}</span>
            <span className="text-neutral-500">
              {" "}
              · {bank.bankName} ending {bank.accountLast4}
            </span>
          </p>
        ) : (
          <p className="text-sm text-neutral-600">Add the bank account where Corisio should send your money.</p>
        )}
        {isOwner && (
          <button type="button" onClick={openBank} className={btn.ghost}>
            {bank ? "Change account" : "Add bank account"}
          </button>
        )}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Tables                                                              */
/* ------------------------------------------------------------------ */

function TableShell({
  loading,
  error,
  empty,
  onRetry,
  children,
}: {
  loading: boolean;
  error?: unknown;
  empty: ReactNode | null;
  onRetry: () => void;
  children: ReactNode;
}) {
  if (loading) {
    return (
      <div role="status" aria-label="Loading" className="space-y-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-12 animate-pulse rounded-lg bg-neutral-100" />
        ))}
      </div>
    );
  }
  if (error) {
    return (
      <div role="alert" className="py-14 text-center">
        <p className="text-sm text-neutral-600">{getErrorMessage(error)}</p>
        <button type="button" onClick={onRetry} className={`${btn.secondary} mt-4`}>
          Try again
        </button>
      </div>
    );
  }
  if (empty) return <div className="py-14 text-center">{empty}</div>;
  return <div className="overflow-x-auto">{children}</div>;
}

const th = "pb-3 pr-4 text-xs font-normal text-neutral-500";

function EarningsTable({ storeId }: { storeId: string }) {
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const q = useListEarningsQuery({ storeId, page, perPage });
  const list = q.currentData?.data;

  return (
    <>
      <TableShell
        loading={!list && q.isFetching}
        error={q.isError ? q.error : undefined}
        onRetry={q.refetch}
        empty={
          list && list.items.length === 0 ? (
            <>
              <p className="text-sm font-medium text-neutral-900">No earnings yet</p>
              <p className="mx-auto mt-1 max-w-sm text-sm text-neutral-500">
                Paid orders show up here with Corisio&apos;s commission and what you keep.
              </p>
            </>
          ) : null
        }
      >
        <table className="w-full min-w-[680px] text-left">
          <caption className="sr-only">Earnings by order</caption>
          <thead>
            <tr>
              <th scope="col" className={th}>Order</th>
              <th scope="col" className={th}>Date</th>
              <th scope="col" className={`${th} text-right`}>Order total</th>
              <th scope="col" className={`${th} text-right`}>Commission</th>
              <th scope="col" className={`${th} text-right`}>You keep</th>
              <th scope="col" className={`${th} pl-4`}>Status</th>
            </tr>
          </thead>
          <tbody>
            {list?.items.map((e: EarningLine) => {
              const s = EARNING_STATUS[e.status];
              return (
                <tr key={e.orderId} className="border-t border-neutral-100 text-sm">
                  <td className="py-3.5 pr-4 font-medium text-neutral-900">{e.orderNumber}</td>
                  <td className="py-3.5 pr-4 text-neutral-600">{formatDate(e.date)}</td>
                  <td className={`py-3.5 pr-4 text-right text-neutral-900 ${money}`}>{formatNaira(e.orderTotal)}</td>
                  <td className={`py-3.5 pr-4 text-right text-neutral-600 ${money}`}>
                    {e.commission === null ? "-" : `${formatNaira(e.commission)}${e.commissionPercent !== null ? ` (${e.commissionPercent}%)` : ""}`}
                  </td>
                  <td className={`py-3.5 pr-4 text-right font-medium text-neutral-900 ${money}`}>
                    {e.net === null ? "-" : formatNaira(e.net)}
                  </td>
                  <td className={`py-3.5 pl-4 font-medium ${s.cls}`}>{s.label}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </TableShell>
      {list && list.total > 0 && (
        <Pagination page={list.page} perPage={list.perPage} total={list.total} onPageChange={setPage} onPerPageChange={(n) => { setPerPage(n); setPage(1); }} />
      )}
    </>
  );
}

function WithdrawalsTable({ storeId }: { storeId: string }) {
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const q = useListPayoutsQuery({ storeId, page, perPage });
  const list = q.currentData?.data;

  return (
    <>
      <TableShell
        loading={!list && q.isFetching}
        error={q.isError ? q.error : undefined}
        onRetry={q.refetch}
        empty={
          list && list.items.length === 0 ? (
            <>
              <p className="text-sm font-medium text-neutral-900">No withdrawals yet</p>
              <p className="mx-auto mt-1 max-w-sm text-sm text-neutral-500">When you withdraw, each request and its progress is listed here.</p>
            </>
          ) : null
        }
      >
        <table className="w-full min-w-[680px] text-left">
          <caption className="sr-only">Withdrawals</caption>
          <thead>
            <tr>
              <th scope="col" className={th}>Reference</th>
              <th scope="col" className={th}>Requested</th>
              <th scope="col" className={`${th} text-right`}>Amount</th>
              <th scope="col" className={`${th} pl-4`}>Paid to</th>
              <th scope="col" className={th}>Status</th>
            </tr>
          </thead>
          <tbody>
            {list?.items.map((p: Payout) => {
              const s = PAYOUT_STATUS[p.status];
              const note =
                p.status === "paid" && p.transferReference
                  ? `Transfer ref ${p.transferReference}`
                  : (p.status === "rejected" || p.status === "failed") && p.reason
                    ? p.reason
                    : null;
              return (
                <tr key={p.id} className="border-t border-neutral-100 align-top text-sm">
                  <td className="py-3.5 pr-4 font-medium text-neutral-900">{p.reference}</td>
                  <td className="py-3.5 pr-4 text-neutral-600">{formatDate(p.requestedAt)}</td>
                  <td className={`py-3.5 pr-4 text-right font-medium text-neutral-900 ${money}`}>{formatNaira(p.amount)}</td>
                  <td className="py-3.5 pl-4 pr-4 text-neutral-600">{p.bankLabel}</td>
                  <td className="py-3.5">
                    <Pill {...s} />
                    {note && <p className="mt-1.5 max-w-[14rem] text-xs leading-snug text-neutral-500">{note}</p>}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </TableShell>
      {list && list.total > 0 && (
        <Pagination page={list.page} perPage={list.perPage} total={list.total} onPageChange={setPage} onPerPageChange={(n) => { setPerPage(n); setPage(1); }} />
      )}
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export default function EarningsClient() {
  const { membership, memberships, setPickedId } = useActiveStore();
  const [tab, setTab] = useState<"earnings" | "withdrawals">("earnings");
  const tabsId = useId();
  const q = useGetPayoutSummaryQuery(membership?.storeId ?? "", { skip: !membership });
  const summary = q.currentData?.data;

  if (!membership) {
    return (
      <div className="space-y-6">
        <AdminPageHeader title="Earnings" description="Your sales, Corisio's commission and what you can withdraw." />
        <p className="rounded-2xl bg-white p-8 text-sm text-neutral-600">You don&apos;t have a store yet. Create one to start earning.</p>
      </div>
    );
  }

  const isOwner = membership.role?.toUpperCase() === "OWNER";

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Earnings"
        description="Your sales, Corisio's commission and what you can withdraw."
        actions={
          memberships.length > 1 ? (
            <select
              aria-label="Store"
              value={membership.storeId}
              onChange={(e) => setPickedId(e.target.value)}
              className="h-11 rounded-xl border border-neutral-200 bg-white px-4 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-corisio-blue/30"
            >
              {memberships.map((m) => (
                <option key={m.storeId} value={m.storeId}>{m.storeName}</option>
              ))}
            </select>
          ) : undefined
        }
      />

      {q.isError ? (
        <div role="alert" className="rounded-2xl bg-white p-10 text-center">
          <p className="text-sm text-neutral-600">{getErrorMessage(q.error)}</p>
          <button type="button" onClick={() => q.refetch()} className={`${btn.secondary} mt-4`}>Try again</button>
        </div>
      ) : !summary ? (
        <div role="status" aria-label="Loading" className="h-64 animate-pulse rounded-2xl bg-white" />
      ) : (
        <Statement storeId={membership.storeId} summary={summary} isOwner={isOwner} />
      )}

      <section className="rounded-2xl bg-white p-6 sm:p-8">
        <div role="tablist" aria-label="Earnings and withdrawals" className="mb-6 flex gap-6 border-b border-neutral-100">
          {([
            ["earnings", "Earnings by order"],
            ["withdrawals", "Withdrawals"],
          ] as const).map(([key, label]) => (
            <button
              key={key}
              role="tab"
              id={`${tabsId}-${key}`}
              aria-selected={tab === key}
              aria-controls={`${tabsId}-panel`}
              onClick={() => setTab(key)}
              className={`-mb-px border-b-2 pb-3 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-corisio-blue ${
                tab === key ? "border-corisio-blue text-corisio-blue" : "border-transparent text-neutral-500 hover:text-neutral-800"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <div role="tabpanel" id={`${tabsId}-panel`} aria-labelledby={`${tabsId}-${tab}`}>
          {tab === "earnings" ? <EarningsTable storeId={membership.storeId} /> : <WithdrawalsTable storeId={membership.storeId} />}
        </div>
      </section>
    </div>
  );
}
