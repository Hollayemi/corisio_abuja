"use client";

import Link from "next/link";
import { useState } from "react";
import AdminPageHeader from "@/app/components/admin/AdminPageHeader";
import TrendChart from "@/app/components/super-admin/TrendChart";
import { formatNaira } from "@/app/utils/product";
import { SUPER_ADMIN_PATH } from "@/lib/auth/superAdmin";
import { getErrorMessage } from "@/redux/config/errors";
import { useGetSAOverviewQuery } from "@/redux/slices/superAdminApi";
import type { SAKpi, SAOverviewKpis, SAPeriod } from "@/redux/types";

const P = SUPER_ADMIN_PATH;

const PERIODS: { value: SAPeriod; label: string }[] = [
  { value: "today", label: "Today" },
  { value: "7d", label: "Last 7 days" },
  { value: "30d", label: "Last 30 days" },
  { value: "90d", label: "Last 90 days" },
  { value: "year", label: "This year" },
  { value: "custom", label: "Custom range" },
];

type KpiDef = { key: keyof SAOverviewKpis; label: string; href: string; money?: boolean; note?: string };

/** Every financial metric says exactly what it is. GMV and payments are NOT Corisio revenue. */
const KPIS: KpiDef[] = [
  { key: "totalUsers", label: "Registered users", href: `${P}/users` },
  { key: "totalStoreOwners", label: "Store owners", href: `${P}/store-owners` },
  { key: "activeStores", label: "Active stores", href: `${P}/stores?status=approved` },
  { key: "listedProducts", label: "Listed products", href: `${P}/products?status=published` },
  { key: "totalOrders", label: "Orders", href: `${P}/orders` },
  { key: "gmv", label: "GMV", href: `${P}/orders`, money: true, note: "Total value customers ordered. Not Corisio revenue." },
  { key: "successfulPaymentVolume", label: "Successful payments", href: `${P}/payments?status=success`, money: true, note: "Confirmed customer payments. Not Corisio revenue." },
  { key: "platformCommission", label: "Platform commission", href: `${P}/payments`, money: true, note: "Corisio's earnings from commission." },
  { key: "pendingOrders", label: "Pending orders", href: `${P}/orders?status=pending` },
  { key: "pendingStoreApplications", label: "Pending store applications", href: `${P}/stores?status=pending` },
  { key: "pendingPayouts", label: "Pending payouts", href: `${P}/payouts?status=requested` },
  { key: "openTickets", label: "Open support tickets", href: P },
];

function change(kpi: SAKpi) {
  if (kpi.previous === null) return null;
  if (kpi.previous === 0) return kpi.value === 0 ? { text: "0%", up: true } : { text: "New", up: true };
  const pct = ((kpi.value - kpi.previous) / kpi.previous) * 100;
  return { text: `${pct >= 0 ? "+" : ""}${pct.toFixed(1)}%`, up: pct >= 0 };
}

const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

function KpiCard({ def, kpi, loading, comparison }: { def: KpiDef; kpi: SAKpi | null | undefined; loading: boolean; comparison?: string }) {
  const body = loading ? (
    <div className="space-y-2" role="status" aria-label="Loading">
      <div className="h-7 w-20 animate-pulse rounded bg-neutral-100" />
      <div className="h-3 w-28 animate-pulse rounded bg-neutral-100" />
    </div>
  ) : kpi === null ? (
    <>
      <p className="text-lg font-semibold text-neutral-400">Not available yet</p>
      <p className="mt-1 text-sm text-neutral-500">{def.label}</p>
    </>
  ) : kpi ? (
    (() => {
      const c = change(kpi);
      return (
        <>
          <p className="text-2xl font-bold tracking-tight text-neutral-900">
            {def.money ? formatNaira(kpi.value) : kpi.value.toLocaleString("en-NG")}
          </p>
          <p className="mt-1 text-sm text-neutral-500">{def.label}</p>
          {c ? (
            <p className={`mt-2 text-xs font-medium ${c.up ? "text-emerald-700" : "text-red-700"}`}>
              <span aria-hidden="true">{c.up ? "↑" : "↓"} </span>
              {c.text} <span className="font-normal text-neutral-500">vs {comparison}</span>
            </p>
          ) : (
            <p className="mt-2 text-xs text-neutral-500">No comparison available</p>
          )}
          {def.note && <p className="mt-1 text-xs text-neutral-400">{def.note}</p>}
        </>
      );
    })()
  ) : null;

  const clickable = kpi !== null;
  return clickable ? (
    <Link
      href={def.href}
      className="block rounded-2xl border border-neutral-100 bg-white p-5 transition hover:border-corisio-blue/40 focus-visible:outline-2 focus-visible:outline-corisio-blue"
    >
      {body}
    </Link>
  ) : (
    <div className="rounded-2xl border border-neutral-100 bg-white p-5">{body}</div>
  );
}

