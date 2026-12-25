import type { Metadata } from "next";
import Link from "next/link";
import InfoPage, { type Section } from "@/app/components/info/InfoPage";
import { siteConfig } from "@/app/config/site";

export const metadata: Metadata = { title: "Terms and Conditions", description: "The terms for shopping, selling and delivery on Corisio." };

const email = <a href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a>;

const sections: Section[] = [
  { id: "accept", title: "Using Corisio", body: <p>By using Corisio you agree to these terms and our <Link href="/privacy">Privacy Policy</Link>. You must be at least 18, give accurate information, keep your password safe and tell us promptly about unauthorised use of your account.</p> },
  { id: "role", title: "Our role", body: <p>Corisio helps you find stores and order from them. Each store is an independent business, responsible for its products, descriptions, prices, stock, quality and legal compliance. Distances, directions and opening hours are estimates; confirm before travelling.</p> },
  { id: "orders", title: "Orders and payment", body: <><p>Each order is with one store. Prices are in Naira, and any delivery fee is shown before you pay. Payments are processed by Paystack. An order is confirmed once payment succeeds.</p><p>If an item is unavailable or a price was plainly wrong, the order may be cancelled and any amount paid for it refunded.</p></> },
  { id: "delivery", title: "Delivery and pickup", body: <p>Delivery is available in Abuja through Big Energy Logistics. Delivery times are estimates. Give a correct address and reachable phone number; a failed attempt caused by wrong details may attract another delivery fee. Check your items on receipt. See <Link href="/delivery">Delivery</Link>.</p> },
  { id: "returns", title: "Cancellations, returns and refunds", body: <><p>You can cancel in your account while the order is still pending. After that, contact us; cancellation may not be possible once it is dispatched.</p><p>Request a return for damaged, wrong, expired or faulty items within the store’s return window (usually 7 days). Report spoiled or perishable items on the day you receive them. Approved refunds go to your original payment method, and bank processing times vary. Nothing here limits your rights under the Federal Competition and Consumer Protection Act 2018.</p></> },
  { id: "stores", title: "Terms for store owners", body: <ul>
    <li>Provide true business and verification documents and have the right to sell what you list.</li>
    <li>Keep prices and stock current, and honour confirmed orders.</li>
    <li>Do not list illegal, counterfeit, expired or restricted goods.</li>
    <li>Corisio deducts its commission from sales. Earnings become withdrawable after a holding period, and refunds are deducted from your balance.</li>
    <li>Use customer data only to fulfil their orders.</li>
  </ul> },
  { id: "conduct", title: "Acceptable use", body: <p>Do not commit fraud, post false or abusive content, scrape or disrupt the service, or access accounts or data that are not yours. We may remove content, or suspend or close accounts, for breaches.</p> },
  { id: "content", title: "Content and ownership", body: <p>The Corisio name, design and software belong to Corisio. You keep ownership of what you upload and permit us to display it to operate and promote the service.</p> },
  { id: "liability", title: "Liability", body: <p>We work to keep Corisio available but do not promise it will be uninterrupted or error free. To the extent the law allows, we are not liable for indirect losses, and our liability for an order is limited to what you paid for it. This does not exclude liability that cannot legally be excluded.</p> },
  { id: "law", title: "Disputes and changes", body: <p>Contact {email} first so we can try to resolve a complaint. Nigerian law applies, and Nigerian courts have jurisdiction. We may update these terms; the date above shows the current version.</p> },
];

export default function TermsPage() {
  return <InfoPage title="Terms and Conditions" intro="The rules for shopping, selling and delivery on Corisio." updated="24 December 2026" sections={sections} />;
}
