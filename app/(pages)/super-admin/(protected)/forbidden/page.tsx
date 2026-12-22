import type { Metadata } from "next";
import Link from "next/link";
import { SUPER_ADMIN_PATH } from "@/lib/auth/superAdmin";

export const metadata: Metadata = { title: "No access" };

export default function ForbiddenPage() {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-3 py-24 text-center">
      <h1 className="text-xl font-semibold text-neutral-900">You don&apos;t have access to this page</h1>
      <p className="text-sm text-neutral-500">
        Your role doesn&apos;t include this area. Ask a super admin to update your permissions if you need it.
      </p>
      <Link href={SUPER_ADMIN_PATH} className="mt-2 rounded-lg bg-corisio-blue px-4 py-2 text-sm font-medium text-white">
        Back to overview
      </Link>
    </div>
  );
}
