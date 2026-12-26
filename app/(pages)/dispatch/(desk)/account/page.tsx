import type { Metadata } from "next";
import AccountSettings from "@/app/components/account/AccountSettings";

export const metadata: Metadata = { title: "My account" };

export default function Page() {
  return <AccountSettings />;
}
