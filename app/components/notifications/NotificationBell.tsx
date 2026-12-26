"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import AdminIcon from "@/app/components/admin/layout/AdminIcon";
import { useAuth } from "@/lib/auth/hooks";
import { notify } from "@/lib/notify";
import { disablePush, enablePush, pushFor, pushSupported } from "@/lib/push";
import { getErrorMessage } from "@/redux/config/errors";
import {
  useListNotificationsQuery,
  useOpenAllNotificationsMutation,
  useOpenNotificationMutation,
  usePushPublicKeyQuery,
  useSubscribePushMutation,
  useUnreadNotificationsQuery,
  useUnsubscribePushMutation,
} from "@/redux/slices/notificationsApi";
import type { AppNotification } from "@/redux/types/notifications";

const when = (iso: string) =>
  new Date(iso).toLocaleString("en-NG", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

/** The bell for every signed-in person: dashboards and the shop. */
export default function NotificationBell({ className = "" }: { className?: string }) {
  const { user } = useAuth();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const [pushSlot, setPushSlot] = useState<HTMLDivElement | null>(null);

  const skip = !user;
  const unread = useUnreadNotificationsQuery(undefined, { skip, pollingInterval: 30_000, refetchOnFocus: true });
  const list = useListNotificationsQuery(undefined, { skip: skip || !open, refetchOnMountOrArgChange: true });
  const [openOne] = useOpenNotificationMutation();
  const [openAll] = useOpenAllNotificationsMutation();
  const count = unread.data?.data.count ?? 0;
  const items = list.data?.data.items ?? [];

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  function select(item: AppNotification) {
    if (!item.isOpened) openOne(item.id);
    setOpen(false);
    // Only ever navigate within this site
    if (item.link?.startsWith("/") && !item.link.startsWith("//")) router.push(item.link);
  }

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={count ? `Notifications, ${count} unread` : "Notifications"}
        className={`relative rounded-lg p-1.5 transition focus-visible:outline-2 focus-visible:outline-corisio-blue ${className}`}
      >
        <AdminIcon name="bell" className="size-6" />
        {count > 0 && (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#e5484d] px-1 text-[10px] font-bold text-white">
            {count > 99 ? "99+" : count}
          </span>
        )}
      </button>

      {open && (
        <div className="fixed inset-x-3 top-20 z-50 rounded-xl border border-neutral-100 bg-white text-left text-neutral-900 shadow-lg sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-2 sm:w-96">
          <div className="flex items-center justify-between border-b border-neutral-100 px-4 py-3">
            <h2 className="text-sm font-semibold">Notifications</h2>
            {count > 0 && (
              <button type="button" onClick={() => openAll()} className="text-xs font-medium text-corisio-blue hover:underline">
                Mark all as read
              </button>
            )}
          </div>

          <ul className="max-h-[50vh] overflow-y-auto">
            {list.isLoading && <li className="px-4 py-8 text-center text-sm text-neutral-500">Loading...</li>}
            {list.isError && (
              <li role="alert" className="px-4 py-8 text-center text-sm text-red-600">
                {getErrorMessage(list.error)}
              </li>
            )}
            {list.isSuccess && items.length === 0 && (
              <li className="px-4 py-8 text-center text-sm text-neutral-500">You&apos;re all caught up.</li>
            )}
            {items.map((item) => (
              <li key={item.id} className="border-b border-neutral-50 last:border-0">
                <button
                  type="button"
                  onClick={() => select(item)}
                  className={`block w-full px-4 py-3 text-left hover:bg-neutral-50 ${item.isOpened ? "" : "bg-corisio-100/40"}`}
                >
                  <span className={`block text-sm ${item.isOpened ? "font-medium" : "font-semibold"}`}>
                    {item.subject ?? "Notification"}
                    {!item.isOpened && <span className="sr-only"> (unread)</span>}
                  </span>
                  <span className="mt-0.5 line-clamp-2 block text-xs text-neutral-600">{item.body}</span>
                  <span className="mt-1 block text-[11px] text-neutral-400">{when(item.createdAt)}</span>
                </button>
              </li>
            ))}
          </ul>
          <div ref={setPushSlot} />
        </div>
      )}

      {user && <PushSwitch userId={String(user.id)} slot={pushSlot} />}
    </div>
  );
}

/**
 * "Notify me on this device". Stays mounted while the panel is closed so that an
 * existing subscription is re-registered (or removed, if it was someone else's).
 */
function PushSwitch({ userId, slot }: { userId: string; slot: HTMLElement | null }) {
  const publicKey = usePushPublicKeyQuery().data?.data.publicKey;
  const [subscribe] = useSubscribePushMutation();
  const [unsubscribe] = useUnsubscribePushMutation();
  const [on, setOn] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let live = true;
    pushFor(userId)
      .then(async (details) => {
        if (!details) return;
        await subscribe(details).unwrap();
        if (live) setOn(true);
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [userId, subscribe]);

  async function toggle() {
    if (busy || !publicKey) return;
    setBusy(true);
    try {
      if (on) {
        const endpoint = await disablePush();
        setOn(false);
        if (endpoint) await unsubscribe({ endpoint }).unwrap();
      } else {
        await subscribe(await enablePush(userId, publicKey)).unwrap();
        setOn(true);
      }
    } catch (err) {
      notify.error("Couldn't change notifications", {
        message: err instanceof Error ? err.message : getErrorMessage(err),
      });
    } finally {
      setBusy(false);
    }
  }

  if (!slot || !publicKey || !pushSupported()) return null;

  return createPortal(
    <div className="flex items-center justify-between gap-3 border-t border-neutral-100 px-4 py-3">
      <span className="text-xs">{on ? "Notifications are on for this device." : "Get notified on this device, even when the site is closed."}</span>
      <button
        type="button"
        onClick={toggle}
        disabled={busy}
        className="shrink-0 rounded-lg bg-corisio-500 px-3 py-2 text-xs font-medium text-white disabled:opacity-50"
      >
        {on ? "Turn off" : "Turn on"}
      </button>
    </div>,
    slot,
  );
}
