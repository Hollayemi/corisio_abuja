"use client";

import Link from "next/link";
import { useListProductsQuery } from "@/redux/slices/inventoryApi";
import { useStockActions } from "./useStockActions";

const button = "h-9 rounded-lg border border-amber-300 bg-white px-3 text-xs font-medium text-neutral-900 hover:bg-amber-100";

/** Sold-out products waiting for the store to decide. Shows nothing when there are none. */
export function SoldOutPanel({ linkToInventory = false }: { linkToInventory?: boolean }) {
  const { data } = useListProductsQuery(
    { status: "UNCONFIRMED", perPage: 5 },
    { pollingInterval: 60_000, skipPollingIfUnfocused: true },
  );
  const actions = useStockActions();
  const list = data?.data;
  if (!list?.total) return null;

  return (
    <section role="status" className="rounded-2xl border border-amber-200 bg-amber-50 p-5 sm:p-6">
      <h2 className="text-sm font-semibold text-neutral-900">
        {list.total} {list.total === 1 ? "product has" : "products have"} sold out
      </h2>
      <p className="mt-1 text-sm text-neutral-600">
        Shoppers can&apos;t see them until you decide: add stock, hide them, or keep them listed as sold out.
      </p>
      <ul className="mt-4 divide-y divide-amber-200">
        {list.items.map((p) => (
          <li key={p.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
            <p className="text-sm font-medium text-neutral-900">
              {p.name} <span className="font-normal text-neutral-500">{p.sku}</span>
            </p>
            <div className="flex flex-wrap gap-2">
              <button type="button" className={button} onClick={() => actions.restock(p)}>
                Restock
              </button>
              <button type="button" className={button} onClick={() => void actions.hide(p)}>
                Hide
              </button>
              <button type="button" className={button} onClick={() => void actions.keepListed(p)}>
                Keep listed as sold out
              </button>
            </div>
          </li>
        ))}
      </ul>
      {linkToInventory && (
        <Link href="/dashboard/inventory" className="mt-2 inline-block text-sm font-medium text-corisio-blue hover:underline">
          Open inventory
        </Link>
      )}
    </section>
  );
}
