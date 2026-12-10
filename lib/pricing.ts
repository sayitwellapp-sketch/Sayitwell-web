/** Verified Say It Well pricing (GBP). Store fees kept separate from gross. */
export const PRICING = {
  monthlyGbp: 7.99,
  yearlyGbp: 69.99,
  yearlyMonthlyEquivalentGbp: 5.83,
} as const;

export function mrrFromCounts(monthlyActive: number, yearlyActive: number) {
  return (
    monthlyActive * PRICING.monthlyGbp +
    (yearlyActive * PRICING.yearlyGbp) / 12
  );
}

export function arrFromMrr(mrr: number) {
  return mrr * 12;
}
