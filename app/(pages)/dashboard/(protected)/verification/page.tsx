import type { Metadata } from "next";
import VerificationClient from "./VerificationClient";

export const metadata: Metadata = { title: "Verification" };

export default function VerificationPage() {
  return <VerificationClient />;
}
