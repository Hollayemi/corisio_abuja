import type { Metadata } from "next";
import Link from "next/link";
import InfoPage, { type Section } from "@/app/components/info/InfoPage";
import { siteConfig } from "@/app/config/site";

export const metadata: Metadata = { title: "Business Pricing", description: "How Corisio charges stores." };

const email = <a href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a>;

const sections: Section[] = [
  { id: "commission", title: "Commission on online sales", body: <><p>Corisio charges a commission on orders placed and paid through the platform. The rate depends on the product category, and we confirm yours before you start selling.</p><p>It is calculated on the value of the items after discounts, not on the delivery fee.</p></> },
  { id: "walkin", title: "Walk-in customers", body: <p>We take no commission on sales you make in your shop, even if the customer found you on Corisio.</p> },
  { id: "payouts", title: "Getting paid", body: <p>Earnings are recorded when a paid order is delivered. After any holding period, request a withdrawal to your Nigerian bank account from your dashboard.</p> },
  { id: "refunds", title: "Refunds", body: <p>If an order is refunded, the sale is taken out of your balance and the commission on it is returned to you.</p> },
  { id: "rate", title: "Ask for your rate", body: <p>Email {email} or <a href="https://wa.me/2348147702684">message us on WhatsApp</a> before you <Link href="/store/setup">set up your store</Link>.</p> },
];

export default function PricingPage() {
  return <InfoPage title="Business Pricing" intro="You pay commission when you sell through Corisio." sections={sections} />;
}
