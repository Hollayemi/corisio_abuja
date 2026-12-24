/**
 * The cart is emptied only once an order is paid. Checkout notes what was ordered;
 * the orders page takes those quantities out when it sees the order was paid.
 */
export type PendingCheckout = { orderId: string; items: { key: string; quantity: number }[] };

const KEY = "corisio:pending-checkout";

export function readPendingCheckouts(): PendingCheckout[] {
  try {
    const raw = JSON.parse(window.localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

function write(list: PendingCheckout[]) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(list.slice(-10)));
  } catch {
    // Storage blocked: the cart just keeps its items.
  }
}

export const addPendingCheckout = (c: PendingCheckout) => write([...readPendingCheckouts(), c]);
export const removePendingCheckout = (orderId: string) => write(readPendingCheckouts().filter((c) => c.orderId !== orderId));