export default function OverviewClient() {
  const [period, setPeriod] = useState<SAPeriod>("30d");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  const customReady = period !== "custom" || (!!from && !!to && from <= to);
  const q = useGetSAOverviewQuery(
    { period, from: period === "custom" ? from : undefined, to: period === "custom" ? to : undefined },
    { skip: !customReady },
  );

  const data = q.currentData?.data;
  const loading = customReady && q.currentData === undefined && q.isFetching;
  const comparison = data ? `${fmtDate(data.comparison.from)} – ${fmtDate(data.comparison.to)}` : "previous period";

  const queues = data?.queues;
  const queueLinks: { label: string; count: number | null | undefined; href: string }[] = [
    { label: "Store approvals", count: queues?.pendingStoreApprovals, href: `${P}/stores?status=pending` },
    { label: "Products awaiting moderation", count: queues?.productsAwaitingModeration, href: `${P}/products?status=pending` },
    { label: "Recent failed payments", count: queues?.failedPayments, href: `${P}/payments?status=failed` },
    { label: "Pending payouts", count: queues?.pendingPayouts, href: `${P}/payouts?status=requested` },
    { label: "Refund requests", count: queues?.refundRequests, href: P },
    { label: "Open disputes", count: queues?.openDisputes, href: P },
    { label: "Priority support tickets", count: queues?.priorityTickets, href: P },
  ];

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Overview"
        description="How the marketplace is performing and what needs attention."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Time period"
              value={period}
              onChange={(e) => setPeriod(e.target.value as SAPeriod)}
              className="h-11 rounded-xl border border-neutral-200 bg-white px-4 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-corisio-blue/30"
            >
              {PERIODS.map((p) => (
                <option key={p.value} value={p.value}>{p.label}</option>
              ))}
            </select>
            {period === "custom" && (
              <>
                <input type="date" aria-label="From date" value={from} max={to || undefined} onChange={(e) => setFrom(e.target.value)} className="h-11 rounded-xl border border-neutral-200 px-3 text-sm" />
                <input type="date" aria-label="To date" value={to} min={from || undefined} onChange={(e) => setTo(e.target.value)} className="h-11 rounded-xl border border-neutral-200 px-3 text-sm" />
              </>
            )}
          </div>
        }
      />

      {!customReady && (
        <p className="rounded-xl bg-amber-50 p-4 text-sm text-amber-800">Pick a start and end date (start on or before end) to load this range.</p>
      )}

      {q.isError ? (
        <div role="alert" className="flex flex-col items-center gap-3 rounded-2xl border border-neutral-100 bg-white py-16 text-center">
          <p className="text-sm text-neutral-600">{getErrorMessage(q.error)}</p>
          <button type="button" onClick={() => q.refetch()} className="rounded-lg border border-neutral-300 px-4 py-2 text-sm font-medium hover:bg-neutral-50">
            Try again
          </button>
        </div>
      ) : (
        customReady && (
          <>
            {data && (
              <p className="text-xs text-neutral-500">
                Showing {fmtDate(data.period.from)} – {fmtDate(data.period.to)}. Compared with {comparison}.
              </p>
            )}

            <section aria-label="Key metrics" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {KPIS.map((def) => (
                <KpiCard key={def.key} def={def} kpi={data?.kpis[def.key]} loading={loading} comparison={comparison} />
              ))}
            </section>

            <section aria-label="Trends" className="grid gap-4 xl:grid-cols-2">
              <TrendChart title="GMV and successful payments (₦)" data={data?.trend ?? []} format={formatNaira}
                series={[{ key: "gmv", label: "GMV", color: "#2d3a8c" }, { key: "paymentVolume", label: "Payments", color: "#0f9d6b", dashed: true }]} />
              <TrendChart title="Platform commission (₦)" data={data?.trend ?? []} format={formatNaira}
                series={[{ key: "commission", label: "Commission", color: "#c2410c" }]} />
              <TrendChart title="Orders" data={data?.trend ?? []} series={[{ key: "orders", label: "Orders", color: "#2d3a8c" }]} />
              <TrendChart title="New registrations" data={data?.trend ?? []}
                series={[{ key: "newUsers", label: "Customers", color: "#2d3a8c" }, { key: "newStoreOwners", label: "Store owners", color: "#c2410c", dashed: true }]} />
              <TrendChart title="Store approvals" data={data?.trend ?? []} series={[{ key: "storesApproved", label: "Approved", color: "#0f9d6b" }]} />
              <TrendChart title="Product listings" data={data?.trend ?? []} series={[{ key: "productsListed", label: "Listed", color: "#2d3a8c" }]} />
            </section>

            <div className="grid gap-4 xl:grid-cols-[1fr_1.4fr]">
              <section aria-label="Needs attention" className="rounded-2xl border border-neutral-100 bg-white p-5">
                <h2 className="text-sm font-semibold text-neutral-900">Needs attention</h2>
                <ul className="mt-3 divide-y divide-neutral-100">
                  {queueLinks.map((item) => (
                    <li key={item.label} className="flex items-center justify-between py-3 text-sm">
                      {item.count === null ? (
                        <>
                          <span className="text-neutral-400">{item.label}</span>
                          <span className="text-xs text-neutral-400">Not available yet</span>
                        </>
                      ) : (
                        <>
                          <Link href={item.href} className="text-neutral-900 hover:text-corisio-blue focus-visible:outline-2 focus-visible:outline-corisio-blue">{item.label}</Link>
                          <span className="rounded-full bg-neutral-100 px-2.5 py-0.5 text-xs font-medium text-neutral-700">
                            {loading || item.count === undefined ? "…" : item.count}
                          </span>
                        </>
                      )}
                    </li>
                  ))}
                </ul>
              </section>

              <section aria-label="Recent activity" className="rounded-2xl border border-neutral-100 bg-white p-5">
                <h2 className="text-sm font-semibold text-neutral-900">Recent activity</h2>
                {loading ? (
                  <div className="mt-3 space-y-3">{Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-10 animate-pulse rounded-lg bg-neutral-100" />)}</div>
                ) : !data || data.recentActivity.length === 0 ? (
                  <p className="py-10 text-center text-sm text-neutral-500">No activity in this period.</p>
                ) : (
                  <ul className="mt-3 divide-y divide-neutral-100">
                    {data.recentActivity.map((ev) => (
                      <li key={ev.id} className="flex items-start justify-between gap-4 py-3 text-sm">
                        <div className="min-w-0">
                          {ev.href ? (
                            <Link href={ev.href} className="text-neutral-900 hover:text-corisio-blue">{ev.description}</Link>
                          ) : (
                            <p className="text-neutral-900">{ev.description}</p>
                          )}
                          <p className="text-xs text-neutral-500">by {ev.actor}</p>
                        </div>
                        <time dateTime={ev.createdAt} className="shrink-0 text-xs text-neutral-500">
                          {new Date(ev.createdAt).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                        </time>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </div>
          </>
        )
      )}
    </div>
  );
}
