import type { Metadata } from "next";
import Link from "next/link";
import InfoPage, { type Section } from "@/app/components/info/InfoPage";

export const metadata: Metadata = { title: "Business Benefits", description: "Why list your store on Corisio." };

const sections: Section[] = [
  { id: "found", title: "Be found nearby", body: <p>Your store appears on the map with its distance, opening hours and products, so shoppers close to you can discover it.</p> },
  { id: "sell", title: "Sell online and in person", body: <p>Take orders for pickup or delivery, with payment through Paystack. Shoppers can also get directions and walk in.</p> },
  { id: "manage", title: "Manage from one dashboard", body: <ul>
    <li>Products and stock</li>
    <li>Orders and customers</li>
    <li>Discount deals and coupon codes</li>
    <li>Earnings and withdrawals</li>
  </ul> },
  { id: "trust", title: "Build trust", body: <p>We check your business documents before your store goes live.</p> },
  { id: "start", title: "Get started", body: <p><Link href="/store/setup">Set up your store</Link>, see <Link href="/business/pricing">pricing</Link> or <Link href="/partner">talk to us</Link>.</p> },
];

export default function BenefitsPage() {
  return <InfoPage title="Business Benefits" intro="Help nearby shoppers find your store and buy from it." sections={sections} />;
}
