"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import useAdminSignOut from "@/app/components/admin/layout/useAdminSignOut";
import { DISPATCH_AUTH_PATH } from "@/lib/auth/dispatch";

export default function DispatchHeader({ name, links = [] }: { name: string; links?: { href: string; label: string }[] }) {
  const path = usePathname();
  const { signOut, loading } = useAdminSignOut(DISPATCH_AUTH_PATH);
  return (
    <header className="flex flex-wrap items-center gap-x-6 gap-y-2 border-b border-neutral-200 bg-white px-4 py-3 sm:px-8">
      <p className="text-sm font-semibold text-neutral-900">Big Energy Logistics</p>
      <nav className="flex gap-4 text-sm">
        {links.map((l) => (
          <Link key={l.href} href={l.href} aria-current={path === l.href ? "page" : undefined}
            className={path === l.href ? "font-semibold text-corisio-blue" : "text-neutral-500 hover:text-neutral-900"}>
            {l.label}
          </Link>
        ))}
      </nav>
      <div className="ml-auto flex items-center gap-3 text-sm">
        <span className="text-neutral-500">{name}</span>
        <button type="button" onClick={signOut} disabled={loading} className="font-medium text-neutral-900 hover:text-corisio-blue">
          Sign out
        </button>
      </div>
    </header>
  );
}
