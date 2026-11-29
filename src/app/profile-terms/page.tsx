import type { Metadata } from "next";
import Link from "next/link";
import { LegalDoc, WhoWeAre, type LegalSection } from "@/components/LegalDoc";
import { LEGAL } from "@/lib/legal";

export const metadata: Metadata = {
  title: "Profile terms",
  description: "The terms for trainers who subscribe to a LocalPT profile: what's included, the monthly price, payment, cancelling, content and responsibilities.",
  alternates: { canonical: "/profile-terms" },
};

const mail = <a href={`mailto:${LEGAL.email}`}>{LEGAL.email}</a>;

const sections: LegalSection[] = [
  {
    id: "about",
    title: "About these terms",
    body: (
      <>
        <p>
          These terms apply when a trainer, instructor or studio (“you”) subscribes to a {LEGAL.tradingName} profile. By
          completing the subscription checkout you agree to them. They are a business agreement: you subscribe in the
          course of your business, so consumer cancellation rights don’t apply, but you can cancel at any time anyway (see
          section 05).
        </p>
        <WhoWeAre />
        <p>
          A free listing doesn’t need a subscription and isn’t covered by these terms. Free listings are explained in our{" "}
          <Link href="/privacy#trainers">privacy notice</Link>.
        </p>
      </>
    ),
  },
  {
    id: "service",
    title: "What you get",
    body: (
      <>
        <p>
          A profile is a personal service. There is no login. Instead, after you subscribe we get in touch, ask what you’d
          like on your page, and build and update it for you. Depending on what you send us, it can include:
        </p>
        <ul>
          <li>photos and videos (videos are shown from your YouTube or Vimeo);</li>
          <li>your prices, shown with the date you last confirmed them;</li>
          <li>client reviews you supply, clearly labelled as supplied by you, shown alongside reviews left on our site;</li>
          <li>workouts, text about you and your services, and whether you’re taking new clients;</li>
          <li>an enquiry form in place of the “visit website” link, with enquiries emailed to you; and</li>
          <li>a page without our shop advert or a list of other nearby trainers.</li>
        </ul>
        <p>
          We aim to make changes you ask for within 5 working days. We decide the design and layout of the site, and we may
          improve or change features over time as long as the service stays substantially the same.
        </p>
      </>
    ),
  },
  {
    id: "no-guarantee",
    title: "What we don’t promise",
    body: (
      <p>
        We work hard to bring people to the site, but we can’t guarantee any number of visitors, enquiries or clients, or
        any position in search results on our site or on Google. Paying for a profile doesn’t change how we order trainers
        in our search results unless we tell you otherwise, and it doesn’t change the reviews we publish about you.
      </p>
    ),
  },
  {
    id: "price",
    title: "Price and payment",
    body: (
      <>
        <p>
          A profile costs £14.99 a month when you sign up online through our{" "}
          <Link href="/register">Register as a trainer</Link> page. If we agree a different monthly price with you
          directly, for example on the phone, we send you your own payment link at that price. Either way, the price you
          pay is the one shown on the Stripe payment page and on your receipts, and it stays the same unless we change it
          as described below.{" "}
          {LEGAL.vatNumber ? "Prices include VAT." : "We are not registered for VAT, so no VAT is added."}{" "}
          Payment is taken by Stripe, by card, at the start of each monthly period, starting on the day you subscribe.
          Stripe emails you a receipt each month.
        </p>
        <p>
          If a payment fails, Stripe will try again over the following days. If it still can’t be taken, we may pause your
          profile’s paid features until it is paid, and end the subscription if it remains unpaid after 14 days.
        </p>
        <p>
          We may change the price, but we’ll give you at least 30 days’ notice by email first. If you don’t want to pay the
          new price you can cancel before it starts.
        </p>
      </>
    ),
  },
  {
    id: "cancel",
    title: "Cancelling",
    body: (
      <>
        <p>
          There is no minimum term. You can cancel at any time by emailing {mail}. Your subscription ends at the end of the
          monthly period you’ve already paid for, and you won’t be charged again. We don’t refund part months.
        </p>
        <p>
          When your subscription ends, your page goes back to a free listing within 14 days, using only public business
          information, unless you ask us to remove your listing completely. We take down the photos, videos and other
          content you sent us, and delete it within 3 months.
        </p>
        <p>
          We can end your subscription by giving you at least 30 days’ notice, and refund any payment for time after it
          ends. We can end it straight away if you seriously break these terms, for example by sending us content that is
          false, misleading or unlawful.
        </p>
      </>
    ),
  },
  {
    id: "content",
    title: "Your content",
    body: (
      <>
        <p>
          You keep ownership of everything you send us. You give us permission to edit (for size, layout and length),
          publish and display it on {LEGAL.tradingName} and in our own promotion of your profile, for as long as you
          subscribe and for a reasonable time afterwards to remove it.
        </p>
        <p>When you send us content, you confirm that:</p>
        <ul>
          <li>you own it or have permission to let us publish it, including photos and videos taken by someone else;</li>
          <li>anyone who can be identified in it has agreed to appear, and a parent or guardian has agreed for anyone under 18;</li>
          <li>every client review is genuine, from a real client, is copied accurately, and isn’t chosen in a way that hides genuine negative reviews, and you haven’t paid or rewarded anyone for a positive review;</li>
          <li>before and after photos, results and health information about clients are shared with the client’s explicit written consent;</li>
          <li>your qualifications, insurance, experience and prices are true and up to date, and you’ll tell us when they change; and</li>
          <li>none of it is misleading or breaks advertising rules (such as the CAP Code), or anyone’s rights.</li>
        </ul>
        <p>
          We may refuse, edit or remove content that we reasonably think doesn’t meet these points. You agree to cover our
          reasonable costs if someone makes a claim against us because content you sent us broke these points.
        </p>
      </>
    ),
  },
  {
    id: "enquiries",
    title: "Enquiries and client data",
    body: (
      <p>
        When someone uses the enquiry form on your page, we email their name, contact details and message to the address you
        give us, and keep a copy. Once you receive it, you are responsible for that person’s information as a separate
        controller under UK data protection law: only use it to reply to their enquiry and provide your services, keep it
        secure, and don’t add them to marketing without their consent. If an enquiry can’t be delivered, we may contact you
        another way.
      </p>
    ),
  },
  {
    id: "your-business",
    title: "Your business is your own",
    body: (
      <p>
        {LEGAL.tradingName} is a directory. We don’t employ you, act as your agent, or check or supervise your sessions. Any
        agreement for training is between you and your client. You are responsible for holding the qualifications and
        insurance your work needs and for keeping your clients safe.
      </p>
    ),
  },
  {
    id: "liability",
    title: "Our responsibility",
    body: (
      <>
        <p>
          We will provide the service with reasonable care and skill. The site may sometimes be unavailable for maintenance
          or reasons outside our control, and we’re not responsible for delays or failures caused by things outside our
          reasonable control.
        </p>
        <p>
          We are not responsible for lost business, lost profits or lost opportunities, or for any loss we couldn’t
          reasonably have foreseen. Our total responsibility to you under these terms is limited to the amount you paid us
          in the 12 months before the claim. Nothing in these terms limits responsibility for death or personal injury caused
          by negligence, for fraud, or for anything else the law doesn’t allow to be limited.
        </p>
      </>
    ),
  },
  {
    id: "general",
    title: "Changes and the law that applies",
    body: (
      <>
        <p>
          We may update these terms. We’ll email you at least 30 days before any change that affects you in an important
          way, and you can cancel before it applies. How we use your information is explained in our{" "}
          <Link href="/privacy">privacy notice</Link>.
        </p>
        <p>
          These terms are governed by the law of England and Wales, and the courts of England and Wales can decide any
          dispute. If you have a complaint, please email {mail} first and we’ll try to sort it out quickly.
        </p>
      </>
    ),
  },
];

export default function ProfileTerms() {
  return (
    <LegalDoc
      title="Profile terms"
      intro={<>For trainers who subscribe to a monthly {LEGAL.tradingName} profile: what’s included, how payment and cancelling work, and the rules for what goes on your page.</>}
      sections={sections}
      related={[
        { href: "/privacy", label: "Privacy notice" },
        { href: "/shop/terms", label: "Shop terms" },
      ]}
    />
  );
}
