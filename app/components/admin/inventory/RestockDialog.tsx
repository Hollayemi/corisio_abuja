"use client";

import { useState } from "react";
import { notify } from "@/lib/notify";
import { getErrorMessage } from "@/redux/config/errors";
import { useRestockProductMutation } from "@/redux/slices/inventoryApi";
import type { Product } from "@/redux/types";
import { TextField } from "./fields";

export function RestockDialog({ product, close }: { product: Product; close: () => void }) {
  const [quantity, setQuantity] = useState("");
  const [error, setError] = useState("");
  const [restock, { isLoading }] = useRestockProductMutation();
  const amount = Number(quantity);
  const valid = Number.isInteger(amount) && amount > 0;

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!valid) return;
    setError("");
    try {
      await restock({ id: product.id, quantity: amount }).unwrap();
      notify.success("Stock updated", { message: `${amount} added to "${product.name}".` });
      close();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  return (
    <form onSubmit={save} className="space-y-4 p-6">
      <div>
        <h2 className="text-base font-semibold text-neutral-900">Restock {product.name}</h2>
        <p className="mt-1 text-sm text-neutral-500">
          In stock now: {product.stock} {product.unitType}
        </p>
      </div>
      <TextField label="Quantity to add" type="number" min={1} value={quantity} onChange={setQuantity} required />
      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}
      <div className="flex justify-end gap-3">
        <button
          type="button"
          onClick={close}
          className="h-10 rounded-lg border border-neutral-300 px-4 text-sm font-medium text-neutral-900 hover:bg-neutral-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={!valid || isLoading}
          className="h-10 rounded-lg bg-corisio-blue px-4 text-sm font-medium text-white hover:brightness-110 disabled:opacity-60"
        >
          {isLoading ? "Saving..." : "Add stock"}
        </button>
      </div>
    </form>
  );
}
