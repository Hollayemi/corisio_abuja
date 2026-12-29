"use client";

import { useSyncExternalStore } from "react";
import { notify } from "@/lib/notify";

/** The products a shopper has set aside to compare, kept in this browser. */
export type CompareItem = { slug: string; name: string; image?: string };

export const MAX_COMPARE = 4;
const KEY = "corisio:compare";
const EMPTY: CompareItem[] = [];

let items: CompareItem[] | null = null;
const listeners = new Set<() => void>();

function load(): CompareItem[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(saved)
      ? saved.filter((i) => typeof i?.slug === "string" && typeof i?.name === "string").slice(0, MAX_COMPARE)
      : EMPTY;
  } catch {
    return EMPTY;
  }
}

function set(next: CompareItem[]) {
  items = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // private mode: the list lasts until the page is closed
  }
  listeners.forEach((l) => l());
}

const current = () => (items ??= load());

function subscribe(listener: () => void) {
  listeners.add(listener);
  // Another tab changed the list
  const onStorage = (e: StorageEvent) => {
    if (e.key !== KEY) return;
    items = load();
    listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export const useCompare = () => useSyncExternalStore(subscribe, current, () => EMPTY);

export function toggleCompare(item: CompareItem) {
  const list = current();
  if (list.some((i) => i.slug === item.slug)) return set(list.filter((i) => i.slug !== item.slug));
  if (list.length >= MAX_COMPARE) {
    notify.error(`You can compare ${MAX_COMPARE} products at a time`, { message: "Remove one first." });
    return;
  }
  set([...list, item]);
}

export const clearCompare = () => set([]);
