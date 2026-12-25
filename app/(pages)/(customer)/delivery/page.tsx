import type { Metadata } from "next";
import Link from "next/link";
import InfoPage, { type Section } from "@/app/components/info/InfoPage";
import { siteConfig } from "@/app/config/site";

export const metadata: Metadata = { title: "Delivery in Abuja", description: "Corisio delivery in Abuja, powered by Big Energy Logistics." };

const email = <a href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a>;

const sections: Section[] = [
  { id: "how", title: "How delivery works", body: <ol className="list-decimal space-y-2 pl-5">
    <li>Choose a store, add items to its cart and select delivery.</li>
    <li>Enter your Abuja address and phone number, check the fee and pay.</li>
    <li>The store packs your order.</li>
    <li>Big Energy Logistics collects it and brings it to you.</li>
    <li>Check your items when they arrive.</li>
  </ol> },
  { id: "area", title: "Where we deliver", body: <p>Delivery currently covers Abuja. Not sure about your area? <a href="https://wa.me/2348147702684">Ask us on WhatsApp</a> before ordering. You can also choose pickup where a store offers it.</p> },
  { id: "fees", title: "Fees and timing", body: <p>The delivery fee is shown at checkout before you pay. Arrival time depends on the store, distance, traffic and weather. Follow your order’s progress under <Link href="/orders">My orders</Link>.</p> },
  { id: "tips", title: "Help your rider find you", body: <p>Add a nearby landmark to your address and keep your phone on.</p> },
  { id: "problem", title: "If something goes wrong", body: <p>For late, missing or damaged orders, email {email} or call {siteConfig.phone} with your order number. Our <Link href="/terms#returns">returns terms</Link> apply.</p> },
];

export default function DeliveryPage() {
  return <InfoPage title="Delivery in Abuja" intro="Order from a local store and have it brought to you. Delivery is powered by Big Energy Logistics." sections={sections} />;
}
