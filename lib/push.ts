/** Browser ("web push") notifications for this device. */

export type PushDetails = { endpoint: string; keys: { p256dh: string; auth: string } };

/** Which account turned notifications on here, so the next person doesn't inherit them. */
const OWNER_KEY = "corisio_push_user";

export const pushSupported = () =>
  typeof window !== "undefined" && "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;

const owner = {
  get: () => {
    try {
      return localStorage.getItem(OWNER_KEY);
    } catch {
      return null;
    }
  },
  set: (id: string | null) => {
    try {
      if (id) localStorage.setItem(OWNER_KEY, id);
      else localStorage.removeItem(OWNER_KEY);
    } catch {
      // storage blocked: notifications just have to be turned on again next time
    }
  },
};

async function current() {
  if (!pushSupported()) return null;
  const registration = await navigator.serviceWorker.getRegistration();
  return (await registration?.pushManager.getSubscription()) ?? null;
}

const details = (s: PushSubscription): PushDetails => {
  const { keys } = s.toJSON();
  return { endpoint: s.endpoint, keys: { p256dh: keys?.p256dh ?? "", auth: keys?.auth ?? "" } };
};

/** This device's subscription, if this account turned it on. Anyone else's is removed. */
export async function pushFor(userId: string): Promise<PushDetails | null> {
  const subscription = await current();
  if (!subscription) return null;
  if (owner.get() !== userId) {
    await disablePush();
    return null;
  }
  return details(subscription);
}

/** Asks the browser for permission and subscribes. Call from a click. */
export async function enablePush(userId: string, publicKey: string): Promise<PushDetails> {
  if ((await Notification.requestPermission()) !== "granted") {
    throw new Error("Notifications are blocked. Allow them for this site in your browser settings.");
  }
  await navigator.serviceWorker.register("/sw.js");
  const registration = await navigator.serviceWorker.ready;
  const base64 = (publicKey + "=".repeat((4 - (publicKey.length % 4)) % 4)).replace(/-/g, "+").replace(/_/g, "/");
  const subscription = await registration.pushManager.subscribe({
    userVisibleOnly: true,
    applicationServerKey: Uint8Array.from(atob(base64), (c) => c.charCodeAt(0)),
  });
  owner.set(userId);
  return details(subscription);
}

/** Turns notifications off on this device. Returns the address the API can forget. */
export async function disablePush(): Promise<string | null> {
  try {
    const subscription = await current();
    owner.set(null);
    if (!subscription) return null;
    await subscription.unsubscribe();
    return subscription.endpoint;
  } catch {
    return null; // never block signing out
  }
}
