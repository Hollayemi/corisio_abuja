"use client";

import AdminPageHeader from "@/app/components/admin/AdminPageHeader";
import { formatOrderDateTime } from "@/app/components/admin/orders/formatters";
import { DataCard, RowButton, SearchBar, StatusBadge, useCan, useListState, useReasonDialog, type Column } from "@/app/components/super-admin/kit";
import { formatNaira } from "@/app/utils/product";
import { PERMISSIONS } from "@/lib/auth/superAdmin";
import { notify } from "@/lib/notify";
import { useListSATransactionsQuery, useVerifySATransactionMutation } from "@/redux/slices/superAdminApi";
import type { SATransaction } from "@/redux/types";

export default function PaymentsClient({ initialStatus }: { initialStatus: string }) {
  const state = useListState(20, initialStatus);
  const query = useListSATransactionsQuery(state.params);
  const canVerify = useCan(PERMISSIONS.paymentsVerify);
  const [verify] = useVerifySATransactionMutation();
  const askReason = useReasonDialog();

  function recheck(t: SATransaction) {
    askReason({
      title: `Re-check ${t.reference}?`,
      description: "Corisio's server asks the payment provider for the real status. Nothing is changed by hand.",
      confirmLabel: "Verify with provider", destructive: false, reasonRequired: false,
      onConfirm: async () => {
        const res = await verify({ id: t.id }).unwrap();
        notify.success(`Provider says: ${res.data.status}`);
      },
    });
  }

  const columns: Column<SATransaction>[] = [
    { header: "Reference", cell: (t) => (<span className="font-medium">{t.reference}<span className="block text-xs font-normal text-neutral-500">{t.providerReference ? `${t.provider}: ${t.providerReference}` : t.provider}</span></span>) },
    { header: "Customer", cell: (t) => t.customerName },
    { header: "Order", cell: (t) => t.orderReference ?? "-" },
    { header: "Amount", cell: (t) => formatNaira(t.amount) },
    { header: "Date", cell: (t) => formatOrderDateTime(t.createdAt) },
    { header: "Status", cell: (t) => (<><StatusBadge status={t.status} /><span className="mt-1 block text-xs text-neutral-500">{t.verifiedAt ? `Verified ${formatOrderDateTime(t.verifiedAt)}` : "Not verified"}</span></>) },
    ...(canVerify ? [{ header: "Actions", cell: (t: SATransaction) => (t.status === "pending" || !t.verifiedAt ? <RowButton onClick={() => recheck(t)}>Verify</RowButton> : null) }] : []),
  ];

  return (
    <div className="space-y-6">
      <AdminPageHeader title="Payments" description="Customer payments. A payment is not Corisio revenue: commission, seller proceeds and refunds are tracked separately." />
      <SearchBar state={state} label="Search payments" placeholder="Search by reference, provider reference or customer..." statuses={["pending", "success", "failed", "refunded"]} />
      <DataCard query={query} columns={columns} state={state} emptyIcon="payments" emptyTitle="No payments yet" emptyHint="Payments from checkout will show up here." />
    </div>
  );
}
