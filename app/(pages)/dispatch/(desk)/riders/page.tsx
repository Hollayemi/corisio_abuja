import type { Metadata } from "next";
import RidersClient from "./RidersClient";

export const metadata: Metadata = { title: "Riders" };

export default function Page() {
  return <RidersClient />;
}
