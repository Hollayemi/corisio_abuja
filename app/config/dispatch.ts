import { DISPATCH_AUTH_PATH, DISPATCH_PATH, RIDER_PATH } from "@/lib/auth/dispatch";
import type { AdminNavConfig } from "./admin";

/** The dispatch desk's sidebar. Earnings is only for the company owner. */
export function deskNav(isOwner: boolean): AdminNavConfig {
  return {
    home: DISPATCH_PATH,
    signInPath: DISPATCH_AUTH_PATH,
    hideSearch: true,
    settings: { label: "My account", href: `${DISPATCH_PATH}/account`, icon: "settings" },
    sections: [
      {
        label: "Dispatch",
        items: [
          { label: "Overview", href: DISPATCH_PATH, icon: "overview" },
          { label: "Deliveries", href: `${DISPATCH_PATH}/orders`, icon: "delivery" },
          { label: "Riders", href: `${DISPATCH_PATH}/riders`, icon: "customers" },
          ...(isOwner ? [{ label: "Earnings", href: `${DISPATCH_PATH}/earnings`, icon: "wallet" as const }] : []),
        ],
      },
    ],
  };
}

export const riderNav: AdminNavConfig = {
  home: RIDER_PATH,
  signInPath: DISPATCH_AUTH_PATH,
  hideSearch: true,
  settings: { label: "My account", href: `${RIDER_PATH}/account`, icon: "settings" },
  sections: [{ label: "Deliveries", items: [{ label: "My deliveries", href: RIDER_PATH, icon: "delivery" }] }],
};
