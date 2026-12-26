import { formatOrderDateTime, formatOrderId } from "@/app/utils/order";
import { formatNaira } from "@/app/utils/product";
import type { OrderSummary } from "@/redux/types";

const esc = (v: string) => v.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/** Opens a plain receipt and the print dialog, where the customer can also save it as a PDF. */
export function printReceipt(order: OrderSummary) {
  const win = window.open("", "_blank", "width=640,height=800");
  if (!win) return;
  const row = (label: string, value: string, bold = false) =>
    `<tr style="${bold ? "font-weight:700" : ""}"><td>${esc(label)}</td><td align="right">${esc(value)}</td></tr>`;

  win.document.write(`<!doctype html><meta charset="utf-8"><title>Receipt ${esc(formatOrderId(order))}</title>
<body style="font:14px/1.6 system-ui,sans-serif;max-width:560px;margin:24px auto;padding:0 16px">
<h1 style="font-size:20px;margin:0">Corisio receipt</h1>
<p>Order ${esc(formatOrderId(order))}<br>${esc(order.store.name)}<br>${esc(formatOrderDateTime(order.placedAt))}</p>
<table width="100%" cellpadding="4">
${order.items.map((i) => row(`${i.quantity} × ${i.name}`, formatNaira(i.lineTotal))).join("")}
<tr><td colspan="2"><hr></td></tr>
${row("Items", formatNaira(order.itemsTotal))}
${row("Discount", formatNaira(order.discount))}
${row("Delivery fee", formatNaira(order.deliveryFee))}
${row("Total paid", formatNaira(order.total), true)}
</table>`);
  win.document.close();
  win.focus();
  win.print();
}
