import type { Metadata } from "next";
import InfoPage, { type Section } from "@/app/components/info/InfoPage";
import { siteConfig } from "@/app/config/site";

export const metadata: Metadata = { title: "Privacy Policy", description: "How Corisio collects, uses and protects your personal data." };

const email = <a href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a>;

const sections: Section[] = [
  { id: "who", title: "Who we are", body: <p>Corisio runs a store discovery and shopping platform from Abuja, Nigeria, and is the data controller for the data described here, under the Nigeria Data Protection Act 2023. Contact our privacy team at {email} or {siteConfig.phone}.</p> },
  { id: "collect", title: "What we collect", body: <ul>
    <li>Account details: name, email, phone number and a protected (hashed) password, or your name, email and picture from Google sign-in.</li>
    <li>Location: if you allow it, your device’s approximate coordinates, saved in your browser and sent with requests so we can show the closest stores and products first.</li>
    <li>Shopping details: delivery addresses, cart, orders, returns, ratings and messages to support.</li>
    <li>Payment details: transaction reference, amount, status and limited card or bank information returned by Paystack. We do not receive your full card number or PIN.</li>
    <li>Store owners: business profile and location, CAC certificate, owner ID, proof of address and payout bank account.</li>
    <li>Security records: sign-ins and account activity.</li>
  </ul> },
  { id: "use", title: "Why we use it", body: <ul>
    <li>To perform our contract with you: run your account, process orders, deliver them and pay stores.</li>
    <li>With your consent: use your location and send optional marketing or push notifications. You can withdraw consent at any time.</li>
    <li>To meet legal duties: keep financial records and answer lawful requests.</li>
    <li>For our legitimate interests: verify stores, prevent fraud, secure and improve the service.</li>
  </ul> },
  { id: "share", title: "Who receives it", body: <><p>We do not sell your personal data. We share only what is needed with:</p><ul>
    <li>The store you order from.</li>
    <li>Big Energy Logistics, for deliveries in Abuja: your name, phone number, delivery address and order reference.</li>
    <li>Service providers: Paystack (payments), Cloudinary (images), our email provider, Google (sign-in), and our hosting and map providers.</li>
    <li>Regulators, courts or law enforcement where the law requires it.</li>
  </ul><p>Some providers process data outside Nigeria. Where they do, we rely on the safeguards the Act permits.</p></> },
  { id: "keep", title: "Storage and security", body: <p>We keep data while your account is open and afterwards only as long as needed for legal, tax, fraud prevention or dispute purposes, then delete or anonymise it. We limit access and use technical safeguards, but no system is completely secure. We will report data breaches as the law requires.</p> },
  { id: "browser", title: "Cookies and browser storage", body: <p>We use cookies to keep you signed in, and browser storage to remember your cart and location. You can clear or block these in your browser, though some features may stop working.</p> },
  { id: "rights", title: "Your rights", body: <><p>You may ask to see, correct, delete or receive a copy of your data, restrict or object to its use, or withdraw consent. Email {email}. We may first confirm your identity.</p><p>If you are not satisfied, you may complain to the Nigeria Data Protection Commission (<a href="https://ndpc.gov.ng">ndpc.gov.ng</a>).</p></> },
  { id: "changes", title: "Children and changes", body: <p>Corisio is for people aged 18 and over. We will update the date above when this policy changes, and tell you about significant changes.</p> },
];

export default function PrivacyPage() {
  return <InfoPage title="Privacy Policy" intro="What we collect, why we need it and the choices you have." updated="24 December 2026" sections={sections} />;
}
