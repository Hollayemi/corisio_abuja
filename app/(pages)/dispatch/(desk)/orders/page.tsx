import type { Metadata } from "next";
import BoardClient from "./BoardClient";

export const metadata: Metadata = { title: "Deliveries" };

export default function Page() {
  return <BoardClient />;
}
