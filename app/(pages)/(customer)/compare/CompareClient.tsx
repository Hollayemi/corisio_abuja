"use client";

import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { formatNaira, getDisplayPrice, toCartAddDetail } from "@/app/utils/product";
import { useIsInCart } from "@/redux/hooks";
import { MAX_COMPARE, toggleCompare, useCompare, type CompareItem } from "@/lib/compare";
import { useGetStorefrontProductQuery } from "@/redux/slices/catalogApi";
import type { StorefrontProduct } from "@/redux/types";

/** What a kilo costs, which is how different pack sizes can be compared. */
function pricePerKg(p: StorefrontProduct, price: number) {
  const unit = p.unitType.toLowerCase();
  if (unit === "kg") return price;
  if (unit === "g") return price * 1000;
  return p.weight && p.weight > 0 ? price / p.weight : null;
}

function useProduct(item: CompareItem | undefined) {
  const query = useGetStorefrontProductQuery(item?.slug ?? "", { skip: !item });
  return item ? { item, product: query.currentData?.data, failed: query.isError } : null;
}

function AddButton({ product }: { product: StorefrontProduct }) {
  const added = useIsInCart(product.id);
  const style = "inline-block rounded-lg bg-corisio-blue px-4 py-2 text-sm font-medium text-white hover:brightness-110 disabled:bg-neutral-300";
  // A size has to be chosen first, which the product page does
  if (product.variants?.length) {
    return (
      <Link href={`/product/${product.slug}`} className={style}>
        Choose options
      </Link>
    );
  }
  return (
    <button
      type="button"
      disabled={product.stock <= 0}
      onClick={() => window.dispatchEvent(new CustomEvent("cart:add", { detail: toCartAddDetail(product) }))}
      className={style}
    >
      {product.stock <= 0 ? "Out of stock" : added ? "Added" : "Add to cart"}
    </button>
  );
}

export default function CompareClient() {
  const items = useCompare();
  // A fixed number of hooks: there are never more than MAX_COMPARE items
  const columns = [useProduct(items[0]), useProduct(items[1]), useProduct(items[2]), useProduct(items[3])]
    .slice(0, MAX_COMPARE)
    .filter((c) => c !== null);

  if (!columns.length) {
    return (
      <div className="mx-auto max-w-[640px] px-4 py-24 text-center">
        <h1 className="text-2xl font-semibold text-neutral-800">Nothing to compare yet</h1>
        <p className="mt-3 text-sm text-neutral-500">
          Press &ldquo;+ Compare&rdquo; on up to {MAX_COMPARE} products to see them side by side.
        </p>
        <Link href="/shop" className="mt-6 inline-block rounded-lg bg-corisio-blue px-5 py-3 text-sm font-medium text-white">
          Browse the shop
        </Link>
      </div>
    );
  }

  const perKg = columns.map((c) => (c.product ? pricePerKg(c.product, getDisplayPrice(c.product).price) : null));
  const known = perKg.filter((n) => n !== null);
  const bestPerKg = known.length > 1 ? Math.min(...known) : null;

  const rows: { label: string; cell: (p: StorefrontProduct, i: number) => ReactNode }[] = [
    {
      label: "Price",
      cell: (p) => {
        const { price, wasPrice } = getDisplayPrice(p);
        return (
          <>
            <span className="font-bold text-neutral-900">{formatNaira(price)}</span>
            <span className="text-neutral-500"> / {p.unitType}</span>
            {wasPrice ? <del className="ml-2 text-xs text-neutral-400">{formatNaira(wasPrice)}</del> : null}
          </>
        );
      },
    },
    {
      label: "Price per kg",
      cell: (_p, i) => {
        const value = perKg[i];
        if (value === null) return <span className="text-neutral-400">Weight not given</span>;
        return (
          <>
            {formatNaira(Math.round(value))}
            {value === bestPerKg && (
              <span className="ml-2 rounded-full bg-corisio-blue/10 px-2 py-0.5 text-xs font-semibold text-corisio-blue">
                Lowest
              </span>
            )}
          </>
        );
      },
    },
    {
      label: "Store",
      cell: (p) => (
        <Link href={`/store/${p.store.slug}`} className="text-corisio-blue hover:underline">
          {p.store.name}
        </Link>
      ),
    },
    { label: "Category", cell: (p) => p.category.name },
    {
      label: "Availability",
      cell: (p) => (p.stock > 0 ? "In stock" : <span className="text-red-600">Out of stock</span>),
    },
    { label: "Weight", cell: (p) => (p.weight ? `${p.weight}kg` : "—") },
    { label: "Description", cell: (p) => p.shortDescription || p.description || "—" },
    { label: "Tags", cell: (p) => (p.tags?.length ? p.tags.join(", ") : "—") },
  ];

  return (
    <div className="mx-auto w-full max-w-[1240px] px-4 py-10 sm:px-6">
      <h1 className="text-2xl font-semibold text-neutral-800">Compare products</h1>
      <div className="mt-6 overflow-x-auto">
        <table className="w-full table-fixed border-collapse text-left text-sm" style={{ minWidth: 96 + columns.length * 130 }}>
          <thead>
            <tr>
              <td className="w-24 sm:w-36" />
              {columns.map(({ item, product, failed }) => (
                <th key={item.slug} scope="col" className="p-2 align-top font-normal sm:p-3">
                  <Link href={`/product/${item.slug}`} className="block">
                    <span className="relative block aspect-square overflow-hidden rounded-xl bg-neutral-50">
                      {(product?.images[0] ?? item.image) && (
                        <Image src={(product?.images[0] ?? item.image)!} alt="" fill sizes="220px" className="object-contain p-2" />
                      )}
                    </span>
                    <span className="mt-2 block font-semibold text-neutral-900">{item.name}</span>
                  </Link>
                  <button type="button" onClick={() => toggleCompare(item)} className="mt-1 text-xs text-neutral-500 hover:text-red-600">
                    Remove
                  </button>
                  {failed && <p className="mt-2 text-xs text-red-600">No longer available</p>}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.label} className="border-t border-neutral-100">
                <th scope="row" className="py-3 pr-3 align-top font-medium text-neutral-500">
                  {row.label}
                </th>
                {columns.map(({ item, product, failed }, i) => (
                  <td key={item.slug} className="break-words p-2 align-top text-neutral-700 sm:p-3">
                    {product ? row.cell(product, i) : failed ? "—" : <span className="block h-4 w-20 animate-pulse rounded bg-neutral-100" />}
                  </td>
                ))}
              </tr>
            ))}
            <tr className="border-t border-neutral-100">
              <td />
              {columns.map(({ item, product }) => (
                <td key={item.slug} className="p-2 align-top sm:p-3">
                  {product && <AddButton product={product} />}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
