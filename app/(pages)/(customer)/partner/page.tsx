import type { Metadata } from "next";
import Link from "next/link";
import InfoPage, { type Section } from "@/app/components/info/InfoPage";
import { siteConfig } from "@/app/config/site";

export const metadata: Metadata = { title: "Partner With Us", description: "List your store or work with Corisio in Abuja." };

const email = <a href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a>;

const sections: Section[] = [
  { id: "stores", title: "Stores and supermarkets", body: <><p>Show nearby shoppers where you are and what you sell, take orders and offer promotions. To get verified, have these ready:</p><ul>
    <li>CAC certificate</li>
    <li>Owner’s ID</li>
    <li>Proof of business address</li>
  </ul><p><Link href="/store/setup">Set up your store</Link></p></> },
  { id: "brands", title: "Brands and distributors", body: <p>Work with participating stores on offers and make your products easier to find. <a href={`mailto:${siteConfig.email}?subject=Brand%20partnership`}>Email us about a brand partnership</a>.</p> },
  { id: "others", title: "Delivery and community partners", body: <p>Big Energy Logistics powers our Abuja delivery. Market associations, estates and other organisations that want to work with us can <a href={`mailto:${siteConfig.email}?subject=Partnership`}>send a proposal</a>.</p> },
  { id: "talk", title: "Talk to us", body: <p>Call {siteConfig.phone}, <a href="https://wa.me/2348147702684">chat on WhatsApp</a> or write to {email}.</p> },
];

export default function PartnerPage() {
  return <InfoPage title="Partner With Us" intro="Help people in Abuja find and buy from businesses near them." sections={sections} />;
}
