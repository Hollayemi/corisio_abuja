import type { Metadata } from "next";
import { getServerUser } from "@/lib/auth/server";
import OverviewClient from "./OverviewClient";

export const metadata: Metadata = { title: "Dispatch" };

export default async function Page() {
  const user = await getServerUser();
  return <OverviewClient isOwner={!!user?.dispatchOwner} />;
}
