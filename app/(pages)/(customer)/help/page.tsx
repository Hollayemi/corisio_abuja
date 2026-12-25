import type { Metadata } from "next";
import Link from "next/link";
import InfoPage, { type Section } from "@/app/components/info/InfoPage";
import { siteConfig } from "@/app/config/site";

export const metadata: Metadata = { title: "Help and Support", description: "Answers about shopping, orders, delivery and selling on Corisio." };

const email = <a href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a>;

function Faq({ items }: { items: [string, React.ReactNode][] }) {
  return (
    <div className="divide-y divide-neutral-200 border-y border-neutral-200">
      {items.map(([q, a]) => (
        <details key={q} className="py-3">
          <summary className="cursor-pointer font-medium text-neutral-800">{q}</summary>
          <div className="mt-2">{a}</div>
        </details>
      ))}
    </div>
  );
}

const sections: Section[] = [
  { id: "shopping", title: "Finding stores", body: <Faq items={[
    ["How do I find stores near me?", <p key="a">Open <Link href="/nearby">Nearby Stores</Link> and allow location access.</p>],
    ["Why are distances missing or wrong?", <p key="a">Check that location is allowed for Corisio in your browser and turned on for your device. Distances are estimates.</p>],
  ]} /> },
  { id: "orders", title: "Orders and payment", body: <Faq items={[
    ["Can I order from two stores at once?", <p key="a">Your cart can hold items from several stores, but you check out each store separately.</p>],
    ["Where is my order?", <p key="a">Open <Link href="/orders">My orders</Link> to see its progress.</p>],
    ["I paid but my order has not updated.", <p key="a">Do not pay again yet. Send us your order number and payment reference so we can check.</p>],
    ["Can I cancel or return an order?", <p key="a">See our <Link href="/terms#returns">cancellation and returns terms</Link>.</p>],
  ]} /> },
  { id: "delivery", title: "Delivery", body: <Faq items={[
    ["Where do you deliver?", <p key="a">Abuja, through Big Energy Logistics. See <Link href="/delivery">Delivery</Link>.</p>],
    ["How much does it cost?", <p key="a">The fee is shown at checkout before you pay.</p>],
  ]} /> },
  { id: "account", title: "Your account", body: <Faq items={[
    ["I forgot my password.", <p key="a">Choose “Forgot password” on the sign-in form and follow the email.</p>],
    ["How do I delete my account or data?", <p key="a">Email {email}. See our <Link href="/privacy#rights">Privacy Policy</Link>.</p>],
  ]} /> },
  { id: "sellers", title: "Store owners", body: <Faq items={[
    ["How do I list my store?", <p key="a"><Link href="/store/setup">Set up your store</Link>, then submit your documents for verification.</p>],
    ["When can I withdraw my earnings?", <p key="a">After an order is delivered and any holding period has passed. See Earnings in your dashboard.</p>],
  ]} /> },
  { id: "contact", title: "Contact us", body: <p>Email {email}, call {siteConfig.phone} or <a href="https://wa.me/2348147702684">chat on WhatsApp</a>. Include your order number if you have one.</p> },
];

export default function HelpPage() {
  return <InfoPage title="Help and Support" intro="Quick answers, and how to reach us." sections={sections} />;
}
