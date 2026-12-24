import type { Metadata } from "next";
import BoardClient from "./BoardClient";

export const metadata: Metadata = { title: "Dispatch" };

export default function Page() {
  return <BoardClient />;
}
