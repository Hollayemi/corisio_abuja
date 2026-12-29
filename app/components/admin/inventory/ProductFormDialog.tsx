"use client";

import { useState } from "react";
import { notify } from "@/lib/notify";
import { getErrorMessage } from "@/redux/config/errors";
import { useCreateProductMutation, useUpdateProductMutation } from "@/redux/slices/inventoryApi";
import type { Product, ProductStatus, StoreSelectableProductStatus } from "@/redux/types";

const isStoreStatus = (s: ProductStatus): s is StoreSelectableProductStatus =>
  s === "ACTIVE" || s === "INACTIVE" || s === "DRAFT";
import {
  ImageUploadField,
  SelectField,
  TagsField,
  TextField,
  TextareaField,
} from "./fields";
import { ModalButton, ModalHeader } from "./ModalHeader";
import { useGetCategoriesQuery } from "@/redux/slices/catalogApi";
import { categoryTree } from "@/lib/categories";

const UNIT_TYPES = ["pc", "kg", "g", "bag", "tray", "l", "ml", "pack"].map((u) => ({
  label: u,
  value: u,
}));

const STATUS_OPTIONS: { label: string; value: StoreSelectableProductStatus }[] = [
  { label: "Active", value: "ACTIVE" },
  { label: "Draft", value: "DRAFT" },
  { label: "Inactive", value: "INACTIVE" },
];

