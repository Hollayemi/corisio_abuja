"use client";

import Link from "next/link";
import { useAuth } from "@/lib/auth/hooks";
import { primaryStore } from "@/lib/auth/staff";
import { useGetStoreVerificationQuery } from "@/redux/slices/storeReviewApi";

type Tone = "info" | "warn" | "danger";

const TONES: Record<Tone, { bar: string; box: string; link: string }> = {
  info: { bar: "bg-corisio-blue", box: "border-corisio-200 bg-corisio-50", link: "text-corisio-blue" },
  warn: { bar: "bg-amber-500", box: "border-amber-200 bg-[#fff8ea]", link: "text-amber-800" },
  danger: { bar: "bg-red-600", box: "border-red-200 bg-[#fdf1f1]", link: "text-red-700" },
};

/**
 * Tells a store owner where their store stands, in plain words, whenever it isn't
 * live yet (or has been stopped). Live stores see nothing. The reason always comes
 * from Corisio's review, so the owner never has to guess why.
 */
export default function StoreStatusBanner() {
  const { user } = useAuth();
  const membership = primaryStore(user);
  const storeStatus = membership?.storeStatus?.toUpperCase();
  const needsLook = !!membership && storeStatus !== "ACTIVE" && storeStatus !== "CLOSED";
  const q = useGetStoreVerificationQuery(membership?.storeId ?? "", { skip: !needsLook });
  const v = q.currentData?.data;

  if (!needsLook || !v || v.storeStatus === "approved" || v.storeStatus === "closed") return null;

  let tone: Tone = "info";
  let title = "";
  let body = "";
  let cta: { label: string; href: string } | null = { label: "Open verification", href: "/dashboard/verification" };
  let role: "status" | "alert" = "status";

  if (v.storeStatus === "suspended") {
    tone = "danger";
    role = "alert";
    title = "Your store is suspended";
    body = `${v.statusReason ?? "Corisio paused your store."} Customers can't see your store or products. To appeal, contact Corisio support.`;
    cta = null;
  } else if (v.storeStatus === "rejected") {
    tone = "danger";
    role = "alert";
    title = "Your store application wasn't approved";
    body = `${v.statusReason ?? "Corisio couldn't approve it yet."} Update your documents and send it again.`;
    cta = { label: "Update and resubmit", href: "/dashboard/verification" };
  } else if (v.verification === "needs_info") {
    tone = "warn";
    title = "Corisio needs a few changes";
    body = v.reviewNote ?? "Open verification to see what to fix.";
    cta = { label: "See what to fix", href: "/dashboard/verification" };
  } else if (v.verification === "in_review") {
    title = "Your store is being reviewed";
    body = "We'll email you as soon as there's an update. You can keep adding products in the meantime.";
    cta = { label: "View status", href: "/dashboard/verification" };
  } else {
    tone = "warn";
    title = "Finish verification to go live";
    body = "Upload your business documents so Corisio can approve your store. Customers can't see it yet.";
    cta = { label: "Add documents", href: "/dashboard/verification" };
  }

  const t = TONES[tone];
  return (
    <div role={role} className={`mb-6 flex overflow-hidden rounded-2xl border ${t.box}`}>
      <span aria-hidden="true" className={`w-1.5 shrink-0 ${t.bar}`} />
      <div className="flex flex-1 flex-wrap items-center justify-between gap-x-6 gap-y-2 px-5 py-4">
        <div className="min-w-0 max-w-2xl">
          <p className="text-sm font-semibold text-neutral-900">{title}</p>
          <p className="mt-0.5 text-sm leading-relaxed text-neutral-700">{body}</p>
        </div>
        {cta && (
          <Link
            href={cta.href}
            className={`shrink-0 rounded text-sm font-semibold underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-corisio-blue ${t.link}`}
          >
            {cta.label}
          </Link>
        )}
      </div>
    </div>
  );
}
