import { BRAND } from "@/brand";

/**
 * The business behind the site, as the privacy notice, shop terms and profile terms name it.
 * UK law (Consumer Contracts Regulations, UK GDPR, Companies Act / Business Names Act) needs the
 * real legal name and a postal address on these pages. Edit here and every legal page updates.
 * A null value shows a visible "to be confirmed" marker so a gap is never hidden.
 */
export const LEGAL = {
  /** The person or company that legally runs the site, e.g. "Jane Smith" or "Acme Ltd". */
  entity: "Edward Docherty" as string | null,
  /** "sole trader" or "company". Companies also need their number and registered office. */
  kind: "sole trader" as "sole trader" | "company" | null,
  companyNumber: null as string | null,
  /** Postal address shown on the legal pages. One string, commas between lines. */
  address: "12 Butts Road, Salisbury, SP1 3ND, United Kingdom" as string | null,
  /** The email for privacy requests, orders and profile questions. */
  email: "localptadmin@gmail.com",
  /** VAT number if registered, or null if not. */
  vatNumber: null as string | null,
  /** Set to true once ed has told us whether the business is VAT registered. */
  vatConfirmed: true,
  tradingName: BRAND.name,
  /** Shown at the top of each legal page. Change it whenever a page changes. */
  updated: "28 November 2026",
};
