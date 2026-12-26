import type { AdminIconName } from "@/app/components/admin/layout/AdminIcon";

export type AdminNavItem = {
  label: string;
  href: string;
  icon: AdminIconName;
  /** Small count pill next to the label (Orders shows one in the design) */
  badge?: number;
  /** Opens the customer-facing page in a new tab */
  external?: boolean;
};

/** What a sidebar needs. The store-owner dashboard and the platform admin each have one. */
export type AdminNavConfig = {
  /** "/dashboard" or "/super-admin": only matches itself, so Overview isn't always highlighted. */
  home: string;
  signInPath: string;
  sections: { label: string; items: AdminNavItem[] }[];
  settings?: AdminNavItem;
  /** Where the profile menu's "Settings" goes, when it isn't the sidebar's settings item. */
  accountHref?: string;
  /** The top bar's product/customer search. Off for dashboards that have neither. */
  hideSearch?: boolean;
};

/**
 * The admin sidebar. Add a page here and it shows up in the menu, and the
 * active highlight follows the URL automatically.
 */
export const adminNav = {
  core: [
    { label: "Overview", href: "/dashboard", icon: "overview" },
    // TODO: feed the badge from the real number of orders needing attention
    { label: "Store", href: "/dashboard/store", icon: "store" },
    { label: "Orders", href: "/dashboard/orders", icon: "orders", badge: 0 },
    { label: "Customers", href: "/dashboard/customers", icon: "customers" },
    { label: "Inventory", href: "/dashboard/inventory", icon: "inventory" },
    { label: "Promotions", href: "/dashboard/promotions", icon: "promotions" },
    { label: "Delivery & Schedule", href: "/dashboard/delivery", icon: "delivery" },
    { label: "Analytics", href: "/dashboard/analytics", icon: "analytics" },
    { label: "Earnings", href: "/dashboard/earnings", icon: "wallet" },
    { label: "Verification", href: "/dashboard/verification", icon: "verification" },
  ],
  settings: { label: "Settings", href: "/dashboard/settings", icon: "settings" },
} satisfies {
  core: AdminNavItem[];
  settings: AdminNavItem;
};

/** The store-owner dashboard's sidebar, in the shape the shell takes. */
export const storeNav: AdminNavConfig = {
  home: "/dashboard",
  signInPath: "/dashboard/auth",
  sections: [{ label: "Core Services", items: adminNav.core }],
  settings: adminNav.settings,
};

/** The home page only matches itself; other items also match their sub pages. */
export function isNavActive(pathname: string, href: string, home = "/dashboard") {
  if (href === home) return pathname === home;
  return pathname === href || pathname.startsWith(`${href}/`);
}
