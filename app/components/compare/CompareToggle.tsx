"use client";

import { toggleCompare, useCompare } from "@/lib/compare";
import type { StorefrontProduct } from "@/redux/types";

export default function CompareToggle({ product, className = "" }: { product: StorefrontProduct; className?: string }) {
  const chosen = useCompare().some((i) => i.slug === product.slug);
  return (
    <button
      type="button"
      aria-pressed={chosen}
      aria-label={chosen ? `Remove ${product.name} from comparison` : `Compare ${product.name}`}
      onClick={() => toggleCompare({ slug: product.slug, name: product.name, image: product.images[0] })}
      className={`text-xs font-medium text-corisio-blue underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-corisio-blue ${className}`}
    >
      {chosen ? "✓ Comparing" : "+ Compare"}
    </button>
  );
}
