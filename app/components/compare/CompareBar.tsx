"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { clearCompare, toggleCompare, useCompare } from "@/lib/compare";

/** Follows the shopper around the shop once they've picked something to compare. */
export default function CompareBar() {
  const items = useCompare();
  const pathname = usePathname();
  if (!items.length || pathname === "/compare") return null;

  return (
    <aside
      aria-label="Products to compare"
      className="sticky bottom-0 z-30 border-t border-neutral-200 bg-white px-4 py-3 shadow-[0_-4px_16px_rgba(0,0,0,0.06)]"
    >
      <div className="mx-auto flex max-w-[1240px] flex-wrap items-center gap-3">
        <ul className="flex min-w-0 flex-1 flex-wrap gap-2">
          {items.map((i) => (
            <li key={i.slug} className="flex items-center gap-2 rounded-lg bg-neutral-100 py-1.5 pl-3 pr-2 text-xs text-neutral-800">
              <span className="max-w-32 truncate">{i.name}</span>
              <button type="button" onClick={() => toggleCompare(i)} aria-label={`Remove ${i.name}`} className="text-neutral-500 hover:text-neutral-900">
                ✕
              </button>
            </li>
          ))}
        </ul>
        <button type="button" onClick={clearCompare} className="text-xs text-neutral-500 hover:text-neutral-900">
          Clear
        </button>
        {items.length > 1 ? (
          <Link href="/compare" className="rounded-lg bg-corisio-blue px-4 py-2 text-sm font-medium text-white hover:brightness-110">
            Compare ({items.length})
          </Link>
        ) : (
          <span className="text-xs text-neutral-500">Pick one more to compare</span>
        )}
      </div>
    </aside>
  );
}
