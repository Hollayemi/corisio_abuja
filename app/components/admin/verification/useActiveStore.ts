"use client";

import { useState } from "react";
import { useAuth } from "@/lib/auth/hooks";
import { storeMemberships } from "@/lib/auth/staff";

/** The store a store-owner page is about: the first membership, or the one picked in the store switcher. */
export function useActiveStore() {
  const { user } = useAuth();
  const memberships = storeMemberships(user);
  const [pickedId, setPickedId] = useState<string | null>(null);
  const membership = memberships.find((m) => m.storeId === pickedId) ?? memberships[0] ?? null;
  return { membership, memberships, setPickedId, isLoading: !user };
}
