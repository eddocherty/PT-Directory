import type { Metadata } from "next";
import Link from "next/link";
import { LegalDoc, WhoWeAre, type LegalSection } from "@/components/LegalDoc";
import { LEGAL } from "@/lib/legal";

export const metadata: Metadata = {
  title: "Privacy notice",
  description: "How LocalPT collects, uses and protects personal information, including trainer listings, enquiries, reviews, shop orders and profile subscriptions.",
  alternates: { canonical: "/privacy" },
};

const mail = <a href={`mailto:${LEGAL.email}`}>{LEGAL.email}</a>;

const sections: LegalSection[] = [
  {
    id: "who",
    title: "Who we are",
    body: (
      <>
        <p>
          {LEGAL.tradingName} is a UK directory that helps people find independent personal trainers, Pilates
          instructors and small fitness studios. This notice explains what personal information we collect, why, who we
          share it with, how long we keep it and what your rights are.
        </p>
        <WhoWeAre />
        <p>
          We are the “controller” of the personal information described here under the UK General Data Protection
          Regulation (UK GDPR) and the Data Protection Act 2018. We don’t have a Data Protection Officer because the law
          doesn’t require one for a business of our size, so please contact us directly at {mail} with any question.
        </p>
      </>
    ),
  },
  {
    id: "summary",
    title: "The short version",
    body: (
      <ul>
        <li>Visitors don’t need an account and we don’t set tracking or advertising cookies.</li>
        <li>We only collect what you type into a form (an enquiry, a review, a removal request, a sample request) or what you give when you pay.</li>
        <li>Trainer listings use business information trainers have already made public. Any trainer can ask us to correct or remove their listing at any time.</li>
        <li>We never sell personal information and never share it for other companies’ marketing.</li>
        <li>Payments are handled by Stripe. We never see or store your full card details.</li>
      </ul>
    ),
  },
  {
    id: "trainers",
    title: "Trainers listed on the site",
    body: (
      <>
        <p>
          If you are a trainer with a free listing, we did not get your information from you, so the law asks us to tell
          you where it came from and what we do with it.
        </p>
        <h3>What we hold</h3>
        <p>
          Your business or trading name, your name where it is part of how you present your business, the town or area you
          work in, the services, training styles and specialisms you advertise, qualifications and experience you have
          published, whether you offer online or home-visit sessions, a link to your website and any business contact
          details you publish. We write a short description of your services in our own words from that information.
        </p>
        <h3>Where it came from</h3>
        <p>
          Publicly available sources: your own business website, and public business listings and class finders where you
          or your business chose to be listed. We record the source of each listing. We do not take information from private
          social media profiles, we don’t copy your photos, and we never collect home addresses, health information or
          anything about your private life.
        </p>
        <h3>Why, and our lawful basis</h3>
        <p>
          We rely on legitimate interests (UK GDPR Article 6(1)(f)). Our interest, and the public’s, is in a free, easy way
          to find local trainers, and yours is in being found by new clients. We think the impact on you is low because the
          information is business information you chose to publish for exactly that purpose, we only show what is relevant,
          and you can object at any time. You can ask us for a copy of our assessment.
        </p>
        <h3>Your choices</h3>
        <p>
          You can ask us to correct or remove your listing using the{" "}
          <Link href="/remove">remove or correct a listing</Link> form, or by email. If you ask us to remove it, we take it
          down once we have confirmed the request is from you, normally within 2 working days, and we keep a short note
          (your name, business name and website) so we don’t list you again by mistake.
        </p>
        <p>
          We may also contact you at your published business email or phone number to tell you about your listing or our
          paid profile service. You can tell us to stop at any time and we will.
        </p>
      </>
    ),
  },
  {
    id: "paid-trainers",
    title: "Trainers with a paid profile",
    body: (
      <>
        <p>
          If you subscribe to a {LEGAL.tradingName} profile, we also hold your billing name and email (through Stripe), the
          email address you want enquiries sent to, and anything you send us to publish: photos, videos, prices, client
          reviews, workouts and text. We use it to run your subscription and build and update your page. Our lawful basis is
          the contract between us (Article 6(1)(b)), plus our legal duty to keep financial records (Article 6(1)(c)).
        </p>
        <p>
          You are responsible for having permission to share anything you send us that is about other people, such as
          clients in photos or reviews. See the <Link href="/profile-terms">profile terms</Link>.
        </p>
      </>
    ),
  },
  {
    id: "visitors",
    title: "What visitors tell us",
    body: (
      <>
        <h3>Enquiries to a trainer</h3>
        <p>
          Some trainers with a paid profile have an enquiry form. When you use it we store your name, email, phone number
          (if you give it), your main goal and your message, and email them to that trainer so they can reply to you
          directly. Our lawful basis is legitimate interests: passing on a message you asked us to send. Once the trainer has
          your message they are responsible for how they use it, as a separate controller. Please don’t include health
          details you would rather discuss in person.
        </p>
        <h3>Reviews</h3>
        <p>
          When you write a review we store your name, email, star rating and review, and email a copy to our own inbox so
          we can check it. Nothing is published until we have approved it, and we may email you to confirm it is genuine. Your name, rating, review and the date are shown publicly;
          your email is never shown. Our lawful basis is legitimate interests: publishing honest, checked reviews. You can
          ask us to remove your review at any time.
        </p>
        <h3>Removal and correction requests</h3>
        <p>
          We store your name, email, the listing and your message so we can act on the request and show we did. Lawful
          basis: our legal obligation to respond to data protection requests, and legitimate interests.
        </p>
        <h3>Free plan samples and emails</h3>
        <p>
          If you ask for free sample pages of a plan, we store your email address, which plan you asked about, the page you
          were on and the date. We only send you emails about new plans and articles if you tick the box to say yes (your
          consent, Article 6(1)(a)). Every email has an unsubscribe link, and you can withdraw consent at any time by
          emailing us or at localpt.co.uk/unsubscribe. If you don’t tick the box we won’t send you marketing.
        </p>
        <p>
          If you sign up for our New Year emails, we store your email address, the page you signed up on and the date,
          and send you a short series of emails about getting started, with our plans and trainers mentioned along the way
          (your consent, Article 6(1)(a)). You can unsubscribe at any time from any email or at localpt.co.uk/unsubscribe.
        </p>
        <h3>Searching</h3>
        <p>
          When you search by postcode or town, we look it up with postcodes.io (a free UK service) to find nearby trainers.
          We don’t store the postcode against you.
        </p>
      </>
    ),
  },
  {
    id: "buyers",
    title: "Shop orders",
    body: (
      <p>
        When you buy a plan, Stripe collects your name, email, billing address and card details to take payment. We receive
        your name, email, billing country, what you bought and the amount, and we use them to give you your download, send
        your receipt (with a link to download again), check the order is from the UK, handle refunds and keep accounts. We
        never see your full card number. Lawful basis: the contract with you (Article 6(1)(b)) and our legal duty to keep
        tax and accounting records (Article 6(1)(c)). Stripe also uses your information to prevent fraud, under its own{" "}
        <a href="https://stripe.com/gb/privacy" target="_blank" rel="noopener noreferrer">privacy policy</a>.
      </p>
    ),
  },
  {
    id: "stats",
    title: "Visitor statistics",
    body: (
      <p>
        We count page visits so we know which pages and trainers people find useful. We record the page, the website that
        sent you (if any), your country, your device type and whether the visit looks like a bot. We don’t store IP
        addresses. Instead we make a code from your connection details and a secret that changes every day, so a visit can
        be counted once per day but can’t be linked back to you or followed from one day to the next. We also use Vercel Web
        Analytics, which works the same cookie-free way. Lawful basis: legitimate interests in running and improving the
        site.
      </p>
    ),
  },
  {
    id: "cookies",
    title: "Cookies",
    body: (
      <>
        <p>
          We don’t use cookies or similar technology to track visitors or show adverts, so we don’t need to ask you to
          accept any.
        </p>
        <ul>
          <li>Our own team gets a cookie to log in to our admin area, and one that keeps our own visits out of the statistics. Visitors never get these.</li>
          <li>Stripe’s checkout pages are run by Stripe and use cookies that are needed to take payment safely and prevent fraud.</li>
          <li>Some paid profiles include videos from YouTube or Vimeo. We use their privacy-enhanced players (youtube-nocookie.com and Vimeo’s “do not track” mode), but once you press play, those companies may store information on your device under their own policies.</li>
          <li>Some pages may show links to shops marked “Ad”. If you click one, the affiliate network (Awin) and the shop may store a cookie on your device, on their own websites, to record that you came from us so we can be paid a commission. That happens under their own privacy policies, and we don’t receive your name or what you bought.</li>
        </ul>
      </>
    ),
  },
  {
    id: "sharing",
    title: "Who we share it with",
    body: (
      <>
        <p>
          We use these service providers (“processors”) to run the site. They may only use your information to provide
          their service to us, under a contract that protects it.
        </p>
        <table>
          <thead><tr><th>Provider</th><th>What for</th><th>Where</th></tr></thead>
          <tbody>
            <tr><td>Supabase</td><td>Our database (listings, enquiries, reviews, requests, sign-ups)</td><td>EU (Frankfurt)</td></tr>
            <tr><td>Vercel</td><td>Hosting the website and cookie-free statistics</td><td>Global, including the USA</td></tr>
            <tr><td>Stripe</td><td>Payments, receipts and subscriptions</td><td>UK, EU and USA</td></tr>
            <tr><td>Resend</td><td>Sending enquiry emails to trainers, and new reviews to us for checking</td><td>USA</td></tr>
            <tr><td>Google (Gmail)</td><td>Our email inbox</td><td>Global, including the USA</td></tr>
          </tbody>
        </table>
        <p>
          We also share information when the law requires it (for example with HMRC, or the police with a valid request),
          and with a buyer if the business is ever sold, in which case this notice would continue to apply. We never sell
          personal information.
        </p>
        <h3>Transfers outside the UK</h3>
        <p>
          Where a provider handles information outside the UK, the transfer is protected by UK adequacy regulations (for the
          EU, and US companies certified to the UK Extension of the EU–US Data Privacy Framework) or by the UK International
          Data Transfer Addendum to the European Commission’s standard contractual clauses. Ask us if you’d like more detail.
        </p>
      </>
    ),
  },
  {
    id: "keeping",
    title: "How long we keep it",
    body: (
      <table>
        <thead><tr><th>Information</th><th>How long</th></tr></thead>
        <tbody>
          <tr><td>Free trainer listings</td><td>While the business is active and listed. We remove a listing if we find the business has closed.</td></tr>
          <tr><td>“Don’t list me again” notes</td><td>For as long as we run the directory, so we keep honouring your request.</td></tr>
          <tr><td>Enquiries</td><td>12 months after they are sent, then deleted.</td></tr>
          <tr><td>Reviews</td><td>While the review is published. Reviews we don’t publish are deleted within 3 months.</td></tr>
          <tr><td>Removal and correction requests</td><td>2 years, so we can show how we handled them.</td></tr>
          <tr><td>Sample sign-ups</td><td>Until you unsubscribe or ask us to delete them, or 2 years after we last emailed you.</td></tr>
          <tr><td>Shop orders and subscription billing records</td><td>6 years after the end of the tax year they relate to, as UK tax law requires.</td></tr>
          <tr><td>Paid profile content</td><td>While you subscribe. When you cancel we take it down within 14 days and delete it within 3 months.</td></tr>
          <tr><td>Visitor statistics</td><td>Up to 26 months.</td></tr>
          <tr><td>Emails to us</td><td>Up to 2 years after the conversation ends, unless needed for an order or a legal claim.</td></tr>
        </tbody>
      </table>
    ),
  },
  {
    id: "rights",
    title: "Your rights",
    body: (
      <>
        <p>Under UK data protection law you have the right to:</p>
        <ul>
          <li>ask for a copy of the personal information we hold about you;</li>
          <li>ask us to correct information that is wrong or incomplete;</li>
          <li>ask us to delete it;</li>
          <li>object to us using it on the basis of legitimate interests, including being listed, and to object to direct marketing at any time;</li>
          <li>ask us to limit how we use it while a concern is looked into;</li>
          <li>ask for information you gave us in a portable format; and</li>
          <li>withdraw consent at any time, where we rely on consent.</li>
        </ul>
        <p>
          To use any of these, email {mail} or use the <Link href="/remove">remove or correct a listing</Link> form. It’s
          free. We may ask you to confirm your identity, and we will reply within one month. We don’t make decisions about
          you by purely automated means.
        </p>
      </>
    ),
  },
  {
    id: "complaints",
    title: "Complaints",
    body: (
      <p>
        If you’re unhappy with how we’ve used your information, please tell us first at {mail} and we’ll try to put it
        right. You also have the right to complain to the Information Commissioner’s Office (ICO), the UK data protection
        regulator, at <a href="https://ico.org.uk/make-a-complaint/" target="_blank" rel="noopener noreferrer">ico.org.uk/make-a-complaint</a> or
        on 0303 123 1113.
      </p>
    ),
  },
  {
    id: "other",
    title: "Security, children and changes",
    body: (
      <>
        <p>
          We keep information secure with encrypted connections, access controls and passwords on our admin area, and by
          limiting access to the people who need it. No website can be completely secure, but if something did go wrong we
          would follow the law on reporting it.
        </p>
        <p>
          The site is meant for adults. We don’t knowingly collect information from anyone under 16. If you think a child
          has sent us information, please let us know and we’ll delete it.
        </p>
        <p>
          We may update this notice when our services change. The date at the top shows when it last changed, and we’ll tell
          paying trainers by email about any important change.
        </p>
      </>
    ),
  },
];

export default function Privacy() {
  return (
    <LegalDoc
      title="Privacy notice"
      intro={<>What we collect, why, and how to stay in control of it. Written to be read, not skimmed past.</>}
      sections={sections}
      related={[
        { href: "/shop/terms", label: "Shop terms" },
        { href: "/profile-terms", label: "Profile terms" },
        { href: "/remove", label: "Remove or correct a listing" },
      ]}
    />
  );
}