export function ProductFormDialog({
  product,
  close,
}: {
  /** Omit to create a new product */
  product?: Product;
  close: () => void;
}) {
  const { data: categoriesData, isLoading: categoriesLoading } = useGetCategoriesQuery();
  const categories = categoryTree(categoriesData?.data ?? []);
  const topCategories = categories.filter((c) => !c.isSub);

  const [createProduct, { isLoading: creating }] = useCreateProductMutation();
  const [updateProduct, { isLoading: updating }] = useUpdateProductMutation();
  const loading = creating || updating;

  const [name, setName] = useState(product?.name ?? "");
  const [categoryId, setCategoryId] = useState(product?.categoryId ?? "");
  // The main category is the parent of the saved one; kept separately so it can be
  // chosen before a sub-category is
  const [pickedParent, setPickedParent] = useState("");
  const saved = categories.find((c) => c.id === categoryId);
  const parentId = pickedParent || (saved?.isSub ? saved.parentId : saved?.id) || "";
  const subCategories = categories.filter((c) => c.isSub && c.parentId === parentId);
  const [description, setDescription] = useState(product?.description ?? "");
  const [images, setImage] = useState<File[] | null>(null);
  const [imageError, setImageError] = useState("");
  const [unitType, setUnitType] = useState(product?.unitType ?? "");
  const [unitPrice, setUnitPrice] = useState(
    product ? String(product.unitPrice) : "",
  );
  const [weight, setWeight] = useState(product?.weight ? String(product.weight) : "");
  const [stock, setStock] = useState(product ? String(product.stock) : "");
  const [reorderLevel, setReorderLevel] = useState(
    product ? String(product.reorderLevel) : "",
  );
  // Corisio's review statuses aren't the store's to change. A product in review or
  // suspended keeps its status; a rejected one starts as a draft until it's resubmitted.
  const reviewLocked = product?.status === "PENDING_REVIEW" || product?.status === "SUSPENDED";
  const soldOut = product?.status === "UNCONFIRMED";
  const [status, setStatus] = useState<StoreSelectableProductStatus | "">(
    !product ? "ACTIVE" : isStoreStatus(product.status) ? product.status : soldOut ? "" : "DRAFT",
  );
  const [tags, setTags] = useState<string[]>(product?.tags ?? []);
  const [error, setError] = useState("");

  const valid =
    name.trim().length >= 2 &&
    categoryId.length > 0 &&
    unitType.length > 0 &&
    unitPrice.trim().length > 0 &&
    Number(unitPrice) >= 0 &&
    (product || (stock.trim().length > 0 && Number(stock) >= 0 && !!images?.length)) &&
    // A sold-out product may be saved without choosing what happens to it
    (soldOut || status.length > 0);

  async function handleSave() {
    if (!valid || loading) return;
    setError("");

    const base = {
      name: name.trim(),
      categoryId,
      description: description.trim() || undefined,
      images,
      unitType,
      unitPrice: Number(unitPrice),
      weight: weight.trim() ? Number(weight) : undefined,
      reorderLevel: reorderLevel.trim() ? Number(reorderLevel) : 0,
      tags,
    };

    try {
      if (product) {
        await updateProduct({ id: product.id, ...base, status: reviewLocked ? undefined : status || undefined }).unwrap();
        notify.success("Product updated", { message: `"${name}" was saved.` });
      } else {
        // There is no variant editor yet, so new products are standalone
        await createProduct({ ...base, variantOption: "NONE", status: status || "ACTIVE", stock: Number(stock) }).unwrap();
        notify.success("Product created", { message: `"${name}" was added to the catalog.` });
      }
      close();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  return (
    <>
      <ModalHeader
        title={product ? "Edit Product" : "New Product"}
        onBack={close}
        actions={
          <ModalButton onClick={handleSave} disabled={!valid} loading={loading}>
            <SaveIcon /> Save
          </ModalButton>
        }
      />

      <div className="max-h-[calc(90dvh-73px)] overflow-y-auto px-6 py-6 sm:px-8">
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <h3 className="text-base font-semibold text-neutral-900">
              {product ? "Edit Product" : "Add New Product"}
            </h3>
            <p className="mt-1 text-sm text-neutral-500">
              {product
                ? "Update this product's pricing, inventory and storefront details."
                : "Add a product to your catalog and manage its pricing, inventory and storefront details."}
            </p>
          </div>
          {product && (
            <span className="shrink-0 rounded-lg border border-neutral-200 px-3 py-2 text-sm text-neutral-500">
              {product.productId}
            </span>
          )}
        </div>

        <div className="grid gap-x-10 gap-y-5 lg:grid-cols-2">
          <div className="space-y-5">
            <TextField
              label="Product Name"
              value={name}
              onChange={setName}
              placeholder="e.g. Premium Beef"
              required
            />
            {product && (
              <TextField label="Product ID" value={product.productId} onChange={() => {}} readOnly />
            )}
            <SelectField
              label="Category"
              value={parentId}
              onChange={(id) => {
                setPickedParent(id);
                // A category with sub-categories isn't a place for products itself
                setCategoryId(topCategories.find((c) => c.id === id)?.hasChildren ? "" : id);
              }}
              options={topCategories.map((c) => ({ label: c.name, value: c.id }))}
              placeholder={categoriesLoading ? "Loading categories..." : "Select the category"}
              disabled={categoriesLoading}
            />
            {subCategories.length > 0 && (
              <SelectField
                label="Sub-category"
                value={subCategories.some((c) => c.id === categoryId) ? categoryId : ""}
                onChange={setCategoryId}
                options={subCategories.map((c) => ({ label: c.name, value: c.id }))}
                placeholder="Select the sub-category"
              />
            )}
            <TextareaField
              label="Product Description"
              hint="Describe the product for customers."
              value={description}
              onChange={setDescription}
              placeholder="Fresh premium beef, carefully selected and prepared to order. Ideal for everyday meals, soups and stews."
            />
            <ImageUploadField
              label="Product Image"
              hint={product ? "Adding pictures replaces the current ones" : "At least one picture is required. Up to 5MB each"}
              value={images ?? []}
              onChange={(files) => setImage(files.length > 0 ? files : null)}
              error={imageError}
              maxFiles={8}
              onError={setImageError}
            />
          </div>

          <div className="space-y-5">
            <SelectField
              label="Unit Type"
              hint="Choose or type the unit of measurement used for each option."
              value={unitType}
              onChange={setUnitType}
              options={UNIT_TYPES}
              placeholder="Select the unit type"
            />
            <TextField
              label="Unit Price"
              type="number"
              min={0}
              value={unitPrice}
              onChange={setUnitPrice}
              placeholder="Enter the unit price"
              required
            />
            <TextField
              label="Weight"
              type="number"
              min={0}
              value={weight}
              onChange={setWeight}
              placeholder="Enter the weight of the item (optional)"
            />
            {product ? (
              <TextField
                label="Reorder Level"
                type="number"
                min={0}
                value={reorderLevel}
                onChange={setReorderLevel}
                placeholder="Enter the reorder level"
              />
            ) : (
              <TextField
                label="Initial Stock Amount"
                type="number"
                min={0}
                value={stock}
                onChange={setStock}
                placeholder="Enter the stock amount"
                required
              />
            )}
            {product?.status === "REJECTED" && (
              <div role="note" className="col-span-full rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
                <p className="font-semibold">Corisio didn&apos;t approve this product</p>
                <p className="mt-1">{product.moderationReason ?? "No reason was given."}</p>
                <p className="mt-2 text-red-700">
                  Fix it, then set the status to Active to send it back for review.
                </p>
              </div>
            )}
            {reviewLocked ? (
              <div role="note" className="col-span-full rounded-xl border border-neutral-200 bg-neutral-50 p-4 text-sm text-neutral-700">
                <p className="font-semibold text-neutral-900">
                  {product?.status === "SUSPENDED" ? "Suspended by Corisio" : "Waiting for Corisio's review"}
                </p>
                <p className="mt-1">
                  {product?.status === "SUSPENDED"
                    ? (product.moderationReason ?? "This product is hidden from customers.")
                    : "You can still edit details. It goes live once it's approved."}
                </p>
              </div>
            ) : (
              <SelectField
                label="Product Status"
                hint={
                  soldOut
                    ? "This product has sold out. Leave this empty to decide later."
                    : product?.status === "REJECTED"
                    ? "Choose Active to resubmit this product for review."
                    : "Active products are visible and available for purchase."
                }
                value={status}
                onChange={(v) => setStatus(v as StoreSelectableProductStatus)}
                options={STATUS_OPTIONS}
                placeholder="Select the product status"
              />
            )}
            <TagsField
              label="Product Tags"
              hint="Add keywords to improve search filtering and automated store rules."
              value={tags}
              onChange={setTags}
              placeholder="e.g., Chilled, Dairy, Fast-Moving, Discounted"
            />
          </div>
        </div>

        {error && (
          <p role="alert" className="mt-6 text-sm text-red-600">
            {error}
          </p>
        )}
      </div>
    </>
  );
}

function SaveIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
      <path d="M5 3h11l3 3v15H5z" />
      <path d="M9 3v6h6V3" />
      <path d="M8 21v-7h8v7" />
    </svg>
  );
}
