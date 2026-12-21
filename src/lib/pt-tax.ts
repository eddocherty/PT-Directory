/**
 * Take-home pay for a self-employed trainer (sole trader), 2026 to 2027 tax year.
 * Sources, checked 21 December 2026: gov.uk/income-tax-rates (England, Wales and Northern Ireland, and the £100,000
 * Personal Allowance taper) and litrg.org.uk tax and NIC bands (Scottish Income Tax, Class 4).
 * Update every April, along with TAX_YEAR and the self-employed tax article.
 */
export const TAX_YEAR = "2026 to 2027";

export type Nation = "ruk" | "scotland";

const ALLOWANCE = 12_570;

/** Bands of taxable income (after the Personal Allowance): [width, rate]. The last band has no upper end. */
const BANDS: Record<Nation, [number, number][]> = {
  ruk: [[37_700, 0.2], [125_140 - 37_700, 0.4], [Infinity, 0.45]],
  scotland: [
    [3_967, 0.19],
    [16_956 - 3_967, 0.2],
    [31_092 - 16_956, 0.21],
    [62_430 - 31_092, 0.42],
    [125_140 - 62_430, 0.45],
    [Infinity, 0.48],
  ],
};

/** The Personal Allowance shrinks by £1 for every £2 over £100,000. */
const allowance = (profit: number) => Math.max(0, ALLOWANCE - Math.max(0, profit - 100_000) / 2);

export function incomeTax(profit: number, nation: Nation) {
  let left = Math.max(0, profit - allowance(profit));
  let tax = 0;
  for (const [width, rate] of BANDS[nation]) {
    const slice = Math.min(left, width);
    tax += slice * rate;
    left -= slice;
    if (left <= 0) break;
  }
  return tax;
}

/** Class 4 National Insurance: 6% between £12,570 and £50,270, 2% above. The same in every nation. */
export const class4 = (profit: number) => Math.max(0, Math.min(profit, 50_270) - 12_570) * 0.06 + Math.max(0, profit - 50_270) * 0.02;

export function takeHome(profit: number, nation: Nation) {
  const tax = incomeTax(profit, nation);
  const ni = class4(profit);
  return { tax, ni, net: profit - tax - ni };
}

/** The profit needed to be left with `net` after tax. Take-home always rises with profit, so halving the gap finds it. */
export function profitFor(net: number, nation: Nation) {
  let lo = 0;
  let hi = net * 3 + 1_000;
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2;
    if (takeHome(mid, nation).net < net) lo = mid;
    else hi = mid;
  }
  return hi;
}
