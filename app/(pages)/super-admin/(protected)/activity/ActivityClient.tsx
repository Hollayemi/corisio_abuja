"use client";

import AdminPageHeader from "@/app/components/admin/AdminPageHeader";
import { formatOrderDateTime } from "@/app/components/admin/orders/formatters";
import { DataCard, SearchBar, useListState, type Column } from "@/app/components/super-admin/kit";
import { useListSAActivityLogsQuery } from "@/redux/slices/superAdminApi";
import type { SAActivityLog } from "@/redux/types";

const columns: Column<SAActivityLog>[] = [
  { header: "When", cell: (l) => formatOrderDateTime(l.createdAt) },
  { header: "Who", cell: (l) => (<>{l.actor}<span className="block text-xs text-neutral-500">{l.actorRole ?? ""}</span></>) },
  { header: "Action", cell: (l) => (<span className="font-medium">{l.action}</span>) },
  { header: "Target", cell: (l) => l.target ?? "-" },
  { header: "Reason", cell: (l) => l.reason ?? "-" },
  { header: "Trace", cell: (l) => (<span className="text-xs text-neutral-500">{l.requestId ?? "-"}{l.ip ? ` · ${l.ip}` : ""}</span>) },
];

export default function ActivityClient() {
  const state = useListState(50);
  const query = useListSAActivityLogsQuery(state.params);
  return (
    <div className="space-y-6">
      <AdminPageHeader title="Activity Logs" description="Who did what, and why. Entries can't be edited." />
      <SearchBar state={state} label="Search activity" placeholder="Search by action, admin or target..." />
      <DataCard query={query} columns={columns} state={state} emptyIcon="activity" emptyTitle="No activity yet" emptyHint="Admin actions will be recorded here." />
    </div>
  );
}
