"use client";

import AdminPageHeader from "@/app/components/admin/AdminPageHeader";
import { formatOrderDateTime } from "@/app/components/admin/orders/formatters";
import { DataCard, RowButton, SearchBar, StatusBadge, useCan, useListState, useReasonDialog, type Column } from "@/app/components/super-admin/kit";
import { formatNaira } from "@/app/utils/product";
import { PERMISSIONS } from "@/lib/auth/superAdmin";
import { notify } from "@/lib/notify";
import { useApproveSARefundMutation, useListSARefundsQuery, useRejectSARefundMutation } from "@/redux/slices/superAdminApi";
import type { SARefund } from "@/redux/types";

export default function RefundsClient() {
  const state = useListState(20, "requested");
  // The refunds list filters by status only.
  const query = useListSARefundsQuery({ status: state.params.status, page: state.page, perPage: state.perPage });
  const canManage = useCan(PERMISSIONS.refundsManage);
  const askReason = useReasonDialog();
  const [approve] = useApproveSARefundMutation();
  const [reject] = useRejectSARefundMutation();

  const act = {
    approve: (r: SARefund) =>
      askReason({
        title: `Send ${formatNaira(r.amount)} back to ${r.customerName}?`,
        description: "Paystack returns the money to the customer's card or bank. This can't be undone.",
        confirmLabel: "Send refund", destructive: false, reasonRequired: false,
        onConfirm: async () => {
          const { data } = await approve({ id: r.id }).unwrap();
          if (data.status === "failed") notify.error("Paystack refused the refund", { message: data.failureReason ?? undefined });
          else if (data.status === "processing" && data.failureReason) notify.error("Refund not confirmed yet", { message: data.failureReason });
          else notify.success("Refund sent");
        },
      }),
    reject: (r: SARefund) =>
      askReason({
        title: "Reject this refund?",
        description: "Use this only if no money is owed, for example it was already returned by hand.",
        confirmLabel: "Reject refund",
        onConfirm: async (reason) => { await reject({ id: r.id, reason }).unwrap(); notify.success("Refund rejected"); },
      }),
  };

  const columns: Column<SARefund>[] = [
    { header: "Order", cell: (r) => (<span className="font-medium">{r.orderReference}<span className="block text-xs font-normal text-neutral-500">{formatOrderDateTime(r.createdAt)}</span></span>) },
    { header: "Customer", cell: (r) => (<>{r.customerName}<span className="block text-xs text-neutral-500">{r.storeName}</span></>) },
    { header: "Amount", cell: (r) => <span className="font-medium tabular-nums">{formatNaira(r.amount)}</span> },
    { header: "Why", cell: (r) => <span className="block max-w-[18rem] text-xs text-neutral-600">{r.reason}</span> },
    { header: "Status", cell: (r) => (
        <>
          <StatusBadge status={r.status} />
          {(r.failureReason || r.note) && <span className="mt-1 block max-w-[14rem] text-xs text-neutral-500">{r.failureReason ?? r.note}</span>}
        </>
      ) },
    ...(canManage ? [{ header: "Actions", cell: (r: SARefund) => (
        <div className="flex flex-wrap gap-2">
          {r.status === "processing" && r.failureReason && <RowButton tone="primary" onClick={() => act.approve(r)}>Retry</RowButton>}
          {(r.status === "requested" || r.status === "failed") && (
            <><RowButton tone="primary" onClick={() => act.approve(r)}>Approve</RowButton><RowButton tone="danger" onClick={() => act.reject(r)}>Reject</RowButton></>
          )}
        </div>
      ) }] : []),
  ];

  return (
    <div className="space-y-6">
      <AdminPageHeader title="Refunds" description="Money owed back to customers for cancelled or late-paid orders." />
      <SearchBar state={state} label="Refunds" placeholder="Filter by status" statuses={["requested", "processing", "processed", "failed", "rejected"]} />
      <DataCard query={query} columns={columns} state={state} emptyIcon="payments" emptyTitle="No refunds here" emptyHint="Cancelled paid orders show up for approval." />
    </div>
  );
}
