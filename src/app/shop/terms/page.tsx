import type { Metadata } from "next";
import Link from "next/link";
import { LegalDoc, WhoWeAre, type LegalSection } from "@/components/LegalDoc";
import { LEGAL } from "@/lib/legal";
import { PRODUCTS, formatPrice } from "@/lib/products";

export const metadata: Metadata = {
  title: "Shop terms",
  description: "The terms for buying LocalPT's downloadable training and nutrition plans: prices, downloads, cancellation, refunds and your rights.",
  alternates: { canonical: "/shop/terms" },
};

const mail = <a href={`mailto:${LEGAL.email}`}>{LEGAL.email}</a>;

const sections: LegalSection[] = [
  {
    id: "about",
    title: "About these terms",
    body: (
      <>
        <p>
          These terms apply when you buy a plan or guide from the {LEGAL.tradingName} shop. Please read them before you buy.
          By ticking the boxes at checkout and paying, you agree to them. They don’t affect your legal rights as a consumer.
        </p>
        <WhoWeAre />
      </>
    ),
  },
  {
    id: "products",
    title: "What you’re buying",
    body: (
      <>
        <p>
          Our plans are digital content: PDF files you download and keep, for your own personal use. Each product page
          describes what’s inside and shows sample pages. We currently sell:
        </p>
        <ul>
          {PRODUCTS.map((p) => (
            <li key={p.slug}><Link href={`/shop/${p.slug}`}>{p.name}</Link>, {formatPrice(p.price)}</li>
          ))}
        </ul>
        <p>
          You’ll need a device that can open PDF files. Plans are written in English and are general, not tailored to you.
          They are not physical products and nothing is posted.
        </p>
      </>
    ),
  },
  {
    id: "prices",
    title: "Prices and payment",
    body: (
      <>
        <p>
          Prices are in pounds sterling and are the full price you pay. {LEGAL.vatNumber
            ? <>They include VAT.</>
            : <>We are not registered for VAT, so no VAT is charged.</>} There are no delivery charges.
        </p>
        <p>
          Payment is taken by Stripe, our payment provider, by card or the other methods shown at checkout. We never see or
          store your full card details. If we ever show a wrong price by obvious mistake, we’ll tell you and you can choose
          to go ahead at the right price or have a full refund.
        </p>
        <p>Promotion codes can only be used at checkout, once each, and have no cash value.</p>
      </>
    ),
  },
  {
    id: "uk",
    title: "UK customers only",
    body: (
      <p>
        We only sell to customers in the United Kingdom, and you must be 18 or over to buy. You confirm this at checkout and
        we ask for your billing address. If a payment comes from a billing address outside the UK, we cancel the order and
        refund the full amount automatically, and no download is provided.
      </p>
    ),
  },
  {
    id: "contract",
    title: "Your order and our contract",
    body: (
      <p>
        Our contract with you starts when your payment is confirmed and your download is made available to you. Stripe
        emails you a receipt as confirmation, which includes a link to download your plan again. If we can’t accept your
        order (for example, because payment fails or the order is from outside the UK), you won’t be charged, or we’ll
        refund you in full.
      </p>
    ),
  },
  {
    id: "download",
    title: "Getting your download",
    body: (
      <>
        <p>
          Straight after payment you’ll see a download button. Your receipt email also has a link so you can download it
          again later. Please save a copy to your device.
        </p>
        <p>
          If you can’t download your plan, or a file won’t open, email {mail} with your receipt and we’ll send it to you or
          refund you.
        </p>
      </>
    ),
  },
  {
    id: "cancel",
    title: "Your right to cancel",
    body: (
      <>
        <p>
          Under the Consumer Contracts (Information, Cancellation and Additional Charges) Regulations 2013 you normally have
          14 days to change your mind about something bought online.
        </p>
        <p>
          For digital content, that right ends once the download starts being supplied, as long as you asked for it
          straight away and agreed that you’d lose the right to cancel. At checkout we ask you to tick a box to say exactly
          that, and we confirm it in your receipt. So once your download is available, you can’t cancel just because you’ve
          changed your mind.
        </p>
        <p>
          If you haven’t been given access to the download yet (for example, payment went through but the download didn’t
          appear), you can still cancel within 14 days by emailing {mail} and we’ll refund you in full within 14 days.
        </p>
      </>
    ),
  },
  {
    id: "faulty",
    title: "If something is wrong with your plan",
    body: (
      <>
        <p>
          Under the Consumer Rights Act 2015, digital content must be of satisfactory quality, fit for purpose and as
          described. If your plan isn’t (for example, the file is corrupted, pages are missing, or it isn’t what the product
          page described), email {mail} and tell us what’s wrong. We’ll:
        </p>
        <ul>
          <li>send you a working copy, or put it right, within a reasonable time and at no cost to you; or</li>
          <li>if we can’t, give you a price reduction, which can be a full refund.</li>
        </ul>
        <p>
          If faulty content from us damages your device or other digital content, and that’s because we didn’t use
          reasonable care and skill, we’ll repair the damage or compensate you. Refunds go back to the card or account you
          paid with, within 14 days of us agreeing one.
        </p>
      </>
    ),
  },
  {
    id: "health",
    title: "Health and safety",
    body: (
      <>
        <p>
          Our plans give general fitness and healthy-eating information for healthy adults. They are not medical advice,
          are not a substitute for a qualified professional who knows you, and don’t promise any particular result.
        </p>
        <p>
          Check with your GP or another qualified health professional before starting if you have a medical condition, an
          injury, take regular medication, are pregnant or have recently given birth, or haven’t exercised for a long time.
          Stop and get advice if you feel pain, dizziness, chest discomfort or unusual breathlessness. Follow the warm-up
          and safety guidance in each plan.
        </p>
      </>
    ),
  },
  {
    id: "licence",
    title: "Using your plan",
    body: (
      <p>
        The plans are © {LEGAL.entity ?? LEGAL.tradingName} trading as {LEGAL.tradingName}. When you buy one, we give you a
        personal, non-transferable licence to download, print and use it yourself. Please don’t copy, share, upload,
        resell or publish it, or use it to train paying clients. If you break this, we may end your licence.
      </p>
    ),
  },
  {
    id: "liability",
    title: "Our responsibility to you",
    body: (
      <>
        <p>
          We are responsible for loss or damage you suffer that is a foreseeable result of us breaking these terms or not
          using reasonable care and skill. We are not responsible for loss that wasn’t foreseeable, or for business losses,
          because the plans are for personal use only.
        </p>
        <p>
          Nothing in these terms limits our responsibility for death or personal injury caused by our negligence, for fraud,
          or for anything else the law doesn’t allow us to limit, including your rights under the Consumer Rights Act 2015.
        </p>
      </>
    ),
  },
  {
    id: "complaints",
    title: "Questions and complaints",
    body: (
      <p>
        If you have a question or a problem, email {mail}. We aim to reply within 2 working days and to sort things out
        within 14 days. If we can’t agree, you can get free advice from Citizens Advice (citizensadvice.org.uk, or Advice
        Direct Scotland in Scotland), and you can take a claim to court. We don’t use an alternative dispute resolution
        scheme.
      </p>
    ),
  },
  {
    id: "law",
    title: "Changes and the law that applies",
    body: (
      <>
        <p>
          We may update these terms from time to time. The terms that apply to your purchase are the ones on this page when
          you bought it.
        </p>
        <p>
          These terms are governed by the law of England and Wales. If you live in Scotland or Northern Ireland, you can
          bring a claim in your local courts and your local consumer law also protects you. How we use your information is
          explained in our <Link href="/privacy">privacy notice</Link>.
        </p>
      </>
    ),
  },
];

export default function ShopTerms() {
  return (
    <LegalDoc
      title="Shop terms"
      intro={<>The deal when you buy one of our plans: what you get, how downloads work, and your rights if something goes wrong.</>}
      sections={sections}
      related={[
        { href: "/shop", label: "Back to the shop" },
        { href: "/privacy", label: "Privacy notice" },
        { href: "/profile-terms", label: "Profile terms" },
      ]}
    />
  );
}
