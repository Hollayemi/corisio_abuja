import type { Metadata } from "next";
import { getServerUser } from "@/lib/auth/server";
import RidersClient from "./RidersClient";

export const metadata: Metadata = { title: "Riders" };

export default async function Page() {
  const user = await getServerUser();
  return <RidersClient canAddDispatchers={user?.role?.toUpperCase() === "SUPER_ADMIN"} />;
}
