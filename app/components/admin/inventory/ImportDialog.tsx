"use client";

import { useState } from "react";
import { notify } from "@/lib/notify";
import { getErrorMessage } from "@/redux/config/errors";
import { useImportProductsMutation } from "@/redux/slices/inventoryApi";
import type { ImportReport } from "@/redux/types";
import { ModalButton, ModalHeader } from "./ModalHeader";

const MAX_BYTES = 4 * 1024 * 1024;

const TEMPLATE = [
  "name,category,subcategory,price,stock,unit,sku,description,reorder_level,weight,tags,image_url",
  '"Basmati rice 5kg","Groceries","Rice",12500,40,bag,,"Long grain rice",5,5,"rice; grains",',
].join("\n");

function downloadTemplate() {
  const url = URL.createObjectURL(new Blob([TEMPLATE], { type: "text/csv;charset=utf-8;" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "product-import-template.csv";
  link.click();
  URL.revokeObjectURL(url);
}

export function ImportDialog({ close }: { close: () => void }) {
  const [file, setFile] = useState<File | null>(null);
  const [publishWithoutImages, setPublishWithoutImages] = useState(false);
  const [report, setReport] = useState<ImportReport | null>(null);
  const [error, setError] = useState("");
  const [importProducts, { isLoading }] = useImportProductsMutation();

  const ready = report ? report.toCreate + report.toUpdate : 0;

  async function send(dryRun: boolean) {
    if (!file) return;
    setError("");
    try {
      const { data } = await importProducts({ file, dryRun, publishWithoutImages }).unwrap();
      if (dryRun) setReport(data);
      else {
        notify.success("Import finished", {
          message: `${data.toCreate} added, ${data.toUpdate} updated${data.errors.length ? `, ${data.errors.length} skipped` : ""}.`,
        });
        close();
      }
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  return (
    <>
      <ModalHeader
        title="Import products"
        onClose={close}
        actions={
          report ? (
            <ModalButton onClick={() => void send(false)} disabled={ready === 0} loading={isLoading}>
              Import {ready} {ready === 1 ? "product" : "products"}
            </ModalButton>
          ) : (
            <ModalButton onClick={() => void send(true)} disabled={!file} loading={isLoading}>
              Check file
            </ModalButton>
          )
        }
      />

      <div className="max-h-[calc(90dvh-73px)] space-y-5 overflow-y-auto px-6 py-6 sm:px-8">
        <div className="text-sm text-neutral-600">
          <p>
            Upload a CSV or Excel (.xlsx) file, up to 2,000 products. Nothing is saved until you have
            seen the check and pressed Import.
          </p>
          <ul className="mt-3 list-disc space-y-1 pl-5">
            <li>New products need a name, category and price. Use the category names shown in the product form.</li>
            <li>A row with the SKU of a product you already have updates it. Empty cells are left as they are.</li>
            <li>image_url is an https link to a picture.</li>
          </ul>
          <button type="button" onClick={downloadTemplate} className="mt-3 font-medium text-corisio-blue hover:underline">
            Download the template
          </button>
        </div>

        <label className="block">
          <span className="text-sm font-medium text-neutral-900">Your file</span>
          <input
            type="file"
            accept=".csv,.xlsx"
            onChange={(e) => {
              const chosen = e.target.files?.[0] ?? null;
              const tooBig = !!chosen && chosen.size > MAX_BYTES;
              setError(tooBig ? "That file is over 4MB. Split it into smaller files." : "");
              setFile(tooBig ? null : chosen);
              setReport(null);
            }}
            className="mt-2 block w-full rounded-lg bg-neutral-100 px-4 py-3 text-sm file:mr-4 file:rounded-md file:border-0 file:bg-white file:px-3 file:py-1.5 file:text-sm file:font-medium"
          />
        </label>

        <label className="flex items-start gap-3 text-sm text-neutral-700">
          <input
            type="checkbox"
            checked={publishWithoutImages}
            onChange={(e) => {
              setPublishWithoutImages(e.target.checked);
              setReport(null);
            }}
            className="mt-0.5 size-4"
          />
          <span>
            Put new products on sale even without a picture. Otherwise they are saved as drafts for you to add
            pictures to.
          </span>
        </label>

        {error && (
          <p role="alert" className="text-sm text-red-600">
            {error}
          </p>
        )}

        {report && (
          <div aria-live="polite" className="space-y-3 rounded-xl border border-neutral-200 p-4 text-sm">
            <p className="font-semibold text-neutral-900">
              {report.toCreate} to add, {report.toUpdate} to update
              {report.errors.length > 0 && `, ${report.errors.length} with problems (they will be skipped)`}
            </p>
            {report.drafts > 0 && (
              <p className="text-neutral-600">{report.drafts} have no picture and will be saved as drafts.</p>
            )}
            {report.errors.length > 0 && (
              <ul className="max-h-64 space-y-2 overflow-y-auto text-neutral-700">
                {report.errors.slice(0, 100).map((e) => (
                  <li key={e.row}>
                    <span className="font-medium">
                      Row {e.row}
                      {e.name ? ` (${e.name})` : ""}:
                    </span>{" "}
                    {e.messages.join(". ")}
                  </li>
                ))}
                {report.errors.length > 100 && <li>…and {report.errors.length - 100} more.</li>}
              </ul>
            )}
          </div>
        )}
      </div>
    </>
  );
}
