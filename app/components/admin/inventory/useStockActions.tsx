"use client";

import { useDialog } from "@/app/components/dialog/DialogProvider";
import { notify } from "@/lib/notify";
import { getErrorMessage } from "@/redux/config/errors";
import { useUpdateProductMutation } from "@/redux/slices/inventoryApi";
import type { Product } from "@/redux/types";
import { RestockDialog } from "./RestockDialog";

/** What a store can do with a product, whether from the table or the sold-out panel. */
export function useStockActions() {
  const { openDialog } = useDialog();
  const [updateProduct] = useUpdateProductMutation();

  async function setStatus(product: Product, status: "ACTIVE" | "INACTIVE", done: string) {
    try {
      await updateProduct({ id: product.id, status }).unwrap();
      notify.success(done);
    } catch (err) {
      notify.error("Couldn't update the product", { message: getErrorMessage(err) });
    }
  }

  return {
    restock: (product: Product) =>
      openDialog(({ close }) => <RestockDialog product={product} close={close} />, {
        title: "Restock",
        side: "center",
        width: "sm",
      }),
    hide: (product: Product) => setStatus(product, "INACTIVE", "Product hidden from your shop"),
    keepListed: (product: Product) => setStatus(product, "ACTIVE", "Product stays listed as sold out"),
  };
}
