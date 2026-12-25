import type { User } from "@/redux/types";

/**
 * Who may open the Big Energy Logistics screens. UI only: the backend checks the
 * role again on every /dispatch/* call.
 */
export const DISPATCH_PATH = "/dispatch";
export const DISPATCH_AUTH_PATH = `${DISPATCH_PATH}/auth`;
export const RIDER_PATH = `${DISPATCH_PATH}/rider`;

/** Passed as the "storeId" of the shared earnings screens to mean the dispatch company. */
export const DISPATCH_WALLET_ID = "dispatch";

const role = (user?: User | null) => user?.role?.toUpperCase() ?? "";

export const isDeskUser = (user?: User | null) => ["DISPATCHER", "SUPER_ADMIN"].includes(role(user));
export const isRider = (user?: User | null) => role(user) === "RIDER";
