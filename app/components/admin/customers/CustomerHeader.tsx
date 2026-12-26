"use client";

import Link from "next/link";
import AdminIcon from "@/app/components/admin/layout/AdminIcon";
import { CustomerAvatar } from "@/app/components/admin/orders/CustomerAvatar";
import type { AdminCustomerDetail } from "@/redux/types";

export type CustomerHeaderProps = {
  customer: AdminCustomerDetail;
};

/**
 * Back link, avatar, name and email. Suspending a shopper affects their whole Corisio
 * account, so that lives in the platform admin, not in a store's dashboard.
 */
export function CustomerHeader({ customer }: CustomerHeaderProps) {
  return (
    <div>
      <Link
        href="/dashboard/customers"
        className="inline-flex items-center gap-2 rounded text-sm text-neutral-700 transition hover:text-neutral-900 focus-visible:outline-2 focus-visible:outline-corisio-blue"
      >
        <AdminIcon name="arrowLeft" className="size-4" />
        Back to customer
      </Link>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <CustomerAvatar name={customer.fullName} src={customer.avatar} className="size-14 text-base" />
          <div>
            <h1 className="text-xl font-semibold text-neutral-900">{customer.fullName}</h1>
            <p className="text-sm text-neutral-500">{customer.email}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
