import type { User } from "@/redux/types";
import { hasPermission, PERMISSIONS, SUPER_ADMIN_AUTH_PATH, SUPER_ADMIN_PATH, type Permission } from "@/lib/auth/superAdmin";
import type { AdminNavConfig, AdminNavItem } from "./admin";

type Item = AdminNavItem & { permission: Permission };

const P = SUPER_ADMIN_PATH;

/**
 * The platform admin sidebar (Phase 1 pages only: a link appears when its page
 * exists). Items the signed-in admin has no permission for are left out; the
 * backend still refuses the API calls either way.
 */
const SECTIONS: { label: string; items: Item[] }[] = [
  {
    label: "Main",
    items: [{ label: "Overview", href: P, icon: "overview", permission: PERMISSIONS.overviewView }],
  },
  {
    label: "Marketplace",
    items: [
      { label: "Users", href: `${P}/users`, icon: "customers", permission: PERMISSIONS.usersView },
      { label: "Store Owners", href: `${P}/store-owners`, icon: "customers", permission: PERMISSIONS.storeOwnersView },
      { label: "Stores", href: `${P}/stores`, icon: "store", permission: PERMISSIONS.storesView },
      { label: "Products", href: `${P}/products`, icon: "inventory", permission: PERMISSIONS.productsView },
      { label: "Categories", href: `${P}/categories`, icon: "package", permission: PERMISSIONS.productsView },
      { label: "Orders", href: `${P}/orders`, icon: "orders", permission: PERMISSIONS.ordersView },
      { label: "Dispatch", href: `${P}/dispatch`, icon: "delivery", permission: PERMISSIONS.dispatchView },
    ],
  },
  {
    label: "Financial",
    items: [
      { label: "Payments", href: `${P}/payments`, icon: "payments", permission: PERMISSIONS.paymentsView },
      { label: "Refunds", href: `${P}/refunds`, icon: "payments", permission: PERMISSIONS.refundsView },
      { label: "Payouts", href: `${P}/payouts`, icon: "wallet", permission: PERMISSIONS.payoutsView },
    ],
  },
  {
    label: "Security",
    items: [{ label: "Activity Logs", href: `${P}/activity`, icon: "activity", permission: PERMISSIONS.auditView }],
  },
];

const SETTINGS: Item = {
  label: "Platform Settings",
  href: `${P}/settings`,
  icon: "settings",
  permission: PERMISSIONS.settingsView,
};

const strip = (item: Item): AdminNavItem => ({
  label: item.label,
  href: item.href,
  icon: item.icon,
});

export function superAdminNav(user: User): AdminNavConfig {
  return {
    home: P,
    signInPath: SUPER_ADMIN_AUTH_PATH,
    sections: SECTIONS.map((s) => ({
      label: s.label,
      items: s.items.filter((i) => hasPermission(user, i.permission)).map(strip),
    }))
      .filter((s) => s.items.length > 0)
      .concat({ label: "You", items: [{ label: "My account", href: `${P}/account`, icon: "settings" }] }),
    // The profile menu's "Settings" is the person's own; platform settings stay in the sidebar
    accountHref: `${P}/account`,
    settings: strip(SETTINGS),
  };
}
